import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  Output,
  QueryList,
  SimpleChanges,
  ViewChild,
  ViewChildren
} from '@angular/core';
import {
  displayTime,
  formatTime,
  isOutsideTimeRange,
  parseTime,
  periodOf,
  stepTime,
  TimePartsInterface,
  TimePeriod,
  to12Hours,
  to24Hours
} from './time-value';
let nextId = 0;

interface TimeQuickPickViewInterface {
  value: string;
  label: string;
  isDisabled: boolean;
}

/**
 * The time picker panel of `dd-input-time`: quick pick chips, an hour and a minute field (an AM / PM
 * switch in 12 hour format) and a footer. No long time list. The value is always a 24 hour `HH:mm`.
 * `dd-input-time` opens it in a CDK overlay (`PickerOverlayService`); it can be used alone too.
 */
@Component({
  selector: 'dd-time-panel',
  templateUrl: './time-panel.component.html',
  styleUrls: ['./time-panel.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DdataTimePanelComponent implements OnChanges, AfterViewInit {
  /** The current time, `HH:mm` (24 hour). */
  @Input() value: string | null = null;
  /** Minutes between the steps of the ↑ / ↓ keys in the minute field. */
  @Input() step = 15;
  /** The display format; the value stays 24 hour `HH:mm`. */
  @Input() format: 12 | 24 = 24;
  /** Earliest / latest selectable time, `HH:mm` (inclusive). */
  @Input() min: string | null = null;
  @Input() max: string | null = null;
  /** The quick pick chips, `HH:mm`. */
  @Input() quickPicks: Array<string> | null = ['08:00', '09:00', '12:00', '15:00', '18:00'];
  /** Focuses the hour field when the panel is rendered. */
  @Input() autoFocus = false;
  @Input() title = 'Idő választása';
  @Input() quickPicksLabel = 'Gyorsválasztás';
  @Input() hourLabel = 'Óra';
  @Input() minuteLabel = 'Perc';
  @Input() periodLabel = 'Napszak';
  /** The message of a time outside of `min` / `max`: "<rangeLabel>: 08:00 – 18:00". */
  @Input() rangeLabel = 'Választható';
  @Input() applyLabel = 'Alkalmaz';
  @Input() cancelLabel = 'Mégse';

  /** A picked chip or the applied hour and minute, `HH:mm`. */
  @Output() readonly valueChange: EventEmitter<string> = new EventEmitter();
  /** "Mégse" or Escape. */
  @Output() readonly cancelled: EventEmitter<void> = new EventEmitter();

  @ViewChild('hourInput') hourInput?: ElementRef<HTMLInputElement>;
  @ViewChildren('periodRadio') periodRadios?: QueryList<ElementRef<HTMLButtonElement>>;

  readonly id = `dd-time-panel-${nextId++}`;
  readonly periods: Array<TimePeriod> = ['AM', 'PM'];
  picks: Array<TimeQuickPickViewInterface> = this.buildPicks();
  hours: number | null = null;
  minutes: number | null = null;
  period: TimePeriod = 'AM';
  hourText = '';
  minuteText = '';
  isHourInvalid = false;
  isMinuteInvalid = false;
  isOutOfRange = false;

  /** The time of the hour and minute fields, `HH:mm`, or `null` while one of them is empty. */
  get draftValue(): string | null {
    return this.hours === null || this.minutes === null
      ? null
      : formatTime({ hours: this.hours, minutes: this.minutes });
  }

  get rangeId(): string {
    return `${this.id}_range`;
  }

  /** Escape cancels; only the panel closes, not a dialog around it. */
  @HostListener('keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.cancel();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['value']) {
      this.setDraft(parseTime(this.value));
    }

    if (changes['format']) {
      this.syncTexts();
    }

    if (changes['quickPicks'] || changes['format'] || changes['min'] || changes['max']) {
      this.picks = this.buildPicks();
    }
  }

  ngAfterViewInit(): void {
    if (this.autoFocus) {
      this.hourInput?.nativeElement.focus();
      this.hourInput?.nativeElement.select();
    }
  }

  /** A chip: applied at once, unless it is outside of `min` / `max`. */
  select(pick: TimeQuickPickViewInterface): void {
    if (pick.isDisabled) {
      return;
    }

    this.setDraft(parseTime(pick.value));
    this.valueChange.emit(pick.value);
  }

  onHourText(event: Event): void {
    const text = (event.target as HTMLInputElement).value.trim();
    const hour = this.toNumber(text);
    const isValid =
      hour !== null && (this.format === 12 ? hour >= 1 && hour <= 12 : hour >= 0 && hour <= 23);

    this.hourText = text;
    this.hours = isValid ? (this.format === 12 ? to24Hours(hour, this.period) : hour) : null;
    this.isHourInvalid = false;
    this.isOutOfRange = false;
  }

  onMinuteText(event: Event): void {
    const text = (event.target as HTMLInputElement).value.trim();
    const minute = this.toNumber(text);

    this.minuteText = text;
    this.minutes = minute !== null && minute <= 59 ? minute : null;
    this.isMinuteInvalid = false;
    this.isOutOfRange = false;
  }

  /** ↑ / ↓ steps one hour, around midnight; Enter applies. */
  onHourKeydown(event: KeyboardEvent): void {
    const direction = this.directionOf(event);

    if (direction) {
      event.preventDefault();
      const hours = this.hours ?? (direction === 1 ? 23 : 0);

      this.setDraft({ hours: (hours + direction + 24) % 24, minutes: this.minutes ?? 0 });
    } else {
      this.applyOnEnter(event);
    }
  }

  /** ↑ / ↓ steps `step` minutes (to the next multiple), the hour rolls over; Enter applies. */
  onMinuteKeydown(event: KeyboardEvent): void {
    const direction = this.directionOf(event);

    if (direction) {
      event.preventDefault();
      this.setDraft(
        this.minutes === null
          ? { hours: this.hours ?? 0, minutes: 0 }
          : stepTime({ hours: this.hours ?? 0, minutes: this.minutes }, this.step, direction)
      );
    } else {
      this.applyOnEnter(event);
    }
  }

  /** The AM / PM radio group: the arrow keys switch and move the focus, Enter applies. */
  onPeriodKeydown(event: KeyboardEvent): void {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
      this.setPeriod(this.period === 'AM' ? 'PM' : 'AM');
      this.periodRadios?.get(this.periods.indexOf(this.period))?.nativeElement.focus();
    } else {
      this.applyOnEnter(event);
    }
  }

  setPeriod(period: TimePeriod): void {
    this.period = period;

    if (this.hours !== null) {
      this.hours = to24Hours(to12Hours(this.hours), period);
    }

    this.isOutOfRange = false;
  }

  apply(): void {
    this.isHourInvalid = this.hours === null;
    this.isMinuteInvalid = this.minutes === null;

    if (this.hours === null || this.minutes === null) {
      return;
    }
    const value = { hours: this.hours, minutes: this.minutes };

    this.isOutOfRange = isOutsideTimeRange(value, this.min, this.max);

    if (!this.isOutOfRange) {
      this.valueChange.emit(formatTime(value));
    }
  }

  cancel(): void {
    this.cancelled.emit();
  }

  private applyOnEnter(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.apply();
    }
  }

  private directionOf(event: KeyboardEvent): 1 | -1 | null {
    if (event.key === 'ArrowUp') {
      return 1;
    }

    return event.key === 'ArrowDown' ? -1 : null;
  }

  private setDraft(value: TimePartsInterface | null): void {
    this.hours = value?.hours ?? null;
    this.minutes = value?.minutes ?? null;
    this.period = value ? periodOf(value.hours) : this.period;
    this.isHourInvalid = false;
    this.isMinuteInvalid = false;
    this.isOutOfRange = false;
    this.syncTexts();
  }

  private syncTexts(): void {
    const hour = this.hours !== null && this.format === 12 ? to12Hours(this.hours) : this.hours;

    this.hourText = hour === null ? '' : hour.toString().padStart(2, '0');
    this.minuteText = this.minutes === null ? '' : this.minutes.toString().padStart(2, '0');
  }

  private buildPicks(): Array<TimeQuickPickViewInterface> {
    return (this.quickPicks ?? [])
      .map((pick) => parseTime(pick))
      .filter((parts): parts is TimePartsInterface => parts !== null)
      .map((parts) => ({
        value: formatTime(parts),
        label: displayTime(parts, this.format),
        isDisabled: isOutsideTimeRange(parts, this.min, this.max)
      }));
  }

  private toNumber(text: string): number | null {
    return /^\d{1,2}$/.test(text) ? Number(text) : null;
  }
}
