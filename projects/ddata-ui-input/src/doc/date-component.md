# Date Component

A date input UI form element. The calendar opens in a CDK overlay panel (`dd-calendar-panel`, opened by
`PickerOverlayService`) below the field; typing the date is always possible, the panel is a convenience
(WCAG 2.2 SC 3.3.7). It needs no third-party datepicker package, only the `@angular/cdk` peer.

For a date range (filters) use [`dd-input-date-range`](#date-range-component).


## Usage

```html
<dd-input-date [model]="post" field="publish_date" [min]="today"></dd-input-date>

<!-- date and time: quick picks, date and time fields, an info slot and a footer -->
<dd-input-date [model]="post" field="publish_date" [withTime]="true" timeField="publish_time" [min]="today">
  <p ddPickerInfo>A bejegyzés az Időzített csoportba kerül, és nov. 10-én 9:00-kor jelenik meg.</p>
</dd-input-date>
```


## Behaviour

- The panel opens on a click of the field, on the calendar icon button (it toggles) and on <kbd>Alt</kbd>+<kbd>↓</kbd>.
  It does not open when the field is `disabled` or `isViewOnly`.
- The field is a `role="combobox"` with `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls` (the panel id); the
  panel is a non-modal dialog (`role="dialog"`, `aria-modal="false"`) named "Dátum választása: &lt;label&gt;". While the
  panel is open the field keeps the focus style (`.dd-control.is-open`).
- On opening the focus goes to the selected day (or today, clamped into `min` / `max`). Keys on the grid (APG Date Picker
  Dialog, roving `tabindex`): <kbd>←</kbd>/<kbd>→</kbd> ±1 day, <kbd>↑</kbd>/<kbd>↓</kbd> ±1 week, <kbd>Home</kbd>/<kbd>End</kbd>
  start / end of the week, <kbd>PageUp</kbd>/<kbd>PageDown</kbd> ±1 month, <kbd>Shift</kbd>+<kbd>PageUp</kbd>/<kbd>PageDown</kbd>
  ±1 year, <kbd>Enter</kbd>/<kbd>Space</kbd> pick, <kbd>Escape</kbd> close.
- A picked day is written to `model[field]` as `YYYY-MM-DD`, the field is validated
  (`helperService.validateField`), `changed` emits when it is valid, the panel closes and the focus goes back to the field.
- <kbd>Escape</kbd> closes only the panel (the event is stopped, a Bootstrap modal around the field stays open). An outside
  click closes it too, without taking the focus from the clicked control. Destroying the component removes the overlay.
- Hungarian names with `Intl` (`hu-HU`): title "2026. november", weekdays H, K, Sze, Cs, P, Szo, V (`abbr` with the full
  name), every day labelled with the full date ("2026. november 10."); the month title is an `aria-live="polite"` region.
  Today has `aria-current="date"`, the selected day `aria-selected="true"`, a day outside of `min` / `max`
  `aria-disabled="true"` (struck through, it can't be picked).
- Typed values work like before: `typeChange` writes the typed text to the model; a date outside of `min` / `max` is not
  written and the field gets into `validationErrors` (`.is-invalid`, `aria-invalid`). An unparsable text is written and the
  validation rules of the field (e.g. `iso_date`) decide.
- The overlay lives under `body` (or in the browser's top layer), so a modal or a scroll container never clips it; it
  follows the field on scroll and resize. The closest `[data-bs-theme]` of the field is copied to the overlay pane. The
  package sets no global z-index: an application that needs the panel above its own layers sets it on
  `.cdk-overlay-container`. Under `prefers-reduced-motion: reduce` the panel has no opening animation.

### `withTime` mode

The panel shows quick pick chips above the calendar (default: "Most", "Holnap 9:00", "Hétfő 9:00", "Egyéni"; the chosen
one has `aria-pressed="true"`), a "Dátum" (`YYYY-MM-DD`) and an "Idő" (`HH:mm`) field below it, the `[ddPickerInfo]`
content slot (`aria-live="polite"`, the caller writes the consequence of the choice there) and a footer ("Mégse" and
`applyLabel`). A chip or a picked day only fills the fields; <kbd>Enter</kbd> in a field or the apply button writes
`model[field]` (`YYYY-MM-DD`) and `model[timeField]` (`HH:mm`), <kbd>Escape</kbd> or "Mégse" cancels. The field shows
"&lt;date&gt; &lt;time&gt;" and a typed "2026-11-10 09:00" is split into the two model fields.

```typescript
import { DdQuickPick } from '@netdjw/ddata-ui-input';

quickPicks: Array<DdQuickPick> = [
  { label: 'Holnap 8:00', date: () => tomorrow(), time: '08:00' },
  { label: 'Egyéni', date: '' } // an empty date keeps the values and focuses the date field
];
```


## API

| Parameter name | Type | Required | Default value | Description |
|----------------|------|----------|---------------|-------------|
| `model` | `BaseModelInterface<any> & FieldsInterface<any>` | yes | `new BaseModel()` | The model what you want to handle. `null` is replaced with an empty `BaseModel`. |
| `field` | `string` | yes | `''` (`'undefined'` → `isValid`) | The model's field what you want to handle. |
| `moment` | moment.js instance | no | `moment` | A moment.js instance with your settings; used to parse typed dates and string `min` / `max`. |
| `format` | `string` | no | `YYYY-MM-DD` | moment.js format of a typed date and of string `min` / `max`. Picked days are always `YYYY-MM-DD`. |
| `separator` | `string` | no | `-` | Date separator string. |
| `min` | `Date \| string \| null` | no | `null` | Earliest allowed date (inclusive). A string is parsed in `format`. Earlier days are disabled in the calendar; a typed earlier date is not written to the model and the field is marked invalid. An invalid value is ignored with a console warning. |
| `max` | `Date \| string \| null` | no | `null` | Latest allowed date (inclusive), works the same way as `min`. |
| `weekStart` | `0 \| 1` | no | `1` | First day of the week in the calendar: `1` Monday, `0` Sunday. |
| `withTime` | `boolean` | no | `false` | Date and time mode (see above). |
| `timeField` | `string` | no | `''` | The model's time field (`HH:mm`) in `withTime` mode. It is validated only when it has validation rules. |
| `quickPicks` | `Array<DdQuickPick> \| null` | no | `null` | Quick pick chips of `withTime` mode; `null` = the defaults, `[]` = none. |
| `applyLabel` | `string` | no | `Alkalmaz` | Apply button of `withTime` mode. |
| `cancelLabel` | `string` | no | `Mégse` | Cancel button of `withTime` mode. |
| `openLabel` | `string` | no | `Naptár megnyitása` | Accessible name of the calendar icon button. |
| `pickerLabel` | `string` | no | `Dátum választása` | The panel is named "`pickerLabel`: &lt;field label&gt;". |
| `append` | `string` | no | `''` | Suffix text inside the control. |
| `prepend` | `string` | no | `''` | Prefix text inside the control. |
| `labelText` | `string` | no | `''` | Text in `label` (overrides the model's label). |
| `disabled` | `boolean` | no | `false` | Input is disabled or not; the panel does not open. |
| `isViewOnly` | `boolean` | no | `false` | If `true` the component shows only a `div` element instead of `input`. |
| `showLabel` | `boolean` | no | `true` | Label is visible or not. |
| `showIcon` | `boolean` | no | `true` | Calendar icon button is visible or not. |
| `autoFocus` | `boolean` | no | `false` | Set autofocus on the element. |
| `helpText` / `errorText` / `errorSuggestion` | `string` | no | `''` | Help text, error message override and suggestion of the form field skeleton. |
| `size` | `'md' \| 'sm'` | no | `md` | Control height (32 / 28 px). |
| `layout` | `'stacked' \| 'inline'` | no | `stacked` | Label above, or a label column (label, help, error; `.dd-field-label-col`) on the left and the control on the right. |
| `inputClass` | `string` | no | `form-control` | Class of `input` element. |
| `labelClass` | `string` | no | `form-label` | Class of `label` element. |
| `inputBlockClass` | `string` | no | `dd-field-control` | Class of the control block. |
| `wrapperClass` | `string` | no | `dd-field` | Class of the wrapper `div` element. |
| `viewOnlyClass` | `string` | no | `form-control border-0 bg-body-tertiary` | Class of the `div` shown when `isViewOnly` is `true`. |
| `buttonClass` | `string` | no | `dd-control-button` | Class of the calendar icon button (the suffix inside the control) that opens the panel. |
| `inputBlockExtraClass` | `string` | no | `''` | **Deprecated**, does nothing. |
| `labelApply`, `labelCancel` | `string` | no | `OK`, `Cancel` | **Deprecated**, accepted but do nothing (see `applyLabel` / `cancelLabel`). |
| `position`, `direction` | `string` | no | `center`, `down` | **Deprecated**, accepted but do nothing: the panel opens below the field (start, then end aligned) or above it when there is no room. |
| `autoApply`, `singleDatePicker` | `boolean` | no | `true` | **Deprecated**, accepted but do nothing: a picked day is applied at once; use `dd-input-date-range` for a range. |


### Output

| Parameter name | Type | Description |
|----------------|------|-------------|
| `changed` | `EventEmitter<BaseModelInterface & FieldsInterface>` | Fires with the model when a date is picked (or applied in `withTime` mode) and the field is valid. |


### Methods

| Method | Description |
|--------|-------------|
| `open()`, `close()`, `toggle()` | Opens / closes the panel. |
| `selectDate(value: string \| null)` | Writes a `YYYY-MM-DD` date (`null` = empty) to the model, validates it and emits `changed`. |
| `change(value: DateStructInterface)` | **Deprecated**, use `selectDate`. Takes `{ year, month, day }`. |
| `typeChange(event: Event)` | Handles a typed value. |


## Date range component

`dd-input-date-range` selects a range with one calendar: the first click is the start, the second one the end (the pointer
previews the range after the start); a reversed range is swapped. Below the calendar there are "Kezdete" and "Vége" fields
(typing works), above it quick picks (default: "Ma", "Elmúlt 7 nap", "Elmúlt 30 nap", "Ez a hónap"), and a footer with
"Törlés" (empties both model fields and emits `changed`) and "Alkalmaz". Both model fields get `YYYY-MM-DD`. The relative
labels of a filter chip (e.g. "elmúlt 7 nap") are the caller's job.

```html
<dd-input-date-range [model]="filter" field="date_from" endField="date_to"></dd-input-date-range>
```

Inputs: `model`, `field` (start), `endField` (end), `min`, `max`, `weekStart`, `showLabel`, `labelText`, `disabled`,
`isViewOnly`, `withTime` with `timeField` and `endTimeField` (`HH:mm`), `quickPicks: Array<DdRangeQuickPick> | null`,
`separator` (`' – '`), `applyLabel` (`Alkalmaz`), `clearLabel` (`Törlés`), `startLabel` (`Kezdete`), `endLabel` (`Vége`),
`openLabel`, `pickerLabel` (`Időszak választása`) and the common field inputs of `dd-input` (`inputClass`, `labelClass`,
`inputBlockClass`, `wrapperClass`, `viewOnlyClass`, `buttonClass`, `showIcon`, `autoFocus`, `helpText`, `errorText`,
`errorSuggestion`, `size`, `layout`, `prepend`, `append`). Output: `changed`, emitted when every field with validation
rules is valid.


## See also

- `dd-calendar-panel` (`DdataCalendarPanelComponent`): the calendar grid alone, inputs `value`, `min`, `max`, `weekStart`,
  `rangeStart`, `rangeEnd`, `autoFocus`; outputs `valueChange` (`YYYY-MM-DD`), `monthChange` (`YYYY-MM`), `hoverChange`.
- `PickerOverlayService`: `open({ origin, template, viewContainerRef, ariaLabel, role, panelClass, id, returnFocusTo,
  width, minWidth })` returns a `PickerOverlayRef` (`closed`, `close(restoreFocus = true)`, `isOpen`, `id`,
  `updatePosition()`). `role` is `'dialog'`, `'listbox'` or `'none'` (no role and no name on the pane, for a panel whose
  content has the role, like `dd-autocomplete`); `close(false)` never moves the focus (e.g. on a blur of the field).
- [moment.js](https://momentjs.com/)
- Validator Service, `iso_date` validation rule
