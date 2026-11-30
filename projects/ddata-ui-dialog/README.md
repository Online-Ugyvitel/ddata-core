# DData UI Dialog

This module has two components for handle dialogs easier in `ddata` world.

## Modal dialog with component

If you want to show a component in dialog and then handle events in dialog, you should use this component.

### Usage

HTML
```html
<button (click)="showDialog = true">Show dialog</button>

<dd-modal-dialog
  title="My awesome dialog title"
  [model]="model"
  [dialogContent]="dialogContent"
  [(showDialog)]="showDialog"
  [overlayClickCloseDialog]="false"
  closeButtonText="Bezárás"
  (success)="save()"
  (fail)="cancel()"
  ></dd-modal-dialog>
```

Buttons of the parent can go into the footer of the dialog: project an element with the
`ddModalFooter` attribute (put the primary action last, it lands on the right). The footer is not
rendered at all while nothing is projected, so content components that render their own buttons
keep working unchanged.

```html
<dd-modal-dialog title="Partner kiválasztása" size="lg" [dialogContent]="dialogContent" [(showDialog)]="showDialog">
  <div ddModalFooter>
    <button type="button" class="btn dd-btn-neutral" (click)="showDialog = false">Mégse</button>
    <button type="button" class="btn btn-primary" (click)="choose()">Kiválasztás</button>
  </div>
</dd-modal-dialog>
```

TypeScript
```typescript
@Component({
  selector: 'app-awesome-component',
  templateUrl: './awesome.component.html',
  styleUrls: ['./awesome.component.scss']
})
export class AwesomeComponent implements OnInit {
  model: BaseModelInterface = new BaseModel(); // your model definition
  showDialog = false;
  dialogContent: DialogContentInterface = {
    createEditComponent: ProductCreateEditComponent,
    createEditOptions: {
      // ...
    },
    listComponent: ProductListComponent,
    listOptions: {
      // ...
    },
  };

  ngOnInit(): void {
    // ...
  }

  save(): void {
    // ...
    this.showDialog = false;
  }

  cancel(): void {
    this.showDialog = false;
  }
}
```

### API

| Input                     | Type                                      | Default                                             | Description                                                                                |
|---------------------------|-------------------------------------------|-----------------------------------------------------|--------------------------------------------------------------------------------------------|
| `title`                   | `string`                                  | empty string                                        | Title of the dialog.                                                                       |
| `model`                   | `BaseModelWithoutTypeDefinitionInterface` | `new BaseModel()`                                   | Model of the dialog.                                                                     |
| `dialogContent`           | `DialogContentItem`                       | `new DialogContentItem(DdataUiNoDataComponent, {})` | Dialog type. Can be `message`, `delete`, `warning` or any other string.                    |
| `showDialog`              | `boolean`                                 | `false`                                             | Dialog is visible or not. Supports two-way binding: `[(showDialog)]`. Setting `false` on a dialog that is not open does nothing (no `fail` event). |
| `overlayClickCloseDialog` | `boolean`                                 | `true`                                              | The ovrelay div is clickable or not. If clickable it cause a `pressed` event with `false`. |
| `closeButtonText`         | `string`                                  | `Bezárás`                                           | Accessible name of the icon-only close button.                                             |
| `closeButtonClass`        | `string`                                  | `btn dd-btn-neutral close`                          | CSS classes of the close button. See [Colour mode](#colour-mode).                          |
| `size`                    | `DialogSize`                              | `md`                                                | Width of the dialog: `sm` 300px, `md` 32.5rem (520px), `lg` 47.5rem (760px), `xl` 1140px.  |
| `titleIcon`               | `IconDefinition \| null`                  | `null`                                              | Decorative icon before the title (hidden from assistive technology).                       |
| `subtitle`                | `string`                                  | empty string                                        | Optional second line under the title.                                                      |
| `initialFocus`            | `ModalDialogInitialFocus`                 | `first`                                             | Focus on open: `first` is the first focusable element of the content (e.g. the first input of a form), `footer` the first one of the `[ddModalFooter]` slot. Without such an element the close button gets the focus. |

| Output    | Type                    | Description                                                                                                                                      |
|-----------|-------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------|
| `success` | `EventEmitter<BaseModelWithoutTypeDefinitionInterface>`     | Emit when user clicks on the success button (OK, Yes, Agree, Allow, etc.) in your component.                                                                       |
| `fail` | `EventEmitter<string>` | Emits `'close'` when an open dialog is closed with the close button, the Escape key, a `select` of the content or by the parent setting `showDialog` to `false`. |
| `showDialogChange` | `EventEmitter<boolean>` | Emits `false` whenever an open dialog closes, so `[(showDialog)]` keeps the parent's value in sync and setting it to `true` again reopens the dialog. |



### DialogContentInterface

| Name                    | Required | Type              | Default | Description                                                                                                                   |
|-------------------------|----------|-------------------|---------|-------------------------------------------------------------------------------------------------------------------------------|
| `saveModel`             | no       | `Observable<any>` | `null`  | You can define a custom observable what is emit when user click on your component's save button.                              |
| `select`                | no       | `Observable<any`> | `null`  | You can define a custom observable what is emit when user select an element in your list.                                     |
| `isModal`               | no       | `boolean`         | `false` | Set `true` if this is a modal dialog.                                                                                         |
| `multipleSelectEnabled` | no       | `boolean`         | `false` | If this is a list component, you can control single select or multiple select lists behavioir.                                |
| `isSelectionList`       | no       | `boolean`         | `false` | If this is a list component, you can control this is a selectable list component.                                             |
| `selectedElements`      | no       | `any[]`           | `[]`    | Define previously selected models.                                                                                            |
| `models`                | no       | `any[]`           | `[]`    | Define preloaded models.                                                                                                      |
| `loadData`              | no       | `boolean`         | `false` | Control data loading when your component is showed in the dialog. Set `false` if you have preloaded models to list component. |
| `filter`                | no       | `any`             | `{}`    | Control your search/filter parameters on the listed models.                                                                   |
| `datasArrived`          | no       | `number`          | `0`     | Set a random number is datas arrived from the backend on the parent component.                                                |


## Confirm dialog

If you wan to open a simple confirm or message dialog to the user, you should to use this component.

### Usage

HTML
```html
<dd-confirm-dialog
  title="Are you sure?"
  content="Are you sure to delete this element?"
  type="delete"
  successButtonText="Delete"
  cancelButtonText="Cancel"
  closeButtonText="Close"
  [(showDialog)]="showDeleteDialog"
  [overlayClickCloseDialog]="false"
  (confirm)="deleteIsConfirmed()"
  (pressed)="buttonPressedOnDialog($event)"
  ></dd-confirm-dialog>
```

TypeScript
```typescript
@Component({
  selector: 'app-awesome-component',
  templateUrl: './awesome.component.html',
  styleUrls: ['./awesome.component.scss']
})
export class AwesomeComponent implements OnInit {
  showDeleteDialog = false;

  ngOnInit(): void {
    // ...
  }

  deleteIsConfirmed(): void {
    // delete button pressed...
  }

  buttonPressedOnDialog(isConfirmed: boolean): void {
    if (isConfirmed) {
      // delete button pressed...
    } else {
      // cancel or close button pressed...
    }
  }
}
```

### API

| Input                     | Type         | Default      | Description                                                                                |
|---------------------------|--------------|--------------|--------------------------------------------------------------------------------------------|
| `title`                   | `string`     | empty string | Title of the dialog.                                                                       |
| `content`                 | `string`     | empty string | Content of the dialog.                                                                     |
| `type`                    | `DialogType` | `message`    | Dialog type. Can be `message`, `delete`, `warning` or any other string.                    |
| `showDialog`              | `boolean`    | `false`      | Dialog is visible or not. Supports two-way binding: `[(showDialog)]`.                      |
| `overlayClickCloseDialog` | `boolean`    | `true`       | The ovrelay div is clickable or not. If clickable it cause a `pressed` event with `false`. |
| `successButtonText`       | `string`     | `OK`         | Text on the success button.                                                                |
| `cancelButtonText`        | `string`     | `Mégse`      | Text on the cancel button.                                                                 |
| `closeButtonText`         | `string`     | `Bezárás`    | Accessible name of the icon-only close button.                                             |
| `closeButtonClass`        | `string`     | `btn dd-btn-neutral close` | CSS classes of the close button. See [Colour mode](#colour-mode).            |
| `size`                    | `DialogSize` | `md`         | Width of the dialog: `sm`, `md`, `lg` or `xl` (see the modal dialog).                      |
| `titleIcon`               | `IconDefinition \| null` | `null` | Icon before the title. Without it the type decides: trash (`delete`, in `--dcms-destructive-color`), warning triangle (`warning`), info (`message`). |
| `subtitle`                | `string`     | empty string | Optional second line under the title.                                                      |
| `initialFocus`            | `ConfirmDialogInitialFocus` | `cancel` | Focus on open: `cancel` (the safe choice), `confirm` (the primary button) or `first` (the first focusable element, the close button). |
| `alternativeButtonText`   | `string`     | empty string | Text of an optional third button on the left of the footer. Clicking it closes the dialog and emits `alternative`. |

| Output    | Type                    | Description                                                                                                                                      |
|-----------|-------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------|
| `confirm` | `EventEmitter<any>`     | Emit when user clicks on the success button (OK, Yes, Agree, Allow, etc.)                                                                        |
| `pressed` | `EventEmitter<boolean>` | Emit when user clicks on any button. The emitted value is depends on user clicked on success button (value is `true`) or not (value is `false`). |
| `showDialogChange` | `EventEmitter<boolean>` | Emits `false` whenever the dialog closes itself (confirm, cancel, alternative, close button, Escape, overlay click). With a one-way `[showDialog]` binding the parent has to reset its own value (e.g. on `pressed`) before it can open the dialog again; `[(showDialog)]` does this automatically. |
| `alternative` | `EventEmitter<void>` | Emits once when the alternative button is clicked (it emits neither `pressed` nor `confirm`). |

The footer buttons are in this DOM order: [alternative (left)] [cancel] [primary (right)], so the
primary action is the last element. Name the primary action in `successButtonText` (e.g.
"Törlés"); for `delete` it takes the `--dcms-danger-fill` / `--dcms-on-danger` colours.

## Keyboard, focus and accessibility

Both dialogs:

- are rendered with `role="dialog"`, `aria-modal="true"` and `aria-labelledby` pointing at the title; the confirm dialog of type `delete` and `warning` is an `alertdialog` with `aria-describedby` pointing at its content,
- move the focus into the dialog when they open (see `initialFocus`: the cancel button of the confirm dialog, the first input of the modal dialog's content), keep `Tab` / `Shift+Tab` inside the dialog while open, and give the focus back to the previously focused element when they close,
- lock the scrolling of the page while at least one dialog is open,
- close on `Escape` (the confirm dialog like its cancel button, the modal dialog like its close button). Only the topmost open dialog reacts; closed dialogs ignore the key,
- close on a click outside the dialog box when `overlayClickCloseDialog` is `true`.

The dialog reads `initialFocus`, `type` and the content when it opens, so bind `[showDialog]` after
the other inputs when the dialog may be open on the first render.

## Design tokens and layering

The dialogs take their look from the `--dcms-*` design tokens of the application and fall back to
the Bootstrap 5.3 variables: `--dcms-scrim` (overlay, default `rgba(0, 0, 0, .5)`),
`--dcms-elevation` (shadow), `--dcms-destructive-color` (delete icon), `--dcms-danger-fill` /
`--dcms-on-danger` (delete button), `--dcms-primary-fill` / `--dcms-on-primary` (other primary
buttons), `--dcms-btn-neutral-hover-bg`, `--dcms-size-btn-sm` (28px close button),
`--dcms-size-icon-lg`, `--dcms-font-size-xxl` and the `--dcms-space-*` steps. The overlay fades in
briefly; with `prefers-reduced-motion: reduce` there is no animation.

The dialog is on `z-index: 9901` and its overlay on `9900`. Set `--dd-modal-z-index` and
`--dd-modal-overlay-z-index` to put them above or below a CDK overlay (popover, autocomplete).

## Colour mode

The dialogs follow the Bootstrap 5.3 colour mode (`data-bs-theme="light"` or `"dark"` on the
document root) without any TypeScript logic: the close button's default `dd-btn-neutral` class is
built from the Bootstrap colour variables, so switching the attribute restyles an open dialog
immediately. Its keyboard focus is shown by a 2px outline in `--bs-primary-text-emphasis`; set
`--dd-focus-ring-color` to use another colour. Pass your own classes in `closeButtonClass` to
replace the default look (the icon and the `aria-label` stay).
