import { Observable } from 'rxjs';

/**
 * One option of `dd-autocomplete`: a plain object of the caller's `search` / `recent` / `resolve`
 * sources. The component reads the displayed text from `item[text]`, the value written to the
 * model from `item[valueField]` and the optional secondary line from `item[descriptionField]`.
 */
export type AutocompleteItem = Record<string, unknown>;

/**
 * The "+ Új: „<keresés>”" action in the footer of the `dd-autocomplete` panel.
 *
 * - `label`: the name of the new item, e.g. "Új partner" (the footer hint is "Enter: új partner").
 * - `run(query)`: creates the item from the typed text. When it returns an `Observable`, its item
 *   is selected and `created` emits it; when it returns nothing (e.g. it opens a dialog), the panel
 *   only closes.
 */
export interface AutocompleteCreateActionInterface {
  label: string;
  run(query: string): Observable<AutocompleteItem> | void;
}

export type AutocompleteCreateAction = AutocompleteCreateActionInterface;

/** The context of the `itemTemplate` of `dd-autocomplete` (one option). */
export interface AutocompleteItemContextInterface {
  /** The item, also as `let-item`. */
  $implicit: AutocompleteItem;
  item: AutocompleteItem;
  /** The displayed text of the item (`item[text]`). */
  label: string;
  /** The current text of the field, e.g. for an own highlight. */
  query: string;
  /** The option is the keyboard-active one (`aria-activedescendant`). */
  active: boolean;
  /** The option is the selected value of the field. */
  selected: boolean;
  /** The option can't be selected (`aria-disabled`). */
  disabled: boolean;
}

export type AutocompleteItemContext = AutocompleteItemContextInterface;
