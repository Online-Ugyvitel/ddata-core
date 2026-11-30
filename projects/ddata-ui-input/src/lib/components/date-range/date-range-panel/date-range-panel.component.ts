import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges
} from '@angular/core';
import { DdDateRangeValueInterface } from '../../../models/date/date-time-value.interface';
import { DdRangeQuickPick } from '../../../models/date/quick-pick.interface';
import {
  isOutsideRange,
  isValidTime,
  normalizeIsoDate,
  resolvePickValue
} from '../../calendar-panel/calendar-date';
import { defaultRangeQuickPicks } from '../../date/date-quick-picks';
let nextId = 0;

/**
 * The content of the `dd-input-date-range` overlay: quick picks, one calendar that highlights the
 * range (first click = start, second click = end, the pointer previews the end), the "Kezdete" and
 * "Vége" fields and the footer. Internal, the field renders it.
 */
@Component({
  selector: 'dd-date-range-panel',
  templateUrl: './date-range-panel.component.html',
  styleUrls: ['./date-range-panel.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DdataDateRangePanelComponent implements OnChanges {
  @Input() start: string | null = null;
  @Input() end: string | null = null;
  @Input() startTime = '';
  @Input() endTime = '';
  @Input() min: Date | string | null = null;
  @Input() max: Date | string | null = null;
  @Input() weekStart: 0 | 1 = 1;
  @Input() withTime = false;
  @Input() quickPicks: Array<DdRangeQuickPick> | null = null;
  @Input() applyLabel = 'Alkalmaz';
  @Input() clearLabel = 'Törlés';
  @Input() startLabel = 'Kezdete';
  @Input() endLabel = 'Vége';
  @Input() startTimeLabel = 'Kezdő idő';
  @Input() endTimeLabel = 'Záró idő';
  @Input() quickPicksLabel = 'Gyorsválasztás';

  /** The applied range; the start is never after the end. */
  @Output() readonly applied: EventEmitter<DdDateRangeValueInterface> = new EventEmitter();
  @Output() readonly cleared: EventEmitter<void> = new EventEmitter();

  readonly id = `dd-date-range-${nextId++}`;
  picks: Array<DdRangeQuickPick> = defaultRangeQuickPicks();
  selectedPick: DdRangeQuickPick | null = null;
  draftStart: string | null = null;
  draftEnd: string | null = null;
  hover: string | null = null;
  startText = '';
  endText = '';
  startTimeText = '';
  endTimeText = '';
  invalid = { start: false, end: false, startTime: false, endTime: false };

  /** The highlighted end: the picked one, or the day under the pointer after the start. */
  get previewEnd(): string | null {
    return this.draftEnd ?? (this.draftStart ? this.hover : null);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['quickPicks']) {
      this.picks = this.quickPicks ?? defaultRangeQuickPicks();
    }

    if (['start', 'end', 'startTime', 'endTime'].some((name) => !!changes[name])) {
      this.setDraft(normalizeIsoDate(this.start), normalizeIsoDate(this.end));
      this.startTimeText = this.startTime;
      this.endTimeText = this.endTime;
      this.selectedPick = null;
    }
  }

  /** The first click starts a new range, the second one ends it (in either order). */
  onDay(date: string): void {
    if (!this.draftStart || this.draftEnd) {
      this.setDraft(date, null);
    } else if (date < this.draftStart) {
      this.setDraft(date, this.draftStart);
    } else {
      this.setDraft(this.draftStart, date);
    }

    this.hover = null;
    this.selectedPick = null;
  }

  pickQuick(pick: DdRangeQuickPick): void {
    this.selectedPick = pick;
    this.setDraft(
      normalizeIsoDate(resolvePickValue(pick.start)),
      normalizeIsoDate(resolvePickValue(pick.end))
    );
  }

  onText(part: 'start' | 'end' | 'startTime' | 'endTime', event: Event): void {
    const value = (event.target as HTMLInputElement).value.trim();

    this.invalid[part] = false;
    this.selectedPick = null;

    switch (part) {
      case 'start':
        this.startText = value;
        this.draftStart = normalizeIsoDate(value) ?? this.draftStart;
        break;
      case 'end':
        this.endText = value;
        this.draftEnd = normalizeIsoDate(value) ?? this.draftEnd;
        break;
      case 'startTime':
        this.startTimeText = value;
        break;
      default:
        this.endTimeText = value;
    }
  }

  /** Enter in a field applies. */
  onFieldKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.apply();
    }
  }

  apply(): void {
    const start = normalizeIsoDate(this.startText);
    const end = this.endText === '' ? start : normalizeIsoDate(this.endText);
    const min = normalizeIsoDate(this.min);
    const max = normalizeIsoDate(this.max);

    this.invalid = {
      start: !start || isOutsideRange(start, min, max),
      end: !end || isOutsideRange(end, min, max),
      startTime: this.isTimeInvalid(this.startTimeText),
      endTime: this.isTimeInvalid(this.endTimeText)
    };

    if (!start || !end || Object.values(this.invalid).some(Boolean)) {
      return;
    }

    // a reversed range is swapped, with its times
    this.applied.emit(
      end < start
        ? { start: end, end: start, startTime: this.endTimeText, endTime: this.startTimeText }
        : { start, end, startTime: this.startTimeText, endTime: this.endTimeText }
    );
  }

  clear(): void {
    this.cleared.emit();
  }

  private isTimeInvalid(value: string): boolean {
    return this.withTime && value !== '' && !isValidTime(value);
  }

  private setDraft(start: string | null, end: string | null): void {
    this.draftStart = start;
    this.draftEnd = end;
    this.startText = start ?? '';
    this.endText = end ?? '';
    this.invalid = { start: false, end: false, startTime: false, endTime: false };
  }
}
