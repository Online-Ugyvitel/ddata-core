import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild
} from '@angular/core';
import { DdDateTimeValueInterface } from '../../../models/date/date-time-value.interface';
import { DdQuickPick } from '../../../models/date/quick-pick.interface';
import {
  isOutsideRange,
  isValidTime,
  normalizeIsoDate,
  resolvePickValue
} from '../../calendar-panel/calendar-date';
import { defaultDateQuickPicks } from '../date-quick-picks';
let nextId = 0;

/**
 * The content of the `dd-input-date` overlay: the calendar, and in `withTime` mode the quick pick
 * chips, the date and time fields, the `[ddPickerInfo]` slot and the footer. Internal, the field
 * renders it.
 */
@Component({
  selector: 'dd-date-picker-panel',
  templateUrl: './date-picker-panel.component.html',
  styleUrls: ['./date-picker-panel.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DdataDatePickerPanelComponent implements OnChanges {
  /** The current date of the field, `YYYY-MM-DD`. */
  @Input() value: string | null = null;
  /** The current time of the field, `HH:mm`. */
  @Input() time = '';
  @Input() min: Date | string | null = null;
  @Input() max: Date | string | null = null;
  @Input() weekStart: 0 | 1 = 1;
  @Input() withTime = false;
  @Input() quickPicks: Array<DdQuickPick> | null = null;
  @Input() applyLabel = 'Alkalmaz';
  @Input() cancelLabel = 'Mégse';
  @Input() dateLabel = 'Dátum';
  @Input() timeLabel = 'Idő';
  @Input() quickPicksLabel = 'Gyorsválasztás';

  /** A day picked in the calendar (without `withTime`). */
  @Output() readonly dateSelected: EventEmitter<string> = new EventEmitter();
  /** The date and time applied in `withTime` mode. */
  @Output() readonly applied: EventEmitter<DdDateTimeValueInterface> = new EventEmitter();
  @Output() readonly cancelled: EventEmitter<void> = new EventEmitter();

  @ViewChild('dateInput') dateInput?: ElementRef<HTMLInputElement>;

  readonly id = `dd-date-picker-${nextId++}`;
  picks: Array<DdQuickPick> = defaultDateQuickPicks();
  selectedPick: DdQuickPick | null = null;
  draftDate: string | null = null;
  dateText = '';
  timeText = '';
  isDateInvalid = false;
  isTimeInvalid = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['quickPicks']) {
      this.picks = this.quickPicks ?? defaultDateQuickPicks();
    }

    if (changes['value'] || changes['time']) {
      this.draftDate = normalizeIsoDate(this.value);
      this.dateText = this.draftDate ?? '';
      this.timeText = this.time ?? '';
      this.selectedPick = null;
      this.isDateInvalid = false;
      this.isTimeInvalid = false;
    }
  }

  onCalendarValue(date: string): void {
    if (!this.withTime) {
      this.dateSelected.emit(date);

      return;
    }

    this.draftDate = date;
    this.dateText = date;
    this.selectedPick = null;
    this.isDateInvalid = false;
  }

  pickQuick(pick: DdQuickPick): void {
    const date = typeof pick.date === 'function' ? pick.date() : pick.date;

    this.selectedPick = pick;

    if (date === '') {
      this.dateInput?.nativeElement.focus();

      return;
    }
    const time = resolvePickValue(pick.time);

    this.draftDate = normalizeIsoDate(date);
    this.dateText = this.draftDate ?? date;
    this.timeText = time ?? this.timeText;
    this.isDateInvalid = false;
    this.isTimeInvalid = false;
  }

  onDateText(event: Event): void {
    this.dateText = (event.target as HTMLInputElement).value;
    this.draftDate = normalizeIsoDate(this.dateText) ?? this.draftDate;
    this.selectedPick = null;
    this.isDateInvalid = false;
  }

  onTimeText(event: Event): void {
    this.timeText = (event.target as HTMLInputElement).value.trim();
    this.selectedPick = null;
    this.isTimeInvalid = false;
  }

  /** Enter in the date or time field applies. */
  onFieldKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.apply();
    }
  }

  apply(): void {
    const date = normalizeIsoDate(this.dateText);

    this.isDateInvalid =
      !date || isOutsideRange(date, normalizeIsoDate(this.min), normalizeIsoDate(this.max));
    this.isTimeInvalid = this.timeText !== '' && !isValidTime(this.timeText);

    if (!date || this.isDateInvalid || this.isTimeInvalid) {
      return;
    }

    this.applied.emit({ date, time: this.timeText });
  }

  cancel(): void {
    this.cancelled.emit();
  }
}
