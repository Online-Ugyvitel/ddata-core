import { concat, defer, merge, Observable, of, Subject, Subscription } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, map, switchMap } from 'rxjs/operators';
import { AutocompleteItem } from './autocomplete-item.interface';

export type AutocompleteStatus = 'idle' | 'loading' | 'ready' | 'error';

/** What the panel of `dd-autocomplete` shows: the result of one `search` or `recent` request. */
export interface AutocompleteStateInterface {
  status: AutocompleteStatus;
  /** The (trimmed) query of the request; `''` for the recent items. */
  query: string;
  /** The items come from `recent()`, shown under the "Legutóbbiak" heading. */
  isRecent: boolean;
  items: Array<AutocompleteItem>;
}

/** The sources and settings of the requests, read at every request (the inputs may change). */
export interface AutocompleteSearchSourcesInterface {
  search: (query: string) => Observable<Array<AutocompleteItem>>;
  recent: (() => Observable<Array<AutocompleteItem>>) | null;
  debounce: number;
  minLength: number;
}

export const autocompleteIdleState: AutocompleteStateInterface = {
  status: 'idle',
  query: '',
  isRecent: false,
  items: []
};

/**
 * The request pipeline of `dd-autocomplete`. A typed query goes through `debounceTime` and
 * `distinctUntilChanged`, an explicit load (focus, opening, "Újra") skips them; `switchMap` drops
 * the previous request, so only the result of the last one arrives. An error of a source is not
 * swallowed: it becomes an `error` state. `reset()` cancels the pending and the running request.
 */
export class AutocompleteSearch {
  private readonly typed = new Subject<string>();
  private readonly loads = new Subject<string>();
  private subscription: Subscription | null = null;

  constructor(
    private readonly sources: () => AutocompleteSearchSourcesInterface,
    private readonly onState: (state: AutocompleteStateInterface) => void
  ) {}

  /** A typed query: requested after the debounce time, when it differs from the previous one. */
  type(query: string): void {
    this.start();
    this.typed.next(query.trim());
  }

  /** Requests a query at once (`''` loads the recent items). */
  load(query: string): void {
    this.start();
    this.loads.next(query.trim());
  }

  /** Cancels the pending (debounced) and the running request. */
  reset(): void {
    this.subscription?.unsubscribe();
    this.subscription = null;
  }

  private start(): void {
    if (this.subscription) {
      return;
    }
    const typed = this.typed.pipe(debounceTime(this.sources().debounce), distinctUntilChanged());

    this.subscription = merge(typed, this.loads)
      .pipe(switchMap((query) => this.request(query)))
      .subscribe((state) => this.onState(state));
  }

  private request(query: string): Observable<AutocompleteStateInterface> {
    const { search, recent, minLength } = this.sources();

    if (query === '') {
      return recent ? this.fetch('', true, recent) : of(autocompleteIdleState);
    }

    if (query.length < minLength) {
      return of({ ...autocompleteIdleState, query });
    }

    return this.fetch(query, false, () => search(query));
  }

  private fetch(
    query: string,
    isRecent: boolean,
    source: () => Observable<Array<AutocompleteItem>>
  ): Observable<AutocompleteStateInterface> {
    const state = (
      status: AutocompleteStatus,
      items: Array<AutocompleteItem> = []
    ): AutocompleteStateInterface => ({ status, query, isRecent, items });

    // defer: a source that throws at once (or is missing) gives an error state too
    return concat(
      of(state('loading')),
      defer(source).pipe(
        map((items) => state('ready', Array.isArray(items) ? items : [])),
        catchError(() => of(state('error')))
      )
    );
  }
}
