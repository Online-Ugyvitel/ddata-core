# DData UI Input

DData UI Input module, components, models & services

## Install

`npm install @netdjw/ddata-ui-input --save`

## Why?

Almost every project needs to handle different types of input fields. For example basic text input, date
and time input, select fields, textareas. And of course if you use input, you need to validate them.

This package gives you a really easy way to create inputs with validation and some basic UI features.

If you are familiar with `@netdjw/ddata-core` package you have models, like this:

```typescript
export class Post extends BaseModel implements PostInterface {
  readonly api_endpoint = '/post';
  readonly model_name = 'Post';
  id: ID;
  title: string;
  lead: string;
  content: string;
  public_from_date: ISODate;
  public_from_time: Time;
  is_on_top: boolean;

  init(): PostInterface {
    // ...
  }

  prepareToSave(): any {
    return {
      // ...
    };
  }
}
```

Then you can use in your template this components:

```html
<dd-input [model]="model" field="title"></dd-input>

<dd-textarea [model]="model" field="lead"></dd-textarea>

<dd-textarea [model]="model" field="content"></dd-textarea>

<dd-date [model]="model" field="public_from_date"></dd-date>

<dd-time [model]="model" field="public_from_time"></dd-time>

<dd-checkbox [model]="model" field="is_on_top">
```

And in the `ts` file:

```typescript
export class MyAwesomeComponent extends BaseCreateEditComponent<PostInterface> implements OnInit {

  constructor() {
    super(Post);
  }
}
```

The `BaseCreateEditComponent` gives you a super preset for your component. The input components gives
you the simlicity, two-way binding, validateable fields and some basic UI features, like date picker
and time picker if you need.


## Documentation

- [Autocomplete Component](src/doc/autocomplete-component.md)
- [Autocomplete Box Component](src/doc/autocomplete-box-component.md)
- [Checkbox Component](src/doc/checbox-component)
- [Color Component](src/doc/color-component)
- [Date Component](src/doc/date-component)
- [Input Component](src/doc/input-component)
- [Multilanguage Name Component](src/doc/multilanguage-name-component.md)
- [Password Strength-o-meter Component](src/doc/password-strength-o-meter-component.md)
- [Search Component](src/doc/search-component)
- [Select Component](src/doc/select-component)
- [Textarea Component](src/doc/textarea-component)
- [Time Component](src/doc/time-component)

## Colour mode

Every component follows the Bootstrap 5.3 colour mode (`data-bs-theme="light"` or `"dark"` on the
document root). The colours come from the Bootstrap CSS variables, never from TypeScript, so a mode
switch restyles open lists, dialogs and the colour picker without re-rendering.

- View-only fields default to `form-control border-0 bg-body-tertiary` (`viewOnlyClass` of
  `dd-input`, `dd-textarea`, `dd-input-date` and `dd-input-time`).
- Buttons that used to be `btn-light` use the package's colour-mode-aware `dd-btn-neutral` style;
  the calendar icon button of `dd-input-date` / `dd-input-date-range` is configurable through
  `buttonClass` (default `dd-control-button`, a borderless icon suffix inside the control).
- The calendar panels open in a CDK overlay under `body`; the closest `[data-bs-theme]` of the
  field is copied to the overlay pane, so a local colour mode boundary is kept.
- The keyboard-selected option of the autocomplete lists is shown with at least 7:1 text contrast,
  bold text and an edge bar, not by colour alone.
- Focus outlines use `--bs-primary-text-emphasis` because `--bs-focus-ring-color` is translucent;
  set `--dd-focus-ring-color` to use another colour.
- The `ngx-color-picker` panel opened by `dd-input-color` is restyled by the component itself, no
  extra stylesheet is needed in the application.

Every class input can still be overridden to restore or change the look.

## Password strength-o-meter with the Pwned Passwords check

`dd-password-strength-o-meter` checks the password online in the
[Have I Been Pwned – Pwned Passwords](https://haveibeenpwned.com/API/v3#PwnedPasswords) database
by default. Only the first 5 characters of the locally calculated SHA-1 hash are sent, the password
never leaves the browser, and no backend, proxy or API key is needed. A pwned password is rated
0% / weak with a warning (`pwnedText`); when the check is unavailable, the local rating stays and
`pwnedUnavailableText` is shown. Turn it off with `[checkPwnedPasswords]="false"`:

```html
<dd-password-strength-o-meter [password]="password" />
<dd-password-strength-o-meter [password]="password" [checkPwnedPasswords]="false" />
```

See the [component documentation](src/doc/password-strength-o-meter-component.md) for the details.

## Custom rendering of selected items

In `mode="multiple"` the selected items are shown as tags by default. Pass an
`ng-template` as `selectedItemTemplate` to render them your way (images, color samples, ...).
The template context has the item (`let-item`) and a `remove` function:

```html
<dd-select mode="multiple" [model]="product" field="colors" [items]="colors"
  [dialogSettings]="colorDialogSettings" [selectedItemTemplate]="colorTpl"></dd-select>

<ng-template #colorTpl let-color let-remove="remove">
  <span class="me-2" [style.background]="color.hex" style="display:inline-block;width:24px;height:24px"
    (click)="remove()"></span>
</ng-template>
```

## `dd-select` single mode

`mode="single"` opens a dialog (list component) and lets the user pick exactly one record.
The picked record's `valueField` (default: `id`) is written to the bound `field`.
If the `field` ends with `_id`, the whole picked record is also stored on the model
under the same name without the `_id` suffix (`category_id` -> `category`), and the
selected record's `text` property (default: `name`) is shown in the input.

```typescript
export class Product extends BaseModel {
  category_id: ID = 0;
  category: Category | null = null; // filled automatically in single mode
}
```

```html
<dd-select
  mode="single"
  [model]="product"
  field="category_id"
  [items]="categories"
  text="name"
  valueField="id"
  [dialogSettings]="categoryDialogSettings"
  (selectModel)="onCategorySelected($event)"
></dd-select>
```

- `selected` emits the stored value (the id), `selectModel` emits the whole record.
- A `field` without the `_id` suffix works too: only the value is stored and the
  displayed text is looked up in `items`.
- Use `mode="simple"` for a plain `<select>`; the stored value keeps the type of `valueField`
  (a number stays a number).
