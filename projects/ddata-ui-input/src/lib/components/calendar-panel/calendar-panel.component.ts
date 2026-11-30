import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges
} from '@angular/core';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import {
  addDays,
  addMonths,
  clampIsoDate,
  endOfWeek,
  formatFullDate,
  formatMonthTitle,
  isOutsideRange,
  normalizeIsoDate,
  startOfMonth,
  startOfWeek,
  todayIso,
  weekdayNames
} from './calendar-date';
import { CalendarDayInterface } from './calendar-day.interface';

type KeyMove = (date: string, event: KeyboardEvent, weekStart: number) => string;
let nextId = 0;
// the keys of the APG Date Picker Dialog grid
const keyMoves: Record<string, KeyMove> = {
  ArrowLeft: (date) => addDays(date, -1),
  ArrowRight: (date) => addDays(date, 1),
  ArrowUp: (date) => addDays(date, -7),
  ArrowDown: (date) => addDays(date, 7),
  Home: (date, _event, weekStart) => startOfWeek(date, weekStart),
  End: (date, _event, weekStart) => endOfWeek(date, weekStart),
  PageUp: (date, event) => addMonths(date, event.shiftKey ? -12 : -1),
  PageDown: (date, event) => addMonths(date, event.shiftKey ? 12 : 1)
};

/**
 * A month calendar grid with Hungarian names (`Intl`, `hu-HU`), `min` / `max` limits, range
 * highlight and the keyboard of the APG Date Picker Dialog (roving `tabindex`). It only reports the
 * picked day (`valueChange`); the field that opened it decides what happens then.
 */
@Component({
  selector: 'dd-calendar-panel',
  templateUrl: './calendar-panel.component.html',
  styleUrls: ['./calendar-panel.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DdataCalendarPanelComponent implements OnChanges, OnInit, AfterViewInit {
  /** The selected day, `YYYY-MM-DD`. */
  @Input() value: string | null = null;
  /** The earliest selectable day (inclusive), a `Date` or a `YYYY-MM-DD` string. */
  @Input() min: Date | string | null = null;
  /** The latest selectable day (inclusive), a `Date` or a `YYYY-MM-DD` string. */
  @Input() max: Date | string | null = null;
  /** The first day of the week: 1 = Monday (default), 0 = Sunday. */
  @Input() weekStart: 0 | 1 = 1;
  /** The first day of a highlighted range, `YYYY-MM-DD`. */
  @Input() rangeStart: string | null = null;
  /** The last day of a highlighted range, `YYYY-MM-DD`; it may be before `rangeStart`. */
  @Input() rangeEnd: string | null = null;
  /** Moves the focus to the selected (or today's) day once the panel is rendered. */
  @Input() autoFocus = false;
  @Input() previousMonthLabel = 'Előző hónap';
  @Input() nextMonthLabel = 'Következő hónap';

  /** The picked day, `YYYY-MM-DD` (click, Enter or Space on an enabled day). */
  @Output() readonly valueChange: EventEmitter<string> = new EventEmitter();
  /** The displayed month after a change, `YYYY-MM`. */
  @Output() readonly monthChange: EventEmitter<string> = new EventEmitter();
  /** The day under the pointer, `null` when the pointer leaves the grid (range preview). */
  @Output() readonly hoverChange: EventEmitter<string | null> = new EventEmitter();

  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private minIso: string | null = null;
  private maxIso: string | null = null;
  private viewMonth = '';

  readonly titleId = `dd-calendar-${nextId++}-title`;
  readonly icon = { previous: faChevronLeft, next: faChevronRight };

  /** The day with `tabindex="0"`, `YYYY-MM-DD`. */
  activeDate = todayIso();
  title = '';
  weekdays: Array<{ short: string; long: string }> = weekdayNames(1);
  weeks: Array<Array<CalendarDayInterface>> = [];

  ngOnChanges(changes: SimpleChanges): void {
    this.update(!!changes['value']);
  }

  // without any bound input there is no ngOnChanges, the month is built here then
  ngOnInit(): void {
    if (!this.viewMonth) {
      this.update(true);
    }
  }

  ngAfterViewInit(): void {
    if (this.autoFocus) {
      this.focusActiveDay();
    }
  }

  onGridKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.select(this.activeDate);

      return;
    }
    const move = keyMoves[event.key];

    if (!move) {
      return;
    }

    event.preventDefault();
    this.moveTo(move(this.activeDate, event, this.weekStart), true);
  }

  select(date: string): void {
    this.activeDate = date;

    if (isOutsideRange(date, this.minIso, this.maxIso)) {
      this.build();

      return;
    }

    this.valueChange.emit(date);
  }

  previousMonth(): void {
    this.moveTo(addMonths(this.activeDate, -1), false);
  }

  nextMonth(): void {
    this.moveTo(addMonths(this.activeDate, 1), false);
  }

  /** Focuses the day with `tabindex="0"` (the selected, today's or the last active day). */
  focusActiveDay(): void {
    this.host.nativeElement
      .querySelector<HTMLElement>(`[data-date="${this.activeDate}"]`)
      ?.focus({ preventScroll: true });
  }

  private update(isValueChanged: boolean): void {
    this.minIso = normalizeIsoDate(this.min);
    this.maxIso = normalizeIsoDate(this.max);

    if (isValueChanged || !this.viewMonth) {
      const selected = normalizeIsoDate(this.value);

      this.activeDate = selected ?? clampIsoDate(todayIso(), this.minIso, this.maxIso);
      this.viewMonth = this.activeDate.slice(0, 7);
    }

    this.weekdays = weekdayNames(this.weekStart);
    this.build();
  }

  private moveTo(date: string, shouldFocus: boolean): void {
    this.activeDate = date;

    if (date.slice(0, 7) !== this.viewMonth) {
      this.viewMonth = date.slice(0, 7);
      this.monthChange.emit(this.viewMonth);
    }

    this.build();
    this.changeDetector.markForCheck();

    if (shouldFocus) {
      this.changeDetector.detectChanges();
      this.focusActiveDay();
    }
  }

  // always 6 weeks, so the panel keeps its height between months
  private build(): void {
    const first = startOfMonth(`${this.viewMonth}-01`);
    const today = todayIso();
    const selected = normalizeIsoDate(this.value);
    const [rangeFrom, rangeTo] = this.rangeBounds();
    let date = startOfWeek(first, this.weekStart);

    this.title = formatMonthTitle(first);
    this.weeks = Array.from({ length: 6 }, () =>
      Array.from({ length: 7 }, () => {
        const day = this.createDay(date, { today, selected, rangeFrom, rangeTo });

        date = addDays(date, 1);

        return day;
      })
    );
  }

  private createDay(
    iso: string,
    context: {
      today: string;
      selected: string | null;
      rangeFrom: string | null;
      rangeTo: string | null;
    }
  ): CalendarDayInterface {
    const { rangeFrom, rangeTo } = context;
    const isRangeStart = iso === rangeFrom;
    const isRangeEnd = iso === rangeTo;

    return {
      iso,
      day: Number(iso.slice(8)),
      label: formatFullDate(iso),
      isToday: iso === context.today,
      isSelected: iso === context.selected || isRangeStart || isRangeEnd,
      isOutside: iso.slice(0, 7) !== this.viewMonth,
      isDisabled: isOutsideRange(iso, this.minIso, this.maxIso),
      isRangeStart,
      isRangeEnd,
      isInRange: !!rangeFrom && !!rangeTo && iso > rangeFrom && iso < rangeTo
    };
  }

  private rangeBounds(): [string | null, string | null] {
    const start = normalizeIsoDate(this.rangeStart);
    const end = normalizeIsoDate(this.rangeEnd);

    if (!start || !end) {
      return [start, start];
    }

    return start <= end ? [start, end] : [end, start];
  }
}
