import {
  addDays,
  addMonths,
  clampIsoDate,
  daysInMonth,
  endOfMonth,
  endOfWeek,
  formatFullDate,
  formatMonthTitle,
  isOutsideRange,
  isValidTime,
  nextWeekday,
  normalizeIsoDate,
  nowTime,
  parseIsoDate,
  resolvePickValue,
  startOfMonth,
  startOfWeek,
  todayIso,
  weekdayNames,
  weekdayOf
} from './calendar-date';

describe('calendar-date', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should parse only valid YYYY-MM-DD dates', () => {
    expect(parseIsoDate('2024-02-29')).toEqual({ year: 2024, month: 2, day: 29 });
    expect(parseIsoDate(' 2026-11-10 ')).toEqual({ year: 2026, month: 11, day: 10 });
    expect(parseIsoDate('2023-02-29')).toBeNull();
    expect(parseIsoDate('2023-13-01')).toBeNull();
    expect(parseIsoDate('2023-00-01')).toBeNull();
    expect(parseIsoDate('2023-01-00')).toBeNull();
    expect(parseIsoDate('2023-1-1')).toBeNull();
    expect(parseIsoDate('abc')).toBeNull();
    expect(parseIsoDate(20231010)).toBeNull();
    expect(parseIsoDate(null)).toBeNull();
  });

  it('should normalize dates and strings', () => {
    expect(normalizeIsoDate(new Date(2026, 10, 10, 23, 59))).toBe('2026-11-10');
    expect(normalizeIsoDate(new Date('invalid'))).toBeNull();
    expect(normalizeIsoDate('2026-11-10')).toBe('2026-11-10');
    expect(normalizeIsoDate('10.11.2026')).toBeNull();
    expect(normalizeIsoDate(null)).toBeNull();
    expect(normalizeIsoDate(undefined)).toBeNull();
  });

  it('should give today and the current time', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 5, 7, 3));

    expect(todayIso()).toBe('2026-01-05');
    expect(nowTime()).toBe('07:03');
  });

  it('should validate HH:mm times', () => {
    expect(isValidTime('00:00')).toBe(true);
    expect(isValidTime('23:59')).toBe(true);
    expect(isValidTime('24:00')).toBe(false);
    expect(isValidTime('9:00')).toBe(false);
    expect(isValidTime('09:60')).toBe(false);
    expect(isValidTime(900)).toBe(false);
  });

  it('should do day, month and year arithmetic without time zone shifts', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2024-03-01', -1)).toBe('2024-02-29');
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30');
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2024-01-31', 1)).toBe('2024-02-29');
    expect(addMonths('2026-01-15', -1)).toBe('2025-12-15');
    expect(addMonths('2024-02-29', 12)).toBe('2025-02-28');
    expect(addMonths('2024-02-29', -48)).toBe('2020-02-29');
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2100, 2)).toBe(28);
  });

  it('should find the weeks and the months', () => {
    // 2026-11-11 is a Wednesday
    expect(weekdayOf('2026-11-11')).toBe(3);
    expect(startOfWeek('2026-11-11', 1)).toBe('2026-11-09');
    expect(endOfWeek('2026-11-11', 1)).toBe('2026-11-15');
    expect(startOfWeek('2026-11-11', 0)).toBe('2026-11-08');
    expect(endOfWeek('2026-11-11', 0)).toBe('2026-11-14');
    expect(startOfWeek('2026-11-15', 1)).toBe('2026-11-09');
    expect(startOfMonth('2026-11-11')).toBe('2026-11-01');
    expect(endOfMonth('2026-02-11')).toBe('2026-02-28');
    expect(nextWeekday('2026-11-11', 1)).toBe('2026-11-16');
    expect(nextWeekday('2026-11-09', 1)).toBe('2026-11-16');
    expect(nextWeekday('2026-11-15', 1)).toBe('2026-11-16');
  });

  it('should clamp and check the limits', () => {
    expect(clampIsoDate('2026-11-01', '2026-11-05', null)).toBe('2026-11-05');
    expect(clampIsoDate('2026-11-30', null, '2026-11-20')).toBe('2026-11-20');
    expect(clampIsoDate('2026-11-10', null, null)).toBe('2026-11-10');
    expect(isOutsideRange('2026-11-04', '2026-11-05', null)).toBe(true);
    expect(isOutsideRange('2026-11-05', '2026-11-05', '2026-11-05')).toBe(false);
    expect(isOutsideRange('2026-11-06', null, '2026-11-05')).toBe(true);
    expect(isOutsideRange('2026-11-06', null, null)).toBe(false);
  });

  it('should format in Hungarian', () => {
    expect(formatMonthTitle('2026-11-10')).toBe('2026. november');
    expect(formatFullDate('2025-10-20')).toBe('2025. október 20.');
    expect(weekdayNames(1).map((name) => name.short)).toEqual([
      'H',
      'K',
      'Sze',
      'Cs',
      'P',
      'Szo',
      'V'
    ]);
    expect(weekdayNames(0)[0]).toEqual({ short: 'V', long: 'vasárnap' });
  });

  it('should resolve quick pick values', () => {
    expect(resolvePickValue('2026-11-10')).toBe('2026-11-10');
    expect(resolvePickValue(() => '09:00')).toBe('09:00');
    expect(resolvePickValue(undefined)).toBeUndefined();
  });
});
