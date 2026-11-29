# Autocomplete Component

A search field with server-side results (WAI-ARIA APG "Combobox with list autocomplete"). While you type, the component
calls your `search` function and lists the items in a CDK overlay below the field (`PickerOverlayService`). The picked
item's ID (`item[valueField]`) is written to `model[field]`; on an empty field the recent items are listed, and an
optional footer creates a new item from the typed text. The component does no HTTP request of its own: it only calls the
functions you give it, so permissions and tenant isolation stay in your services.

It is a new component: `dd-autocomplete-box` (free text, model swap), `dd-autocomplete-select` (local list) and
`dd-select [mode]="'autocomplete'"` are unchanged. Like the other `dd-*` fields it is not a `ControlValueAccessor`: it gets
`[model]` and `field`.


## Usage

```html
<dd-autocomplete
  [model]="partnerFilter"
  field="partner_id"
  labelText="Partner"
  [search]="partnerSource.search"
  [recent]="partnerSource.recent"
  [resolve]="partnerSource.resolve"
  [createNew]="{ label: 'Új partner', run: createPartner }"
  descriptionField="email"
  (selected)="partnerSource.remember($event)"
></dd-autocomplete>
```

```typescript
import { AutocompleteCreateAction, AutocompleteItem } from '@netdjw/ddata-ui-input';

// arrow functions keep `this`
search = (query: string): Observable<Array<AutocompleteItem>> =>
  this.partnerService.search({ q: query, limit: 9 }); // one more than maxResults shows "Szűkítsd a keresést"
recent = (): Observable<Array<AutocompleteItem>> => this.partnerService.recent();
resolve = (id: unknown): Observable<AutocompleteItem | null> => this.partnerService.get(id);
createPartner = (name: string): Observable<AutocompleteItem> => this.partnerService.create({ name });
```

Your own option layout gets an `AutocompleteItemContext` (`$implicit` / `item`, `label`, `query`, `active`, `selected`,
`disabled`):

```html
<dd-autocomplete [model]="invoice" field="partner_id" [search]="search" [itemTemplate]="partnerOption"></dd-autocomplete>

<ng-template #partnerOption let-item let-label="label">
  <span>{{ label }}</span> <small>{{ item.tax_number }}</small>
</ng-template>
```


## Behaviour

- **Search.** The typed text goes through `debounceTime(debounce)` (300 ms) and `distinctUntilChanged` (trimmed), then
  `switchMap`: the previous request is dropped, only the result of the last one is shown. Below `minLength` characters
  nothing is requested and the panel closes. A failing `search` (an error or a throw) is **not** swallowed: the panel shows
  an error row ("A keresés nem sikerült", `triangle-exclamation` icon) with an "Újra" button that repeats the request. The
  search error is a state of the panel, not a validation error: the field does not get `.is-invalid`.
- **Recent items.** On focus (and when the text is deleted) an empty field lists `recent()` under the "Legutóbbiak"
  heading (`role="group"` labelled by the heading). Without `recent`, or with an empty list, no panel opens.
- **Selection.** Enter on the active option or a click writes `model[field] = item[valueField]` (`null` when the item
  has no value), puts `item[text]` into the input, emits `selected` and, when the field is valid (or has no validation
  rules), `changed`. Moving the active option never rewrites the text. When the field has a selection, a "Kijelölés
  törlése" × button (28 px, not a tab stop) clears it: `model[field] = null`, `selected` emits `null`. Deleting the whole
  text clears the selection too.
- **Leaving the field.** <kbd>Tab</kbd>, an outside click or a blur closes the panel without a selection; a changed text
  gets the selected item's text back, a typed text without a selection stays. A field with validation rules is validated
  on blur (e.g. `required` without a selection → `.is-invalid`, `aria-invalid="true"`, the error id in
  `aria-describedby`).
- **Create.** With `createNew`, the footer shows the "Enter: új partner" hint and a "+ Új partner: „&lt;text&gt;”" button
  (subtle primary, 28 px). The button, or <kbd>Enter</kbd> when no option is active, calls `createNew.run(text)`; the item
  of the returned `Observable` is selected and emitted by `created` (and `selected`). When `run` returns nothing (e.g. it
  opens a dialog), the panel only closes. A failed create shows the error row; "Újra" runs it again.
- **resolve.** When `model[field]` holds an ID but the field has no text yet (on init, a new model or a new `field`),
  `resolve(id)` gets the item to show. An ID that equals the selected item's (`12` and `'12'` too) is not resolved again.
- **Disabled options.** An item with a truthy `item[disabledField]` (`disabled`) is `aria-disabled="true"`, it can be
  reached with the arrow keys but not selected; its secondary line shows `item[disabledReasonField]` (`disabledReason`).
- **maxResults.** At most `maxResults` (8) options are listed; when the source gives more, a "Szűkítsd a keresést" row is
  shown below them. A long text is cut with an ellipsis; the option's `title` holds the whole text.

### States

| State | Field | Panel |
|-------|-------|-------|
| closed | placeholder in `--bs-secondary-color`, `faChevronDown` on the right | - |
| focus-recent | focused | "Legutóbbiak" group |
| results | the text | options, the matching part in `<mark>` (`--bs-warning-bg-subtle`, `color: inherit`, `--bs-border-radius-sm`) |
| loading | `aria-busy="true"`, `faSpinner` in place of the chevron | "Betöltés…", the listbox is `aria-busy` |
| empty | - | „Nincs találat a(z) „&lt;text&gt;” kifejezésre.” and the create footer |
| selected | the item's text, the × button | on reopening the selected option is `--bs-primary-text-emphasis` with a check mark, `aria-selected="true"` |
| disabled | `disabled`, `.is-disabled`, no × button | never opens |
| invalid | `.is-invalid`, `aria-invalid="true"` | - |
| error | - | error row and "Újra" |


## Keyboard and accessibility

The input is the only tab stop and keeps the DOM focus; the active option is followed by `aria-activedescendant`.

- The input: `role="combobox"`, `aria-autocomplete="list"`, `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls`
  (the listbox id while open), `aria-activedescendant`, `aria-busy`, `aria-required`, `aria-invalid`,
  `aria-describedby` (help and error).
- <kbd>↓</kbd> opens the panel (on the first option) or moves to the next option (from the last one to the first);
  <kbd>↑</kbd> moves to the previous option, above the first one back to the input (no active option), and opens the
  panel on the last option. <kbd>Alt</kbd>+<kbd>↓</kbd> opens without an active option.
- <kbd>Enter</kbd> selects the active option, or creates a new item when no option is active (`createNew`).
- <kbd>Escape</kbd> closes the panel; a second <kbd>Escape</kbd> clears the text and the selection. The event is stopped
  while the field uses it, so a Bootstrap modal around the field stays open; on an empty field it is left alone.
- <kbd>Tab</kbd> closes the panel and moves on **without** selecting the active option.
- A click on the input opens the panel, the chevron toggles it. Every `mousedown` in the panel is prevented, so the blur
  of the input does not close the panel before the click of an option or a button.
- A `role="status"` live region tells the state: "3 találat", "Nincs találat", "Betöltés…", the search error,
  "Legutóbbiak: 2 elem", "8+ találat. Szűkítsd a keresést.".
- The panel content: `role="listbox"` named "Találatok: &lt;label&gt;" (`listLabel`), the options `role="option"`
  (`aria-selected`, `aria-disabled`); the status rows and the footer buttons stand outside of the listbox. The overlay pane
  itself has no role (`role: 'none'` of `PickerOverlayService`).


## Panel and theming

The panel lives in a `.cdk-overlay-pane` (`dd-picker-panel dd-autocomplete-pane`), so a dialog or a scroll container
never clips it; it follows the field on scroll and resize. It is as wide as the field, but at least 21.25rem (340 px),
with `--bs-body-bg`, a `1px solid var(--bs-border-color)` border, 12 px radius and `--dcms-elevation` shadow. The list is
`maxResults × 2rem` high and scrolls; the footer stays below it. An option has `0.375rem 0.875rem` padding, a 13 px / 500
main line and a 12 px `--bs-secondary-color` secondary line (`descriptionField`); the active option has the
`--dcms-row-hover-bg` background **and** a start edge bar (`--dcms-indicator-selected-start`), not colour alone. The group
heading is 11 px / 600, upper case. The closest `[data-bs-theme]` of the field is copied to the pane, so light and dark
modes follow the field; under `prefers-reduced-motion: reduce` the panel has no opening animation. The package sets no
global z-index: an application that needs the panel above a Bootstrap modal sets it on `.cdk-overlay-container`.


## API

| Parameter name | Type | Required | Default value | Description |
|----------------|------|----------|---------------|-------------|
| `model` | `BaseModelInterface<any> & FieldsInterface<any>` | yes | `new BaseModel()` | The model; the ID is written to `model[field]`. `null` is logged and ignored. |
| `field` | `string` | yes | `''` (`'undefined'` → `isValid`) | The model's field of the ID. |
| `search` | `(query: string) => Observable<Array<AutocompleteItem>>` | yes | - | The items of a (trimmed) query. |
| `recent` | `(() => Observable<Array<AutocompleteItem>>) \| null` | no | `null` | The items of an empty field ("Legutóbbiak"). |
| `resolve` | `((id: unknown) => Observable<AutocompleteItem \| null>) \| null` | no | `null` | The item of an ID in the model that has no text yet. |
| `createNew` | `AutocompleteCreateAction \| null` | no | `null` | `{ label: string; run(query: string): Observable<AutocompleteItem> \| void }`, the create footer. |
| `text` | `string` | no | `name` | The field of the displayed text. |
| `valueField` | `string` | no | `id` | The field of the value written to the model. |
| `descriptionField` | `string \| null` | no | `null` | The field of the secondary line. |
| `disabledField` | `string` | no | `disabled` | A truthy value makes the option `aria-disabled`. |
| `disabledReasonField` | `string` | no | `disabledReason` | The reason of a disabled option, shown in its secondary line. |
| `itemTemplate` | `TemplateRef<AutocompleteItemContext> \| null` | no | `null` | Own option layout. |
| `placeholder` | `string` | no | `''` | Placeholder; the model's placeholder when empty. |
| `minLength` | `number` | no | `0` | Characters needed for a search. |
| `debounce` | `number` | no | `300` | Debounce time of the typed text (ms). |
| `maxResults` | `number` | no | `8` | Listed options; more items show the "Szűkítsd a keresést" row. |
| `emptyText` | `string` | no | `Nincs találat` | Empty result. |
| `loadingText` | `string` | no | `Betöltés…` | Loading row. |
| `searchErrorText` | `string` | no | `A keresés nem sikerült` | Search error row (not `errorText`, which is the field's validation message). |
| `recentHeading` | `string` | no | `Legutóbbiak` | Heading of the recent items. |
| `retryLabel` | `string` | no | `Újra` | Retry button of the error row. |
| `clearLabel` | `string` | no | `Kijelölés törlése` | Accessible name of the × button. |
| `narrowSearchText` | `string` | no | `Szűkítsd a keresést` | The row below `maxResults` options. |
| `listLabel` | `string` | no | `Találatok` | The listbox is named "`listLabel`: &lt;field label&gt;". |
| `disabled` | `boolean` | no | `false` | The input is disabled, the panel never opens. |
| `isViewOnly` | `boolean` | no | `false` | Shows the selected text in a `div` instead of the input. |
| `size` | `'md' \| 'sm'` | no | `md` | Control height (32 / 28 px). |
| `layout` | `'stacked' \| 'inline'` | no | `stacked` | Label above, or a label column (label, help, error; `.dd-field-label-col`) on the left. |
| `showLabel` | `boolean` | no | `true` | Label is visible or not. |
| `labelText` | `string` | no | `''` | Text of the `label` (overrides the model's label). |
| `prepend` / `append` | `string` | no | `''` | Prefix / suffix text inside the control. |
| `autoFocus` | `boolean` | no | `false` | Focuses the input after the view init. |
| `helpText` / `errorText` / `errorSuggestion` | `string` | no | `''` | Help text, error message override and suggestion of the form field skeleton. |
| `wrapperClass` | `string` | no | `dd-field` | Class of the wrapper `div`. |
| `labelClass` | `string` | no | `form-label` | Class of the `label`. |
| `inputBlockClass` | `string` | no | `dd-field-control` | Class of the control block. |
| `inputClass` | `string` | no | `form-control` | Class of the `input`. |
| `viewOnlyClass` | `string` | no | `form-control border-0 bg-body-tertiary` | Class of the view only `div`. |
| `inputBlockExtraClass` | `string` | no | `''` | **Deprecated**, does nothing. |


### Output

| Parameter name | Type | Description |
|----------------|------|-------------|
| `selected` | `EventEmitter<AutocompleteItem \| null>` | The selected item; `null` when the selection is cleared. |
| `changed` | `EventEmitter<BaseModelInterface<unknown>>` | The model after a selection or a clear, when the field is valid (or has no validation rules). |
| `created` | `EventEmitter<AutocompleteItem>` | The item created by `createNew.run()`; it is selected too. |
| `queryChange` | `EventEmitter<string>` | The text of the field at every change. |


### Methods

| Method | Description |
|--------|-------------|
| `open()`, `close()` | Opens the panel (the loaded items or the items of the text) / closes it without a selection. |
| `selectItem(item)` | Selects an item (not a disabled one). |
| `clear()` | Empties the text and the selection. |
| `retry()` | Repeats the failed request. |


### Types

```typescript
type AutocompleteItem = Record<string, unknown>;

interface AutocompleteCreateActionInterface {
  label: string;
  run(query: string): Observable<AutocompleteItem> | void;
}
type AutocompleteCreateAction = AutocompleteCreateActionInterface;

interface AutocompleteItemContextInterface {
  $implicit: AutocompleteItem; item: AutocompleteItem; label: string; query: string;
  active: boolean; selected: boolean; disabled: boolean;
}
type AutocompleteItemContext = AutocompleteItemContextInterface;
```


## See also

- [Autocomplete Box Component](autocomplete-box-component.md) (free text with a model swap)
- [Select Component](select-component.md) (`mode="autocomplete"`: a local list)
