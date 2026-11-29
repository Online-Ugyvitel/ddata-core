# Textarea Component

A textarea UI form element with TinyMCE integration.


## Usage

```html
<dd-textarea [model]="my_custom_model" field="is_inactive"></dd-textarea>
```


## API

| Parameter name | Type | Required | Default value | Description |
|----------------|------|----------|---------------|-------------|
| `model` | `BaseModelInterface<any> & FieldsInterface<any>` | yes | `new BaseModel()` | The model what you want to handle. |
| `field` | `string` | yes | `isValid` | The model's field what you want to handle. |
| `append` | `string` | no | `''` | Text in input's append `div` |
| `prepend` | `string` | no | `''` | Text in input's prepend `div` |
| `labelText` | `string` | no | `''` | Text in `label` |
| `disabled` | `boolean` | no | `false` | Input is diabled or not. |
| `type` | `string` | no | `text` | Input field `type` property. |
| `inputClass` | `string` | no | `form-control` | Class of `input` element. |
| `labelClass` | `string` | no | `form-label` | Class of `label` element. |
| `inputBlockClass` | `string` | no | `dd-field-control` | Class of input block<sup>[1]</sup> element, it holds the `.dd-control` box. |
| `inputBlockExtraClass` | `string` | no | `''` | **Deprecated**, does nothing: the input block has no extra class any more. |
| `showLabel` | `boolean` | no | `true` | Label is visible or not. |
| `autoFocus` | `boolean` | no | `false` | Set autofocus on the element. |
| `isViewOnly` | `boolean` | no | `false` | If `true` the component show only a `div` element instead of `input`. |
| `viewOnlyClass` | `string` | no | `form-control border-0 bg-body-tertiary` | The `div` element's class what shown if `isViewOnly` is `true`. |
| `wrapperClass` | `string` | no | `dd-field` | Class of the wrapper `div` element (flex column: label row, control, help, error). |
| `rows` | `number` | no | `5` | Textarea's `rows` parameter. |
| `enableCharacterCounter` | `boolean` | no | `false` | Shows the character counter (`N / M`); over the limit it turns to the destructive colour and 600 weight. |
| `maxLength` | `number` | no | `255` | The limit of the character counter. |
| `enableWordCounter` | `boolean` | no | `false` | Shows the word counter. |
| `maxWords` | `number` | no | `7` | The limit of the word counter. |
| `wordCounterWarningMessage` | `string` | no | `''` | Shown in an `alert alert-warning` box when the word limit is exceeded. |
| `helpText` | `string` | no | `''` | Help text under the control (`.form-text`), referenced by `aria-describedby`; without it the field's `help` of the model is shown. |
| `errorText` | `string` | no | `''` | Error message of an invalid field (`.invalid-feedback` with an icon); overrides the model's `getFieldErrorMessage(field)`. Without either only the border shows the error. |
| `errorSuggestion` | `string` | no | `''` | Second sentence of the error message, after a space in the same element. |
| `counterPlacement` | `'label' \| 'control'` | no | `'label'` | `label`: the character / word counter (`N / M`) stays below the field on the right; `control`: inside the control box. |
| `size` | `'md' \| 'sm'` | no | `'md'` | Height of the control box: 32 px (`md`) or 28 px (`sm`, `.dd-control-sm`). |
| `layout` | `'stacked' \| 'inline'` | no | `'stacked'` | `stacked`: the label above the control; `inline` (`.dd-field-inline`): the label column (label, help, error) on the left and the control on the right, in one row, e.g. for settings rows. |


### Form field skeleton

```html
<div class="dd-field">
  <div class="dd-field-label-row">
    <label class="form-label" for="...">Label<span class="dd-required" aria-hidden="true"> *</span></label>
  </div>
  <div class="dd-field-control">
    <div class="dd-control"><!-- prepend, textarea.dd-control-input, append --></div>
  </div>
  <div class="dd-field-counter-below"><!-- counter (counterPlacement="label") --></div>
  <div class="form-text" id="..._help">Help</div>
  <div class="invalid-feedback d-flex" id="..._error" aria-live="polite"><fa-icon aria-hidden="true"></fa-icon><span>Error</span></div>
</div>
```

The label has no trailing colon; a required field gets an `aria-hidden` asterisk and `aria-required="true"` on the
control. An invalid field gets `.is-invalid` on the `.dd-control` and `aria-invalid="true"`; `aria-describedby` lists
only the help, error and counter ids that are shown. With `layout="inline"` the label row, the help and the error are
wrapped in a `.dd-field-label-col` on the left. The styles use the `--dcms-*` design tokens with Bootstrap 5.3
fallbacks.

### Output

| Parameter name | Type | Description |
|----------------|------|-------------|
| `changed` | `boolean` | Fire when `field` is changed inside the component. |


### Notes

The component prevent the browser's autosuggestion / autofill feature.

The `changed` output fires only when the input value is valid.

If you don't want to do anything - just update your model's field value - you don't need to catch the `changed` event. The
component receive only a refrence to your data model, and when user changes the input it's cause the model field updates via
˙ngModel` two-way binding.


## See also

- Validator Service
