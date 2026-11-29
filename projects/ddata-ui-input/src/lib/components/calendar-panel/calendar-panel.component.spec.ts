// @ts-nocheck -- the spec reads DOM nodes without null checks
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DdataUiInputModule } from '../../ddata-ui-input.module';
import { DdataCalendarPanelComponent } from './calendar-panel.component';

describe('DdataCalendarPanelComponent', () => {
  let fixture: ComponentFixture<DdataCalendarPanelComponent>;
  let component: DdataCalendarPanelComponent;
  let values: Array<string>;
  let months: Array<string>;
  let hovers: Array<string | null>;
  const element = (): HTMLElement => fixture.nativeElement;
  const day = (iso: string): HTMLButtonElement =>
    element().querySelector(`.dd-calendar-day[data-date="${iso}"]`);
  const grid = (): HTMLElement => element().querySelector('[role="grid"]');
  const title = (): string => element().querySelector('.dd-calendar-title').textContent.trim();
  const active = (): string =>
    element().querySelector('.dd-calendar-day[tabindex="0"]').dataset.date;
  const render = (inputs: Record<string, unknown> = {}): void => {
    Object.entries(inputs).forEach(([key, value]) => fixture.componentRef.setInput(key, value));
    fixture.detectChanges();
  };
  const press = (key: string, init: KeyboardEventInit = {}): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });

    (document.activeElement === document.body ? grid() : document.activeElement).dispatchEvent(
      event
    );
    fixture.detectChanges();

    return event;
  };

  beforeEach(async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date(2026, 10, 9, 12, 0));

    await TestBed.configureTestingModule({
      imports: [DdataUiInputModule]
    }).compileComponents();

    fixture = TestBed.createComponent(DdataCalendarPanelComponent);
    component = fixture.componentInstance;
    values = [];
    months = [];
    hovers = [];
    component.valueChange.subscribe((value) => values.push(value));
    component.monthChange.subscribe((value) => months.push(value));
    component.hoverChange.subscribe((value) => hovers.push(value));
    document.body.appendChild(element());
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('rendering', () => {
    beforeEach(() => render());

    it('should render the current month with a Hungarian title in a live region', () => {
      const heading = element().querySelector('.dd-calendar-title');

      expect(title()).toBe('2026. november');
      expect(heading.getAttribute('aria-live')).toBe('polite');
      expect(grid().getAttribute('aria-labelledby')).toBe(heading.id);
    });

    it('should render Hungarian weekday headers from Monday with the full names', () => {
      const headers = Array.from(element().querySelectorAll('[role="columnheader"]'));

      expect(headers.map((header) => header.textContent.trim())).toEqual([
        'H',
        'K',
        'Sze',
        'Cs',
        'P',
        'Szo',
        'V'
      ]);
      expect(headers.map((header) => header.querySelector('abbr').title)).toEqual([
        'hétfő',
        'kedd',
        'szerda',
        'csütörtök',
        'péntek',
        'szombat',
        'vasárnap'
      ]);
      expect(headers[0].getAttribute('aria-label')).toBe('hétfő');
    });

    it('should render 6 rows of 7 gridcell buttons from the Monday before the 1st', () => {
      const rows = element().querySelectorAll('[role="grid"] > [role="row"]');
      const cells = element().querySelectorAll('button[role="gridcell"]');

      expect(rows.length).toBe(7);
      expect(cells.length).toBe(42);
      expect(cells[0].dataset.date).toBe('2026-10-26');
      expect(cells[41].dataset.date).toBe('2026-12-06');
    });

    it('should label every day with the full Hungarian date', () => {
      expect(day('2026-11-10').getAttribute('aria-label')).toBe('2026. november 10.');
      expect(day('2026-10-26').getAttribute('aria-label')).toBe('2026. október 26.');
      expect(day('2026-10-26').classList).toContain('is-outside');
      expect(day('2026-10-26').hasAttribute('aria-disabled')).toBe(false);
    });

    it('should mark today with aria-current and roving tabindex', () => {
      expect(day('2026-11-09').getAttribute('aria-current')).toBe('date');
      expect(day('2026-11-09').classList).toContain('is-today');
      expect(day('2026-11-10').hasAttribute('aria-current')).toBe(false);
      expect(active()).toBe('2026-11-09');
      expect(element().querySelectorAll('.dd-calendar-day[tabindex="0"]').length).toBe(1);
      expect(day('2026-11-10').getAttribute('tabindex')).toBe('-1');
    });

    it('should name the month buttons', () => {
      const buttons = element().querySelectorAll('.dd-calendar-nav');

      expect(buttons[0].getAttribute('aria-label')).toBe('Előző hónap');
      expect(buttons[1].getAttribute('aria-label')).toBe('Következő hónap');
    });
  });

  it('should mark the selected day', () => {
    render({ value: '2026-11-15' });

    expect(day('2026-11-15').getAttribute('aria-selected')).toBe('true');
    expect(day('2026-11-15').classList).toContain('is-selected');
    expect(day('2026-11-14').hasAttribute('aria-selected')).toBe(false);
    expect(active()).toBe('2026-11-15');
  });

  it('should show the month of the selected day and ignore an invalid value', () => {
    render({ value: '2024-02-29' });

    expect(title()).toBe('2024. február');

    render({ value: '2024-02-30' });

    expect(title()).toBe('2026. november');
    expect(element().querySelector('[aria-selected]')).toBeNull();
  });

  it('should start the week on Sunday with weekStart=0', () => {
    render({ weekStart: 0 });

    expect(element().querySelector('[role="columnheader"]').textContent.trim()).toBe('V');
    expect(element().querySelector('button[role="gridcell"]').dataset.date).toBe('2026-11-01');
  });

  describe('min and max', () => {
    beforeEach(() => render({ min: '2026-11-05', max: new Date(2026, 10, 20, 18, 0) }));

    it('should disable the days outside of the limits', () => {
      expect(day('2026-11-04').getAttribute('aria-disabled')).toBe('true');
      expect(day('2026-11-04').classList).toContain('is-disabled');
      expect(day('2026-11-05').hasAttribute('aria-disabled')).toBe(false);
      expect(day('2026-11-20').hasAttribute('aria-disabled')).toBe(false);
      expect(day('2026-11-21').getAttribute('aria-disabled')).toBe('true');
    });

    it('should not select a disabled day by click or keyboard', () => {
      day('2026-11-04').click();
      fixture.detectChanges();

      expect(values).toEqual([]);
      expect(active()).toBe('2026-11-04');

      day('2026-11-04').focus();
      press('Enter');

      expect(values).toEqual([]);

      day('2026-11-05').click();

      expect(values).toEqual(['2026-11-05']);
    });

    it('should start on the earliest day when today is before min', () => {
      fixture = TestBed.createComponent(DdataCalendarPanelComponent);
      render({ min: '2027-01-10' });

      expect(title()).toBe('2027. január');
      expect(active()).toBe('2027-01-10');
    });
  });

  describe('keyboard', () => {
    beforeEach(() => {
      render({ value: '2026-11-11', autoFocus: true });
    });

    it('should focus the selected day with autoFocus', () => {
      expect(document.activeElement).toBe(day('2026-11-11'));
    });

    it.each([
      ['ArrowLeft', {}, '2026-11-10'],
      ['ArrowRight', {}, '2026-11-12'],
      ['ArrowUp', {}, '2026-11-04'],
      ['ArrowDown', {}, '2026-11-18'],
      ['Home', {}, '2026-11-09'],
      ['End', {}, '2026-11-15'],
      ['PageUp', {}, '2026-10-11'],
      ['PageDown', {}, '2026-12-11'],
      ['PageUp', { shiftKey: true }, '2025-11-11'],
      ['PageDown', { shiftKey: true }, '2027-11-11']
    ])('should move the focus with %s %j to %s', (key, init, expected) => {
      const event = press(key, init);

      expect(event.defaultPrevented).toBe(true);
      expect(active()).toBe(expected);
      expect(document.activeElement).toBe(day(expected));
    });

    it('should select the focused day with Enter and Space', () => {
      press('ArrowRight');
      const enter = press('Enter');

      expect(enter.defaultPrevented).toBe(true);
      expect(values).toEqual(['2026-11-12']);

      press(' ');

      expect(values).toEqual(['2026-11-12', '2026-11-12']);
    });

    it('should leave other keys alone', () => {
      const event = press('a');

      expect(event.defaultPrevented).toBe(false);
      expect(active()).toBe('2026-11-11');
    });

    it('should change the month and the year with PageUp and announce it', () => {
      render({ value: '2026-01-31' });
      day('2026-01-31').focus();
      press('PageUp');

      expect(active()).toBe('2025-12-31');
      expect(title()).toBe('2025. december');
      expect(months).toEqual(['2025-12']);

      press('PageDown');
      press('PageDown');

      // the end of a shorter month
      expect(active()).toBe('2026-02-28');
      expect(months).toEqual(['2025-12', '2026-01', '2026-02']);
    });

    it('should keep the 29th of February in a leap year', () => {
      render({ value: '2024-02-29' });
      day('2024-02-29').focus();
      press('PageDown', { shiftKey: true });

      expect(active()).toBe('2025-02-28');

      press('PageUp', { shiftKey: true });

      expect(active()).toBe('2024-02-28');
    });

    it('should move into the next month at the end of a month', () => {
      render({ value: '2026-11-30' });
      day('2026-11-30').focus();
      press('ArrowRight');

      expect(active()).toBe('2026-12-01');
      expect(title()).toBe('2026. december');
    });
  });

  it('should page the months with the buttons and keep the focus on them', () => {
    render({ value: '2026-01-31' });
    const [previous, next] = Array.from(element().querySelectorAll('.dd-calendar-nav'));

    next.focus();
    next.click();
    fixture.detectChanges();

    expect(title()).toBe('2026. február');
    expect(active()).toBe('2026-02-28');
    expect(document.activeElement).toBe(next);

    previous.click();
    previous.click();
    fixture.detectChanges();

    expect(title()).toBe('2025. december');
    expect(months).toEqual(['2026-02', '2026-01', '2025-12']);
  });

  it('should select a day of another month', () => {
    render();
    day('2026-12-01').click();

    expect(values).toEqual(['2026-12-01']);
  });

  describe('range', () => {
    it('should highlight the range between the start and the end', () => {
      render({ rangeStart: '2026-11-10', rangeEnd: '2026-11-13' });

      expect(day('2026-11-10').classList).toContain('is-range-start');
      expect(day('2026-11-10').getAttribute('aria-selected')).toBe('true');
      expect(day('2026-11-11').classList).toContain('is-in-range');
      expect(day('2026-11-12').classList).toContain('is-in-range');
      expect(day('2026-11-11').hasAttribute('aria-selected')).toBe(false);
      expect(day('2026-11-13').classList).toContain('is-range-end');
      expect(day('2026-11-13').getAttribute('aria-selected')).toBe('true');
      expect(day('2026-11-14').classList).not.toContain('is-in-range');
    });

    it('should highlight a reversed range and a start without end', () => {
      render({ rangeStart: '2026-11-13', rangeEnd: '2026-11-10' });

      expect(day('2026-11-10').classList).toContain('is-range-start');
      expect(day('2026-11-13').classList).toContain('is-range-end');

      render({ rangeStart: '2026-11-13', rangeEnd: null });

      expect(day('2026-11-13').classList).toContain('is-range-start');
      expect(element().querySelectorAll('.is-in-range').length).toBe(0);

      render({ rangeStart: null, rangeEnd: '2026-11-13' });

      expect(element().querySelectorAll('.is-range-start').length).toBe(0);
    });

    it('should report the day under the pointer', () => {
      render();
      day('2026-11-12').dispatchEvent(new MouseEvent('mouseenter'));
      grid().dispatchEvent(new MouseEvent('mouseleave'));

      expect(hovers).toEqual(['2026-11-12', null]);
    });
  });

  it('should not fail to focus before rendering', () => {
    expect(() => component.focusActiveDay()).not.toThrow();
  });
});
