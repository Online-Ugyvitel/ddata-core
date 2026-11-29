// @ts-nocheck -- the spec uses loosely typed sources
import { of, Subject, throwError } from 'rxjs';
import { AutocompleteSearch, autocompleteIdleState } from './autocomplete-search';

describe('AutocompleteSearch', () => {
  let sources: Record<string, unknown>;
  let states: Array<unknown>;
  let searcher: AutocompleteSearch;

  beforeEach(() => {
    vi.useFakeTimers();
    sources = {
      search: vi.fn((query: string) => of([{ id: 1, name: query }])),
      recent: null,
      debounce: 300,
      minLength: 0
    };
    states = [];
    searcher = new AutocompleteSearch(
      () => sources,
      (state) => states.push(state)
    );
  });

  afterEach(() => {
    searcher.reset();
    vi.useRealTimers();
  });

  it('should debounce a typed query and trim it', () => {
    searcher.type('ko');
    vi.advanceTimersByTime(100);
    searcher.type(' kov ');
    vi.advanceTimersByTime(299);

    expect(sources.search).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);

    expect(sources.search).toHaveBeenCalledTimes(1);
    expect(sources.search).toHaveBeenCalledWith('kov');
    expect(states).toEqual([
      { status: 'loading', query: 'kov', isRecent: false, items: [] },
      { status: 'ready', query: 'kov', isRecent: false, items: [{ id: 1, name: 'kov' }] }
    ]);
  });

  it('should not repeat the same typed query', () => {
    searcher.type('kov');
    vi.advanceTimersByTime(300);
    searcher.type('kov ');
    vi.advanceTimersByTime(300);

    expect(sources.search).toHaveBeenCalledTimes(1);
  });

  it('should load at once, also the same query again', () => {
    searcher.load('kov');
    searcher.load('kov');

    expect(sources.search).toHaveBeenCalledTimes(2);
  });

  it('should drop the result of the previous request (switchMap)', () => {
    const first = new Subject();
    const second = new Subject();

    sources.search = vi.fn().mockReturnValueOnce(first).mockReturnValueOnce(second);
    searcher.load('ko');
    searcher.load('kov');

    expect(first.observed).toBe(false);

    first.next([{ id: 1 }]);
    second.next([{ id: 2 }]);

    expect(states.at(-1)).toEqual({
      status: 'ready',
      query: 'kov',
      isRecent: false,
      items: [{ id: 2 }]
    });
    expect(states.filter((state) => state.status === 'ready')).toHaveLength(1);
  });

  it('should give an error state for a failing or throwing source', () => {
    sources.search = vi.fn(() => throwError(() => new Error('network')));
    searcher.load('kov');

    expect(states.at(-1)).toEqual({ status: 'error', query: 'kov', isRecent: false, items: [] });

    sources.search = vi.fn(() => {
      throw new Error('sync');
    });
    searcher.load('kova');

    expect(states.at(-1).status).toBe('error');

    sources.search = undefined;
    searcher.load('kovac');

    expect(states.at(-1).status).toBe('error');
  });

  it('should give an empty list for a result that is not an array', () => {
    sources.search = vi.fn(() => of(null));
    searcher.load('kov');

    expect(states.at(-1)).toEqual({ status: 'ready', query: 'kov', isRecent: false, items: [] });
  });

  it('should load the recent items for an empty query, idle without recent', () => {
    searcher.load('');

    expect(states).toEqual([autocompleteIdleState]);

    sources.recent = vi.fn(() => of([{ id: 3 }]));
    searcher.load('  ');

    expect(sources.recent).toHaveBeenCalledTimes(1);
    expect(states.at(-1)).toEqual({
      status: 'ready',
      query: '',
      isRecent: true,
      items: [{ id: 3 }]
    });
  });

  it('should be idle under minLength', () => {
    sources.minLength = 3;
    searcher.load('ko');

    expect(sources.search).not.toHaveBeenCalled();
    expect(states).toEqual([{ ...autocompleteIdleState, query: 'ko' }]);
  });

  it('should cancel the pending and the running request on reset', () => {
    const running = new Subject();

    sources.search = vi.fn(() => running);
    searcher.load('kov');
    searcher.type('kova');
    searcher.reset();
    vi.advanceTimersByTime(300);

    expect(running.observed).toBe(false);
    expect(sources.search).toHaveBeenCalledTimes(1);

    // a reset is harmless twice, and the pipeline starts again
    searcher.reset();
    searcher.type('kova');
    vi.advanceTimersByTime(300);

    expect(sources.search).toHaveBeenCalledTimes(2);
  });
});
