/* eslint-disable max-lines -- the form field skeleton of the dd-* inputs and the APG combobox
   keyboard model; the panel, the request pipeline and the helpers are already separate files */
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
  ViewContainerRef
} from '@angular/core';
import {
  faChevronDown,
  faSpinner,
  faTriangleExclamation,
  faXmark
} from '@fortawesome/free-solid-svg-icons';
import {
  BaseModel,
  BaseModelInterface,
  DdataCoreModule,
  FieldsInterface
} from '@netdjw/ddata-core';
import { isObservable, Observable, Subscription } from 'rxjs';
import { InputHelperServiceInterface } from '../../services/input/helper/input-helper-service.interface';
import { InputHelperService } from '../../services/input/helper/input-helper.service';
import { PickerOverlayRef } from '../../services/picker-overlay/picker-overlay-ref';
import { PickerOverlayService } from '../../services/picker-overlay/picker-overlay.service';
import {
  AutocompleteCreateAction,
  AutocompleteItem,
  AutocompleteItemContext
} from './autocomplete-item.interface';
import {
  autocompleteOptionId,
  autocompleteStatusMessage,
  isEmptyValue,
  isSameValue,
  itemText,
  visibleAutocompleteItems
} from './autocomplete-item.util';
import {
  AutocompleteSearch,
  AutocompleteStateInterface,
  autocompleteIdleState
} from './autocomplete-search';

/**
 * Server-side search field (APG "Combobox with list autocomplete"): the typed text is searched by
 * the caller's `search` function, the picked item's `valueField` (ID) is written to `model[field]`.
 * The input is the only tab stop and keeps the DOM focus; the options of the CDK overlay listbox
 * are followed by `aria-activedescendant`.
 */
@Component({
  selector: 'dd-autocomplete',
  templateUrl: './autocomplete.component.html',
  styleUrls: ['./autocomplete.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DdataAutocompleteComponent implements OnInit, AfterViewInit, OnDestroy {
  /** Required: the items of a query; the component does no HTTP request of its own. */
  @Input() search: (query: string) => Observable<Array<AutocompleteItem>>;
  /** The items shown on an empty field ("Legutóbbiak"). */
  @Input() recent: (() => Observable<Array<AutocompleteItem>>) | null = null;
  /** Gets the item of an ID in the model that has no displayed text yet. */
  @Input() resolve: ((id: unknown) => Observable<AutocompleteItem | null>) | null = null;
  @Input() createNew: AutocompleteCreateAction | null = null;
  @Input() text = 'name';
  @Input() valueField = 'id';
  @Input() descriptionField: string | null = null;
  /** An item with a truthy `item[disabledField]` is shown, but can't be selected. */
  @Input() disabledField = 'disabled';
  /** The reason of a disabled item, shown in its secondary line. */
  @Input() disabledReasonField = 'disabledReason';
  @Input() itemTemplate: TemplateRef<AutocompleteItemContext> | null = null;
  @Input() placeholder = '';
  @Input() disabled = false;
  @Input() isViewOnly = false;
  @Input() size: 'md' | 'sm' = 'md';
  @Input() layout: 'stacked' | 'inline' = 'stacked';
  @Input() minLength = 0;
  @Input() debounce = 300;
  @Input() maxResults = 8;
  @Input() emptyText = 'Nincs találat';
  @Input() loadingText = 'Betöltés…';
  @Input() searchErrorText = 'A keresés nem sikerült';
  @Input() recentHeading = 'Legutóbbiak';
  @Input() retryLabel = 'Újra';
  @Input() clearLabel = 'Kijelölés törlése';
  @Input() narrowSearchText = 'Szűkítsd a keresést';
  /** The listbox is named "<listLabel>: <field label>". */
  @Input() listLabel = 'Találatok';
  @Input() showLabel = true;
  @Input() wrapperClass = 'dd-field';
  @Input() labelClass = 'form-label';
  @Input() inputBlockClass = 'dd-field-control';
  /**
   * @deprecated the input block has no extra class any more, it does nothing
   */
  @Input() inputBlockExtraClass = '';
  @Input() inputClass = 'form-control';
  @Input() viewOnlyClass = 'form-control border-0 bg-body-tertiary';
  @Input() autoFocus = false;
  @Input() helpText = '';
  @Input() errorText = '';
  @Input() errorSuggestion = '';

  /** The selected item, `null` when the selection is cleared. */
  @Output() readonly selected: EventEmitter<AutocompleteItem | null> = new EventEmitter();
  /** The model, when the field is valid after a selection or a clear. */
  @Output() readonly changed: EventEmitter<BaseModelInterface<unknown>> = new EventEmitter();
  /** The item created by `createNew.run()` (it is selected too). */
  @Output() readonly created: EventEmitter<AutocompleteItem> = new EventEmitter();
  /** The text of the field, at every change. */
  @Output() readonly queryChange: EventEmitter<string> = new EventEmitter();

  @ViewChild('inputBox') inputBox: ElementRef<HTMLInputElement>;
  @ViewChild('control') control: ElementRef<HTMLElement>;
  @ViewChild('panelTemplate') panelTemplate: TemplateRef<unknown>;

  private pickerRef: PickerOverlayRef | null = null;
  private hasFocus = false;
  /** `open()` was called: the panel opens when the requested items arrive, even without focus. */
  private shouldOpen = false;
  private isInitialized = false;
  private pendingEdge: 'first' | 'last' | null = null;
  private retryCreate = false;
  private readonly subscriptions = new Subscription();
  private resolveSubscription: Subscription | null = null;
  private createSubscription: Subscription | null = null;
  private readonly pickerOverlay = inject(PickerOverlayService);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly searcher = new AutocompleteSearch(
    () => ({
      search: this.search,
      recent: this.recent,
      debounce: this.debounce,
      minLength: this.minLength
    }),
    (state) => this.applyState(state)
  );

  helperService: InputHelperServiceInterface =
    DdataCoreModule.InjectorInstance.get<InputHelperServiceInterface>(InputHelperService);

  // tslint:disable: variable-name
  _field = '';
  _title = '';
  _label = '';
  _placeholder = '';
  _prepend = '';
  _append = '';
  _help = '';
  _isRequired = false;
  _model: BaseModelInterface<unknown> & FieldsInterface<unknown> = new BaseModel();

  random: string = this.helperService.randChars();
  readonly icon = {
    chevron: faChevronDown,
    clear: faXmark,
    spinner: faSpinner,
    warning: faTriangleExclamation
  };

  /** The text of the field. */
  query = '';
  selectedItem: AutocompleteItem | null = null;
  state: AutocompleteStateInterface = autocompleteIdleState;
  /** The index of the keyboard-active option, `-1`: the input itself. */
  activeIndex = -1;

  @Input() set model(value: (BaseModelInterface<unknown> & FieldsInterface<unknown>) | null) {
    // prevent undefined
    if (!value) {
      console.error('The input-box component get undefined model');

      return;
    }

    this._model = value;
    this.syncFromModel();

    if (!this._model.fields) {
      console.error(`Your ${this._model.model_name}'s 'fields' field is`, this._model.fields);

      return;
    }

    if (!this._model.fields[this._field]) {
      console.error(
        `The ${this._model.model_name}'s ${this._field} field is `,
        this._model.fields[this._field]
      );

      return;
    }

    this._title = this.helperService.getTitle(this._model, this._field);
    this._placeholder = this.helperService.getPlaceholder(this._model, this._field);
    this._prepend = this.helperService.getPrepend(this._model, this._field);
    this._append = this.helperService.getAppend(this._model, this._field);
    this._label = this.helperService.getLabel(this._model, this._field);
    this._help = this._model.fields[this._field].help ?? '';

    if (this._model.validationRules?.[this._field]) {
      this._isRequired = this.helperService.isRequired(this._model, this._field);
    }
  }

  get model(): BaseModelInterface<unknown> & FieldsInterface<unknown> {
    return this._model;
  }

  @Input() set field(value: string) {
    this._field = value === 'undefined' ? 'isValid' : value;
    this.syncFromModel();
  }

  @Input() set append(value: string) {
    this._append = value === 'undefined' ? '' : value;
  }

  @Input() set prepend(value: string) {
    this._prepend = value === 'undefined' ? '' : value;
  }

  @Input() set labelText(value: string) {
    this._label = value === 'undefined' ? '' : value;
  }

  get inputId(): string {
    return `${this._field}_${this.random}`;
  }

  get helpId(): string {
    return `${this.inputId}_help`;
  }

  get errorId(): string {
    return `${this.inputId}_error`;
  }

  get panelId(): string {
    return `${this.inputId}_panel`;
  }

  get listboxId(): string {
    return `${this.inputId}_listbox`;
  }

  get isOpen(): boolean {
    return !!this.pickerRef;
  }

  get isLoading(): boolean {
    return this.state.status === 'loading';
  }

  get visibleItems(): Array<AutocompleteItem> {
    return visibleAutocompleteItems(this.state, this.maxResults);
  }

  get showCreate(): boolean {
    return !!this.createNew && this.query.trim() !== '' && !this.isLoading;
  }

  get createLabel(): string {
    return this.createNew?.label ?? '';
  }

  get displayPlaceholder(): string {
    return this.placeholder || this._placeholder;
  }

  get listboxLabel(): string {
    return this._label ? `${this.listLabel}: ${this._label}` : this.listLabel;
  }

  get activeDescendant(): string | null {
    return this.isOpen && this.activeIndex >= 0 ? this.optionId(this.activeIndex) : null;
  }

  /** The text of the `role="status"` live region. */
  get statusMessage(): string {
    return this.isOpen ? autocompleteStatusMessage(this.state, this.maxResults, this) : '';
  }

  get isInvalid(): boolean {
    return !!this._model.validationErrors?.includes(this._field);
  }

  get helpMessage(): string {
    return this.helpText || this._help;
  }

  get errorMessage(): string {
    return this.helperService.getErrorText(
      this._model,
      this._field,
      this.errorText,
      this.errorSuggestion
    );
  }

  get showError(): boolean {
    return this.errorMessage !== '';
  }

  get describedBy(): string | null {
    return this.helperService.buildDescribedBy(
      this.helpMessage !== '' ? this.helpId : null,
      this.showError ? this.errorId : null,
      null
    );
  }

  private get modelValue(): unknown {
    return this._model[this._field];
  }

  ngOnInit(): void {
    this.isInitialized = true;
    this.syncFromModel();
  }

  ngAfterViewInit(): void {
    if (this.autoFocus) {
      this.inputBox?.nativeElement.focus();
    }
  }

  ngOnDestroy(): void {
    this.detach(false);
    this.subscriptions.unsubscribe();
    this.resolveSubscription?.unsubscribe();
    this.createSubscription?.unsubscribe();
  }

  optionId(index: number): string {
    return autocompleteOptionId(this.inputId, index);
  }

  labelOf(item: AutocompleteItem | null): string {
    return itemText(item, this.text);
  }

  isItemDisabled(item: AutocompleteItem): boolean {
    return !!item[this.disabledField];
  }

  /** Opens the panel (click, Alt+↓): the loaded items, or the items of the field's text. */
  open(): void {
    this.openPanel(null);
  }

  /** Closes the panel without a selection and cancels the pending request. */
  close(): void {
    this.detach(true);
  }

  onFocus(): void {
    this.hasFocus = true;

    if (this.query.trim() === '' && this.recent && !this.isOpen) {
      this.openPanel(null);
    }
  }

  onClick(): void {
    if (!this.isOpen) {
      this.openPanel(null);
    }
  }

  /** Tab, an outside click: closes without a selection; a changed text gets the selected one. */
  onBlur(): void {
    this.hasFocus = false;
    // the focus is leaving: it must not be given back to the input
    this.detach(false);

    if (this.selectedItem && this.query !== this.labelOf(this.selectedItem)) {
      this.query = this.labelOf(this.selectedItem);
    }

    if (this._model.validationRules?.[this._field]) {
      this.helperService.validateField(this._model, this._field);
    }
  }

  onInput(event: Event): void {
    this.query = (event.target as HTMLInputElement).value;
    this.activeIndex = -1;
    this.queryChange.emit(this.query);

    if (this.query === '' && this.selectedItem) {
      this.writeSelection(null);
    }

    this.searcher.type(this.query);
  }

  onKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();

        if (event.altKey) {
          this.open();
        } else {
          this.moveActive(1);
        }

        break;
      case 'ArrowUp':
        event.preventDefault();
        this.moveActive(-1);
        break;
      case 'Enter':
        this.onEnter(event);
        break;
      case 'Escape':
        this.onEscape(event);
        break;
      case 'Tab':
        // closes and moves on, without selecting the active option
        this.close();
        break;
      default:
        break;
    }
  }

  /** The chevron: toggles the panel, the focus stays in the input. */
  onToggleMousedown(event: MouseEvent): void {
    event.preventDefault();

    if (this.disabled || this.isViewOnly) {
      return;
    }
    const wasOpen = this.isOpen;

    this.inputBox.nativeElement.focus();

    if (wasOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  /** No mousedown in the panel takes the focus from the input (the blur would close it). */
  onPanelMousedown(event: MouseEvent): void {
    event.preventDefault();
  }

  setActive(index: number): void {
    this.activeIndex = index;

    if (index >= 0) {
      this.pickerRef?.overlayElement
        .querySelector(`#${this.optionId(index)}`)
        ?.scrollIntoView?.({ block: 'nearest' });
    }
  }

  selectItem(item: AutocompleteItem): void {
    if (this.isItemDisabled(item)) {
      return;
    }

    this.close();
    this.writeSelection(item);
  }

  /** "Kijelölés törlése" and the second Escape: empties the text and the selection. */
  clear(): void {
    this.close();

    if (this.query !== '') {
      this.query = '';
      this.queryChange.emit('');
    }

    if (this.selectedItem || !isEmptyValue(this.modelValue)) {
      this.writeSelection(null);
    }

    this.inputBox?.nativeElement.focus();
  }

  /** "Újra": repeats the failed request. */
  retry(): void {
    if (this.retryCreate) {
      this.runCreate();
    } else {
      this.searcher.load(this.state.query);
    }
  }

  /** "+ Új: „<keresés>”" or Enter without an active option. */
  runCreate(): void {
    const query = this.query.trim();

    if (!this.createNew || query === '') {
      return;
    }
    const result = this.createNew.run(query);

    this.retryCreate = false;

    if (!isObservable(result)) {
      this.close();

      return;
    }

    this.createSubscription?.unsubscribe();
    this.createSubscription = result.subscribe({
      next: (item) => {
        this.close();
        this.writeSelection(item);
        this.created.emit(item);
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.applyState({ status: 'error', query, isRecent: false, items: [] });
        this.retryCreate = true;
      }
    });
  }

  private detach(restoreFocus: boolean): void {
    this.searcher.reset();
    this.pendingEdge = null;
    this.shouldOpen = false;
    this.pickerRef?.close(restoreFocus);
  }

  private openPanel(edge: 'first' | 'last' | null): void {
    if (this.disabled || this.isViewOnly) {
      return;
    }

    this.pendingEdge = edge;
    this.shouldOpen = true;

    if (this.hasPanelContent()) {
      this.attachPanel();
      this.applyEdge();

      return;
    }

    this.searcher.load(this.query);
  }

  private moveActive(delta: 1 | -1): void {
    if (!this.isOpen) {
      this.openPanel(delta > 0 ? 'first' : 'last');

      return;
    }
    const count = this.visibleItems.length;

    if (count === 0) {
      return;
    }
    let next = this.activeIndex + delta;

    if (next >= count) {
      next = 0;
    } else if (next < -1) {
      next = count - 1;
    }

    // ↑ on the first option goes back to the input (-1)
    this.setActive(next);
  }

  private onEnter(event: KeyboardEvent): void {
    if (!this.isOpen) {
      return;
    }
    const item = this.visibleItems[this.activeIndex];

    if (item) {
      event.preventDefault();
      this.selectItem(item);
    } else if (this.showCreate) {
      event.preventDefault();
      this.runCreate();
    }
  }

  private onEscape(event: KeyboardEvent): void {
    if (!this.isOpen && this.query === '' && !this.selectedItem) {
      return;
    }

    // only the panel or the field reacts, not a dialog around the field
    event.preventDefault();
    event.stopPropagation();

    if (this.isOpen) {
      this.close();
    } else {
      this.clear();
    }
  }

  private applyState(state: AutocompleteStateInterface): void {
    this.state = state;
    this.activeIndex = -1;
    this.retryCreate = false;

    if (!this.hasPanelContent()) {
      this.pendingEdge = null;
      this.shouldOpen = false;
      this.pickerRef?.close();
    } else if (this.hasFocus || this.shouldOpen) {
      this.attachPanel();
      this.applyEdge();
    }

    this.changeDetector.markForCheck();
  }

  private hasPanelContent(): boolean {
    const { status, items, isRecent } = this.state;

    return (
      status === 'loading' ||
      status === 'error' ||
      (status === 'ready' && (items.length > 0 || !isRecent))
    );
  }

  private applyEdge(): void {
    const count = this.visibleItems.length;

    if (this.pendingEdge === null || this.isLoading) {
      return;
    }

    if (count > 0) {
      this.setActive(this.pendingEdge === 'first' ? 0 : count - 1);
    }

    this.pendingEdge = null;
  }

  private attachPanel(): void {
    if (this.pickerRef || !this.control) {
      return;
    }

    this.pickerRef = this.pickerOverlay.open({
      origin: this.control,
      template: this.panelTemplate,
      viewContainerRef: this.viewContainerRef,
      // the listbox inside the panel has the role and the name, next to the status rows
      ariaLabel: this.listboxLabel,
      role: 'none',
      panelClass: 'dd-autocomplete-pane',
      id: this.panelId,
      returnFocusTo: this.inputBox.nativeElement,
      // as wide as the field, but at least 21.25rem (340px)
      width: this.control.nativeElement.offsetWidth || undefined,
      minWidth: '21.25rem'
    });
    this.subscriptions.add(
      this.pickerRef.closed.subscribe(() => {
        this.pickerRef = null;
        this.shouldOpen = false;
        this.activeIndex = -1;
        this.changeDetector.markForCheck();
      })
    );
  }

  private writeSelection(item: AutocompleteItem | null): void {
    const value = item?.[this.valueField];

    this.selectedItem = item;
    this._model[this._field] = isEmptyValue(value) ? null : value;
    this.query = this.labelOf(item);
    this.selected.emit(item);

    if (!this._model.validationRules?.[this._field]) {
      this.changed.emit(this._model);
    } else if (this.helperService.validateField(this._model, this._field)) {
      this.changed.emit(this._model);
    }
  }

  /** The model's value changed from outside: the text of the selected item, or `resolve(id)`. */
  private syncFromModel(): void {
    if (!this.isInitialized) {
      return;
    }
    const value = this.modelValue;

    if (this.selectedItem && isSameValue(this.selectedItem[this.valueField], value)) {
      return;
    }

    this.resolveSubscription?.unsubscribe();
    this.selectedItem = null;
    this.query = '';

    if (isEmptyValue(value) || !this.resolve) {
      return;
    }

    this.resolveSubscription = this.resolve(value).subscribe({
      next: (item) => {
        if (item && this.modelValue === value) {
          this.selectedItem = item;
          this.query = this.labelOf(item);
          this.changeDetector.markForCheck();
        }
      },
      error: (error: unknown) => console.error('dd-autocomplete: resolve failed', error)
    });
  }
}
