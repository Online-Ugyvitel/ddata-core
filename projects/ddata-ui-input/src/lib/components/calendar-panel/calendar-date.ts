// Date helpers of the calendar panels. Every date is a `YYYY-MM-DD` string of a calendar day: the
// arithmetic runs on UTC midnights, so time zones and daylight saving time never shift a day.
import { DateStructInterface } from '../../models/date/date-struct.interface';
const isoDatePattern = /^(\d{4})-(\d{2})-(\d{2})$/;
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
const dayMs = 86_400_000;
const locale = 'hu-HU';
const titleFormat = new Intl.DateTimeFormat(locale, {
  year: 'numeric',
  month: 'long',
  timeZone: 'UTC'
});
const fullFormat = new Intl.DateTimeFormat(locale, {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC'
});
const shortWeekdayFormat = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
const longWeekdayFormat = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' });
const pad = (value: number, length = 2): string => value.toString().padStart(length, '0');
const toUtc = (value: DateStructInterface): Date =>
  new Date(Date.UTC(value.year, value.month - 1, value.day));
const fromUtc = (value: Date): string =>
  `${pad(value.getUTCFullYear(), 4)}-${pad(value.getUTCMonth() + 1)}-${pad(value.getUTCDate())}`;

export const toIsoDate = (year: number, month: number, day: number): string =>
  `${pad(year, 4)}-${pad(month)}-${pad(day)}`;

export const daysInMonth = (year: number, month: number): number =>
  new Date(Date.UTC(year, month, 0)).getUTCDate();

/** The parts of a valid `YYYY-MM-DD` date, otherwise `null` (e.g. for `2023-02-30`). */
export const parseIsoDate = (value: unknown): DateStructInterface | null => {
  const match = typeof value === 'string' ? isoDatePattern.exec(value.trim()) : null;

  if (!match) {
    return null;
  }
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];

  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
    return null;
  }

  return { year, month, day };
};

/** A `Date` (its local calendar day) or a `YYYY-MM-DD` string as `YYYY-MM-DD`, otherwise `null`. */
export const normalizeIsoDate = (value: Date | string | null | undefined): string | null => {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? null
      : toIsoDate(value.getFullYear(), value.getMonth() + 1, value.getDate());
  }
  const parts = parseIsoDate(value);

  return parts ? toIsoDate(parts.year, parts.month, parts.day) : null;
};

export const todayIso = (): string => normalizeIsoDate(new Date());

export const nowTime = (): string => {
  const now = new Date();

  return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
};

export const isValidTime = (value: unknown): boolean =>
  typeof value === 'string' && timePattern.test(value);
const structOf = (iso: string): DateStructInterface => parseIsoDate(iso);

export const addDays = (iso: string, days: number): string =>
  fromUtc(new Date(toUtc(structOf(iso)).getTime() + days * dayMs));

/** Moves by whole months and keeps the day, or the last day of a shorter month (Jan 31 → Feb 29). */
export const addMonths = (iso: string, months: number): string => {
  const { year, month, day } = structOf(iso);
  const index = year * 12 + (month - 1) + months;
  const targetYear = Math.floor(index / 12);
  const targetMonth = index - targetYear * 12 + 1;

  return toIsoDate(targetYear, targetMonth, Math.min(day, daysInMonth(targetYear, targetMonth)));
};

/** 0 = Sunday … 6 = Saturday. */
export const weekdayOf = (iso: string): number => toUtc(structOf(iso)).getUTCDay();

export const startOfWeek = (iso: string, weekStart: number): string =>
  addDays(iso, -((weekdayOf(iso) - weekStart + 7) % 7));

export const endOfWeek = (iso: string, weekStart: number): string =>
  addDays(startOfWeek(iso, weekStart), 6);

export const startOfMonth = (iso: string): string => `${iso.slice(0, 8)}01`;

export const endOfMonth = (iso: string): string => {
  const { year, month } = structOf(iso);

  return toIsoDate(year, month, daysInMonth(year, month));
};

/** The next given weekday after the day (Monday on a Monday is the Monday of the next week). */
export const nextWeekday = (iso: string, weekday: number): string =>
  addDays(iso, ((weekday - weekdayOf(iso) + 6) % 7) + 1);

export const clampIsoDate = (iso: string, min: string | null, max: string | null): string => {
  if (min && iso < min) {
    return min;
  }

  return max && iso > max ? max : iso;
};

export const isOutsideRange = (iso: string, min: string | null, max: string | null): boolean =>
  (!!min && iso < min) || (!!max && iso > max);

/** "2026. november" */
export const formatMonthTitle = (iso: string): string => titleFormat.format(toUtc(structOf(iso)));

/** "2026. november 10." */
export const formatFullDate = (iso: string): string => fullFormat.format(toUtc(structOf(iso)));

/** The short ("H") and the long ("hétfő") weekday names from the first day of the week. */
export const weekdayNames = (weekStart: number): Array<{ short: string; long: string }> => {
  // 2023-01-01 was a Sunday
  const sunday = Date.UTC(2023, 0, 1);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(sunday + ((weekStart + index) % 7) * dayMs);

    return { short: shortWeekdayFormat.format(date), long: longWeekdayFormat.format(date) };
  });
};

/** A quick pick value: a string as it is, or the result of its function. */
export const resolvePickValue = (value: string | (() => string) | undefined): string | undefined =>
  typeof value === 'function' ? value() : value;
