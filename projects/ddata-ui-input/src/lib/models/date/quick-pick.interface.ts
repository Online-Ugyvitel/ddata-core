/**
 * A quick pick chip of the `dd-input-date` panel in `withTime` mode.
 *
 * - `date`: a `YYYY-MM-DD` date or a function that returns one when the chip is pressed. An empty
 *   string keeps the current date of the panel (a "custom" chip that only moves the focus to the
 *   date field).
 * - `time`: an optional `HH:mm` time or a function that returns one when the chip is pressed;
 *   without it the time of the panel is kept.
 */
export interface DdQuickPickInterface {
  label: string;
  date: string | (() => string);
  time?: string | (() => string);
}

export type DdQuickPick = DdQuickPickInterface;

/**
 * A quick pick chip of the `dd-input-date-range` panel: the first and the last day of the range as
 * `YYYY-MM-DD` dates, or functions that return them when the chip is pressed.
 */
export interface DdRangeQuickPickInterface {
  label: string;
  start: string | (() => string);
  end: string | (() => string);
}

export type DdRangeQuickPick = DdRangeQuickPickInterface;
