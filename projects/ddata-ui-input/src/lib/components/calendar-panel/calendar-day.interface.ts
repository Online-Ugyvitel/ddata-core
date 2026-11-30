/** One day cell of the `dd-calendar-panel` grid. */
export interface CalendarDayInterface {
  /** `YYYY-MM-DD` */
  iso: string;
  day: number;
  /** The full Hungarian date, e.g. "2025. október 20." */
  label: string;
  isToday: boolean;
  isSelected: boolean;
  /** A day of the previous or the next month; it can be selected too. */
  isOutside: boolean;
  /** Outside of `min` / `max`, it can't be selected. */
  isDisabled: boolean;
  isRangeStart: boolean;
  isRangeEnd: boolean;
  isInRange: boolean;
}
