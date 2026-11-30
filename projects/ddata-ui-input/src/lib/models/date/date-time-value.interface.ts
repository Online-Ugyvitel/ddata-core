/** The value applied in the `withTime` panel of `dd-input-date`: `YYYY-MM-DD` and `HH:mm`. */
export interface DdDateTimeValueInterface {
  date: string;
  time: string;
}

/** The value applied in the panel of `dd-input-date-range`; the times are `''` without `withTime`. */
export interface DdDateRangeValueInterface {
  start: string;
  end: string;
  startTime: string;
  endTime: string;
}
