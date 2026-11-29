import { AutocompleteItem } from './autocomplete-item.interface';
import { AutocompleteStateInterface } from './autocomplete-search';

/** The texts of the `role="status"` live region of `dd-autocomplete`. */
export interface AutocompleteStatusTextsInterface {
  loadingText: string;
  searchErrorText: string;
  emptyText: string;
  narrowSearchText: string;
  recentHeading: string;
}

export const isEmptyValue = (value: unknown): boolean =>
  value === null || value === undefined || value === '';

/** `item[field]` as a text, `''` when it is missing. */
export const itemText = (
  item: AutocompleteItem | null | undefined,
  field: string | null
): string => {
  const value = field === null ? null : item?.[field];

  return isEmptyValue(value) ? '' : String(value);
};

/** IDs are compared as texts: `12` and `'12'` are the same item. */
export const isSameValue = (first: unknown, second: unknown): boolean =>
  String(first) === String(second);

export const autocompleteOptionId = (prefix: string, index: number): string =>
  `${prefix}_option_${index}`;

/** The items of the panel: the first `maxResults` of a `ready` state. */
export const visibleAutocompleteItems = (
  state: AutocompleteStateInterface,
  maxResults: number
): Array<AutocompleteItem> => (state.status === 'ready' ? state.items.slice(0, maxResults) : []);

/** "3 találat", "Nincs találat", "Betöltés…", the error, "Legutóbbiak: 2 elem", "8+ találat. …". */
export const autocompleteStatusMessage = (
  state: AutocompleteStateInterface,
  maxResults: number,
  texts: AutocompleteStatusTextsInterface
): string => {
  const count = visibleAutocompleteItems(state, maxResults).length;

  switch (state.status) {
    case 'loading':
      return texts.loadingText;
    case 'error':
      return texts.searchErrorText;
    case 'ready':
      if (count === 0) {
        return texts.emptyText;
      }

      if (state.items.length > maxResults) {
        return `${count}+ találat. ${texts.narrowSearchText}.`;
      }

      return state.isRecent ? `${texts.recentHeading}: ${count} elem` : `${count} találat`;
    default:
      return '';
  }
};
