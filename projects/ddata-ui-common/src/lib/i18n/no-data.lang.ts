import * as noDataText_hu from './hu/no-data.lang';
import * as noDataText_en from './en/no-data.lang';

export const noDataText = {
  hu: noDataText_hu,
  en: noDataText_en
};

/** The texts of one language of the `dd-no-data` component. */
export type NoDataTextType = (typeof noDataText)[keyof typeof noDataText];
