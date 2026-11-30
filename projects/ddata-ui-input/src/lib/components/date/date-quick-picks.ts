import { DdQuickPick, DdRangeQuickPick } from '../../models/date/quick-pick.interface';
import {
  addDays,
  endOfMonth,
  nextWeekday,
  nowTime,
  startOfMonth,
  todayIso
} from '../calendar-panel/calendar-date';

/** The default chips of `dd-input-date` in `withTime` mode; the dates are taken on press. */
export const defaultDateQuickPicks = (): Array<DdQuickPick> => [
  { label: 'Most', date: todayIso, time: nowTime },
  { label: 'Holnap 9:00', date: () => addDays(todayIso(), 1), time: '09:00' },
  { label: 'Hétfő 9:00', date: () => nextWeekday(todayIso(), 1), time: '09:00' },
  // an empty date keeps the values of the panel and moves the focus to the date field
  { label: 'Egyéni', date: '' }
];

/** The default chips of `dd-input-date-range`; the dates are taken on press. */
export const defaultRangeQuickPicks = (): Array<DdRangeQuickPick> => [
  { label: 'Ma', start: todayIso, end: todayIso },
  { label: 'Elmúlt 7 nap', start: () => addDays(todayIso(), -6), end: todayIso },
  { label: 'Elmúlt 30 nap', start: () => addDays(todayIso(), -29), end: todayIso },
  { label: 'Ez a hónap', start: () => startOfMonth(todayIso()), end: () => endOfMonth(todayIso()) }
];
