# Checkbox Component

A native `input[type=checkbox]` for a boolean field of the model: a check box, or a switch
(`role="switch"`) with `appearance="switch"`. Space and a click on the label toggle the value.


## Usage

```html
<dd-input-checkbox [model]="my_custom_model" field="is_inactive"></dd-input-checkbox>

<dd-input-checkbox [model]="my_custom_model" field="is_inactive" appearance="switch" layout="inline" [stateText]="true"></dd-input-checkbox>
```


## API


### Input

| Parameter name | Type | Required | Default value | Description |
|----------------|------|----------|---------------|-------------|
| `model` | `BaseModelInterface<any> & FieldsInterface<any>` | yes | `new BaseModel()` | The model what you want to handle. |
| `field` | `string` | yes | `isValid` | The model's field what you want to handle. |
| `disabled` | `boolean` | no | `false` | If `true` the input will be disabled. |
| `showLabel` | `boolean` | no | `true` | If `true` the label will be visible. If `false` only the box is rendered and the label is its `aria-label`. |
| `showLabelAfter` | `boolean` | no | `true` | If `true` the label will shown after the box. If `false` the label stands above the box. It has any effect only `showLabel` is `true`. |
| `appearance` | `'check' \| 'switch'` | no | `check` | A check box, or a switch with `role="switch"` in a `.form-switch` wrapper. |
| `indeterminate` | `boolean` | no | `false` | The mixed state (DOM property, `aria-checked="mixed"`). The browser clears it on a click. |
| `layout` | `'stacked' \| 'inline'` | no | `stacked` | `inline`: a settings row, the label (and the help text) on the left, the box or switch at the right end. |
| `stateText` | `boolean` | no | `false` | If `true` the state is shown as text before the box. |
| `stateTextOn` | `string` | no | `Igen` | The state text of the checked state. |
| `stateTextOff` | `string` | no | `Nem` | The state text of the unchecked state. |
| `helpText` | `string` | no | `''` | Help text below the label; without it the `fields.<field>.help` of the model. |
| `errorText` | `string` | no | `''` | Error message while the field has a validation error; without it the `getFieldErrorMessage` of the model. |
| `errorSuggestion` | `string` | no | `''` | A second sentence of the error message. |
| `inputClass` | `string` | no | `''` | Extra CSS classes for the `input` element (`form-check-input` always stays). |
| `labelClass` | `string` | no | `form-check-label` | CSS classes for the `label` element. Above the box the default is `form-label`. |
| `wrapperClass` | `string` | no | `form-check` | CSS classes for the wrapper `div` element of the box. |
| `iconOn` | `IconDefinition` | no | `faCheckSquare` | Deprecated, does nothing. |
| `iconOff` | `IconDefinition` | no | `faSquare` | Deprecated, does nothing. |


### Output

| Parameter name | Type | Description |
|----------------|------|-------------|
| `changed` | `boolean` | Fire when `field` is changed inside the component. |
