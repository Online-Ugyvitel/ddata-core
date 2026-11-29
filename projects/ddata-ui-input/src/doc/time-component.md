# Time Component

A time input UI form element. The model field is always a 24 hour `HH:mm` string. Typing the time is always possible; a
click of the field, the clock icon button or <kbd>Alt</kbd>+<kbd>↓</kbd> opens a time panel (`dd-time-panel`) in a CDK
overlay below the field (`PickerOverlayService`). The panel has quick pick chips and an hour and a minute field, but no
long time list. It needs no third-party timepicker package, only the `@angular/cdk` peer.


## Usage

```html
<dd-input-time [model]="appointment" field="start_time"></dd-input-time>

<!-- 12 hour display (AM / PM), 5 minute steps, own chips and limits; the model stays HH:mm -->
<dd-input-time
  [model]="appointment"
  field="start_time"
  [format]="12"
  [step]="5"
  [quickPicks]="['08:00', '12:30', '17:00']"
  min="08:00"
  max="18:00"
  (changed)="onTimeChanged($event)"
></dd-input-time>
```


## Behaviour

- The field is a `role="combobox"` with `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls` (the panel id). The
  panel is a non-modal dialog (`role="dialog"`, `aria-modal="false"`, class `dd-picker-panel`) named
  "Idő választása: &lt;label&gt;" ("Idő választása" without a label). While it is open the field keeps the focus style
  (`.dd-control.is-open`). It does not open when the field is `disabled` or `isViewOnly`.
- The panel: a title ("Idő választása", `pickerLabel`), the quick pick chips (`quickPicks`, 26 px pill buttons, the chip of
  the current value has `aria-pressed="true"`), an "Óra" and a "Perc" field (32 px, `inputmode="numeric"`), in 12 hour
  format an AM / PM switch (`role="radiogroup"`, the arrow keys switch it) and a footer with "Mégse" and "Alkalmaz". The tab
  order is chips → hour → minute → AM / PM → buttons; the focus goes to the hour field when the panel opens.
- <kbd>↑</kbd>/<kbd>↓</kbd> in the hour field step one hour, in the minute field `step` minutes (to the next multiple of
  `step`, e.g. `08:07` → `08:10` with `step=5`); the time rolls over (`08:59` ↑ → `09:00`, `23:59` ↑ → `00:00`).
- A chip, the "Alkalmaz" button or <kbd>Enter</kbd> in the panel fields writes `model[field]` as `HH:mm`, validates the
  field (`helperService.validateField`), emits `changed` when it is valid, closes the panel and gives the focus back to the
  field. <kbd>Escape</kbd> or "Mégse" closes the panel without a change (only the panel: a Bootstrap modal around the
  field stays open). An outside click closes it too; destroying the component removes the overlay.
- A chip outside of `min` / `max` is `aria-disabled="true"` and struck through, it can't be picked; an applied hour and
  minute outside of the range is not written, the panel shows the allowed range.
- Typing (`keyup`): a valid time is written at once as `HH:mm`, also when it is not a chip (`8:07` → `08:07`; `9:30 PM`
  is accepted too). A text that is not a time (`25:61`) or is outside of `min` / `max` is **not** written to the model; the
  field gets into `validationErrors` (`.is-invalid`, `aria-invalid`) until a valid time is typed or picked. An empty text
  empties the field (the validation rules decide, e.g. `required`). Keys that leave the text unchanged do nothing.
- In 12 hour format (`format=12`) the chips and the hour field show the 12 hour clock (`12:00 PM`, `12:00 AM` = `00:00`);
  the model is always 24 hour, the field shows the model value.
- The panel is as wide as the field, but at least 14rem, with a 12 px radius. Colours come from the `--dcms-*` tokens with
  Bootstrap 5.3 fallbacks; the closest `[data-bs-theme]` of the field is copied to the overlay pane, so light and dark modes
  follow the field. Under `prefers-reduced-motion: reduce` the panel has no opening animation. The package sets no global
  z-index: set it on `.cdk-overlay-container` in the application if needed.


## API

| Parameter name | Type | Required | Default value | Description |
|----------------|------|----------|---------------|-------------|
| `model` | `BaseModelInterface<any> & FieldsInterface<any>` | yes | `new BaseModel()` | The model what you want to handle. `null` is logged and ignored. |
| `field` | `string` | yes | `''` (`'undefined'` → `isValid`) | The model's field what you want to handle (`HH:mm`). |
| `format` | `12 \| 24` | no | `24` | Display format of the time panel (AM / PM in 12 hour format). The model stays 24 hour `HH:mm`. |
| `step` | `number` | no | `15` | Minutes of one ↑ / ↓ step in the minute field of the panel. |
| `quickPicks` | `Array<string>` | no | `['08:00', '09:00', '12:00', '15:00', '18:00']` | Quick pick chips of the panel (`HH:mm`; invalid entries are skipped, `[]` = no chips). |
| `min` | `string \| null` | no | `null` | Earliest allowed time (`HH:mm`, inclusive). |
| `max` | `string \| null` | no | `null` | Latest allowed time (`HH:mm`, inclusive). |
| `pickerLabel` | `string` | no | `Idő választása` | Title of the panel; the panel is named "`pickerLabel`: &lt;field label&gt;". |
| `applyLabel` | `string` | no | `Alkalmaz` | Apply button of the panel. |
| `cancelLabel` | `string` | no | `Mégse` | Cancel button of the panel. |
| `openLabel` | `string` | no | `Időválasztó megnyitása` | Accessible name of the clock icon button. |
| `showIcon` | `boolean` | no | `true` | Clock icon button is visible or not. |
| `buttonClass` | `string` | no | `dd-control-button` | Class of the clock icon button (the suffix inside the control). |
| `append` | `string` | no | `''` | Suffix text inside the control. |
| `prepend` | `string` | no | `''` | Prefix text inside the control. |
| `labelText` | `string` | no | `''` | Text in `label` (overrides the model's label). |
| `disabled` | `boolean` | no | `false` | Input is disabled or not; the panel does not open. |
| `isViewOnly` | `boolean` | no | `false` | If `true` the component shows only a `div` element instead of `input`. |
| `type` | `string` | no | `text` | Input field `type` property. |
| `showLabel` | `boolean` | no | `true` | Label is visible or not. |
| `autoFocus` | `boolean` | no | `false` | Set autofocus on the element. |
| `helpText` / `errorText` / `errorSuggestion` | `string` | no | `''` | Help text, error message override and suggestion of the form field skeleton. |
| `size` | `'md' \| 'sm'` | no | `md` | Control height (32 / 28 px). |
| `layout` | `'stacked' \| 'inline'` | no | `stacked` | Label above, or a label column (label, help, error; `.dd-field-label-col`) on the left and the control on the right. |
| `inputClass` | `string` | no | `form-control` | Class of `input` element. |
| `labelClass` | `string` | no | `form-label` | Class of `label` element. |
| `inputBlockClass` | `string` | no | `dd-field-control` | Class of the control block. |
| `wrapperClass` | `string` | no | `dd-field` | Class of the wrapper `div` element. |
| `viewOnlyClass` | `string` | no | `form-control border-0 bg-body-tertiary` | Class of the `div` shown when `isViewOnly` is `true`. |
| `inputBlockExtraClass` | `string` | no | `''` | **Deprecated**, does nothing. |
| `counterPlacement` | `'label' \| 'control'` | no | `label` | Accepted for the API of all fields, does nothing (no counter). |


### Output

| Parameter name | Type | Description |
|----------------|------|-------------|
| `changed` | `EventEmitter<unknown>` | Fires with the model when a time is picked, applied or typed and the field is valid. |


### Methods

| Method | Description |
|--------|-------------|
| `open()`, `close()`, `toggle()` | Opens / closes the panel. |
| `setTime(time: Date \| string \| null)` | Writes a time to the model as `HH:mm` (a `Date` by its local time, `''` / `null` empties the field), validates it and emits `changed`. An invalid or out of range time is not written, the field gets into `validationErrors`. |
| `validateField()` | Validates the field and emits `changed` when it is valid. |


### Notes

The component prevents the browser's autosuggestion / autofill feature.

The `changed` output fires only when the value is valid. If you only need the model field updated, you don't need to
catch it: the component receives a reference to your model and writes the field.


## Time panel component

`dd-time-panel` (`DdataTimePanelComponent`) is the content of the overlay; it can be used alone too (e.g. in your own
popover). Inputs: `value: string | null` (`HH:mm`), `step` (`15`), `format: 12 | 24` (`24`), `min`, `max` (`HH:mm`),
`quickPicks: Array<string> | null` (`['08:00', '09:00', '12:00', '15:00', '18:00']`), `autoFocus` (`false`, focuses the
hour field), `title` (`Idő választása`), `quickPicksLabel` (`Gyorsválasztás`), `hourLabel` (`Óra`), `minuteLabel`
(`Perc`), `periodLabel` (`Napszak`), `rangeLabel` (`Választható`), `applyLabel` (`Alkalmaz`), `cancelLabel` (`Mégse`).
Outputs: `valueChange: string` (a picked chip or the applied time, always 24 hour `HH:mm`) and `cancelled` ("Mégse" or
<kbd>Escape</kbd>; the Escape event is stopped).

```html
<dd-time-panel [value]="time" [format]="12" (valueChange)="time = $event" (cancelled)="closePopover()"></dd-time-panel>
```


## See also

- [Date component](date-component.md) (`withTime` mode for a date and a time)
- Validator Service
