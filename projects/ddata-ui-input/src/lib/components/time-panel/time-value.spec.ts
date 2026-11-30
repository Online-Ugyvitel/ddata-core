import {
  displayTime,
  fromMinutes,
  isOutsideTimeRange,
  normalizeTime,
  parseTime,
  stepTime,
  to12Hours,
  to24Hours
} from './time-value';

describe('time values', () => {
  it.each([
    ['00:00', { hours: 0, minutes: 0 }],
    ['9:05', { hours: 9, minutes: 5 }],
    ['23:59', { hours: 23, minutes: 59 }],
    ['12:00 AM', { hours: 0, minutes: 0 }],
    ['12:00 pm', { hours: 12, minutes: 0 }],
    ['9:30PM', { hours: 21, minutes: 30 }]
  ])('should parse %s', (value, expected) => {
    expect(parseTime(value)).toEqual(expected);
  });

  it.each(['24:00', '12:60', '25:61', '12:5', '123:00', '0:00 AM', '13:00 PM', 'dél', '', ' 9:00'])(
    'should reject %j',
    (value) => {
      expect(parseTime(value)).toBeNull();
    }
  );

  it('should reject a value that is not a string', () => {
    expect(parseTime(null)).toBeNull();
    expect(parseTime(930)).toBeNull();
  });

  it('should normalize a time to HH:mm', () => {
    expect(normalizeTime('8:07')).toBe('08:07');
    expect(normalizeTime('8:07 PM')).toBe('20:07');
    expect(normalizeTime('8:7')).toBeNull();
  });

  it('should convert between the 12 and the 24 hour clock', () => {
    expect([0, 1, 11, 12, 13, 23].map(to12Hours)).toEqual([12, 1, 11, 12, 1, 11]);
    expect(to24Hours(12, 'AM')).toBe(0);
    expect(to24Hours(12, 'PM')).toBe(12);
    expect(to24Hours(7, 'PM')).toBe(19);
  });

  it('should display a time in both formats', () => {
    expect(displayTime({ hours: 0, minutes: 5 }, 12)).toBe('12:05 AM');
    expect(displayTime({ hours: 12, minutes: 0 }, 12)).toBe('12:00 PM');
    expect(displayTime({ hours: 8, minutes: 0 }, 24)).toBe('08:00');
  });

  it('should check min and max inclusively and ignore the invalid limits', () => {
    const time = { hours: 8, minutes: 0 };

    expect(isOutsideTimeRange(time, '08:00', '08:00')).toBe(false);
    expect(isOutsideTimeRange(time, '08:01', null)).toBe(true);
    expect(isOutsideTimeRange(time, null, '07:59')).toBe(true);
    expect(isOutsideTimeRange(time, 'reggel', undefined)).toBe(false);
  });

  it('should wrap the minutes of the day', () => {
    expect(fromMinutes(-5)).toEqual({ hours: 23, minutes: 55 });
    expect(fromMinutes(1440)).toEqual({ hours: 0, minutes: 0 });
  });

  it('should step to the multiples of the step, by one minute for an invalid step', () => {
    expect(stepTime({ hours: 10, minutes: 0 }, 15, 1)).toEqual({ hours: 10, minutes: 15 });
    expect(stepTime({ hours: 10, minutes: 7 }, 15, -1)).toEqual({ hours: 10, minutes: 0 });
    expect(stepTime({ hours: 10, minutes: 7 }, 0, 1)).toEqual({ hours: 10, minutes: 8 });
    expect(stepTime({ hours: 10, minutes: 7 }, Number.NaN, -1)).toEqual({ hours: 10, minutes: 6 });
  });
});
