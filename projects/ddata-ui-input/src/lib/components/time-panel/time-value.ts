// Time helpers of dd-time-panel and dd-input-time. A time of the model is always a 24 hour `HH:mm`
// string; the 12 hour format (AM / PM) is only the display.

export interface TimePartsInterface {
  hours: number;
  minutes: number;
}

export type TimePeriod = 'AM' | 'PM';
// 9:05, 09:05, 23:59, and with a period (1-12 hours): 9:05 PM, 12:00 am
const timePattern = /^(\d{1,2}):(\d{2})(?:\s*(am|pm))?$/i;
const minutesPerDay = 24 * 60;
const pad = (value: number): string => value.toString().padStart(2, '0');

/** The parts of a valid time text, otherwise `null` (e.g. for `25:61`, `12:5` or `13:00 PM`). */
export const parseTime = (value: unknown): TimePartsInterface | null => {
  const match = typeof value === 'string' ? timePattern.exec(value) : null;

  if (!match) {
    return null;
  }
  const minutes = Number(match[2]);
  let hours = Number(match[1]);

  if (match[3]) {
    if (hours < 1 || hours > 12) {
      return null;
    }

    hours = to24Hours(hours, match[3].toUpperCase() as TimePeriod);
  }

  // out of range values (e.g. 24:00 or 12:60) are rejected instead of rolling them over
  return hours > 23 || minutes > 59 ? null : { hours, minutes };
};

export const formatTime = (value: TimePartsInterface): string =>
  `${pad(value.hours)}:${pad(value.minutes)}`;

/** A valid time text as `HH:mm`, otherwise `null`. */
export const normalizeTime = (value: unknown): string | null => {
  const parts = parseTime(value);

  return parts ? formatTime(parts) : null;
};

export const toMinutes = (value: TimePartsInterface): number => value.hours * 60 + value.minutes;

export const fromMinutes = (value: number): TimePartsInterface => {
  const wrapped = ((value % minutesPerDay) + minutesPerDay) % minutesPerDay;

  return { hours: Math.floor(wrapped / 60), minutes: wrapped % 60 };
};

export const periodOf = (hours: number): TimePeriod => (hours >= 12 ? 'PM' : 'AM');

/** 0 → 12, 13 → 1: the hour of the 12 hour clock. */
export const to12Hours = (hours: number): number => (hours % 12 === 0 ? 12 : hours % 12);

/** The 1-12 hour of the 12 hour clock with its period as a 0-23 hour. */
export const to24Hours = (hours: number, period: TimePeriod): number =>
  (hours % 12) + (period === 'PM' ? 12 : 0);

/** `HH:mm` in 24 hour format, `h:mm AM` / `h:mm PM` in 12 hour format. */
export const displayTime = (value: TimePartsInterface, format: 12 | 24): string =>
  format === 12
    ? `${to12Hours(value.hours)}:${pad(value.minutes)} ${periodOf(value.hours)}`
    : formatTime(value);

/** `true` when the time is before `min` or after `max` (both inclusive, invalid ones are ignored). */
export const isOutsideTimeRange = (
  value: TimePartsInterface,
  min: string | null | undefined,
  max: string | null | undefined
): boolean => {
  const minimum = parseTime(min);
  const maximum = parseTime(max);
  const time = toMinutes(value);

  return (!!minimum && time < toMinutes(minimum)) || (!!maximum && time > toMinutes(maximum));
};

/** The next (direction 1) or previous (-1) multiple of `step` minutes, around midnight. */
export const stepTime = (
  value: TimePartsInterface,
  step: number,
  direction: 1 | -1
): TimePartsInterface => {
  const size = Number.isFinite(step) && step >= 1 ? Math.floor(step) : 1;
  const time = toMinutes(value);
  const next =
    direction === 1 ? (Math.floor(time / size) + 1) * size : (Math.ceil(time / size) - 1) * size;

  return fromMinutes(next);
};
