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
  Output,
  TemplateRef,
  ViewChild,
  ViewContainerRef
} from '@angular/core';
import { faClock, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import {
  FieldsInterface,
  DdataCoreModule,
  BaseModelInterface,
  BaseModel
} from '@netdjw/ddata-core';
import { InputHelperServiceInterface } from '../../services/input/helper/input-helper-service.interface';
import { InputHelperService } from '../../services/input/helper/input-helper.service';
import { PickerOverlayRef } from '../../services/picker-overlay/picker-overlay-ref';
import { PickerOverlayService } from '../../services/picker-overlay/picker-overlay.service';
import {
  formatTime,
  isOutsideTimeRange,
  normalizeTime,
  parseTime as parseTimeParts
} from '../time-panel/time-value';

@Component({
  selector: 'dd-input-time',
  templateUrl: './time-input.component.html',
  styleUrls: ['./time-input.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DdataInputTimeComponent implements AfterViewInit, OnDestroy {
  // All @Input and @Output properties first
  @Input() disabled = false;
  @Input() isViewOnly = false;
  @Input() type = 'text';
  @Input() inputClass = 'form-control';
  @Input() labelClass = 'form-label';
  @Input() inputBlockClass = 'dd-field-control';
  /**
   * @deprecated the input block has no extra class any more, it does nothing
   */
  @Input() inputBlockExtraClass = '';
  @Input() viewOnlyClass = 'form-control border-0 bg-body-tertiary';
  @Input() showLabel = true;
  @Input() autoFocus = false;
  @Input() wrapperClass = 'dd-field';
  @Input() helpText = '';
  @Input() errorText = '';
  @Input() errorSuggestion = '';
  /**
   * Accepted for the API of all fields; this field has no counter, so it does nothing.
   */
  @Input() counterPlacement: 'label' | 'control' = 'label';
  @Input() size: 'md' | 'sm' = 'md';
  @Input() layout: 'stacked' | 'inline' = 'stacked';
  /** The display format of the time panel (AM / PM); the model is always 24 hour `HH:mm`. */
  @Input() format: 12 | 24 = 24;
  /** Minutes between the steps of the ↑ / ↓ keys in the minute field of the panel. */
  @Input() step = 15;
  /** The quick pick chips of the panel, `HH:mm`. */
  @Input() quickPicks: Array<string> = ['08:00', '09:00', '12:00', '15:00', '18:00'];
  /** Earliest / latest allowed time, `HH:mm` (inclusive); an earlier / later one is not written. */
  @Input() min: string | null = null;
  @Input() max: string | null = null;
  @Input() showIcon = true;
  /** Class of the clock icon button (the suffix inside the control) that opens the panel. */
  @Input() buttonClass = 'dd-control-button';
  /** The accessible name of the clock icon button. */
  @Input() openLabel = 'Időválasztó megnyitása';
  /** The panel's accessible name is "<pickerLabel>: <field label>", and its title. */
  @Input() pickerLabel = 'Idő választása';
  @Input() applyLabel = 'Alkalmaz';
  @Input() cancelLabel = 'Mégse';

  @Output() readonly changed: EventEmitter<unknown> = new EventEmitter();

  @ViewChild('inputBox') inputBox: ElementRef<HTMLInputElement>;
  @ViewChild('control') control: ElementRef<HTMLElement>;
  @ViewChild('panelTemplate') panelTemplate: TemplateRef<unknown>;

  private pickerRef: PickerOverlayRef | null = null;
  private isTypedInvalid = false;
  private readonly pickerOverlay = inject(PickerOverlayService);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly changeDetector = inject(ChangeDetectorRef);

  // Private and internal fields after @Input/@Output
  helperService: InputHelperServiceInterface =
    DdataCoreModule.InjectorInstance.get<InputHelperServiceInterface>(InputHelperService);

  // tslint:disable: variable-name
  _field = '';
  _title = '';
  _label = '';
  _placeholder = '';
  _prepend = '';
  _append = '';
  _max = '';
  _help = '';
  _isRequired = false;
  _model: BaseModelInterface<unknown> & FieldsInterface<unknown> = new BaseModel();

  random: string = this.helperService.randChars();
  readonly icon = { clock: faClock, warning: faTriangleExclamation };
  timeValue: Date | null = null;
  isOpen = false;

  @Input() set model(value: (BaseModelInterface<unknown> & FieldsInterface<unknown>) | null) {
    // prevent undefined
    if (!value) {
      console.error('The input-box component get undefined model');

      return;
    }

    this._model = value;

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

    this.timeValue = this.parseTime(this._model[this._field]);
  }

  get model(): BaseModelInterface<unknown> & FieldsInterface<unknown> {
    return this._model;
  }

  @Input() set field(value: string) {
    let fieldValue = value;

    if (fieldValue === 'undefined') {
      fieldValue = 'isValid';
    }

    this._field = fieldValue;
    this.timeValue = this.parseTime(this._model[this._field]);
  }

  @Input() set append(value: string) {
    let appendValue = value;

    if (appendValue === 'undefined') {
      appendValue = '';
    }

    this._append = appendValue;
  }

  @Input() set prepend(value: string) {
    let prependValue = value;

    if (prependValue === 'undefined') {
      prependValue = '';
    }

    this._prepend = prependValue;
  }

  @Input() set labelText(value: string) {
    let labelValue = value;

    if (labelValue === 'undefined') {
      labelValue = '';
    }

    this._label = labelValue;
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

  /** The value of the input: the time of the model. */
  get displayValue(): string {
    const value = this._model[this._field];

    return typeof value === 'string' ? value : '';
  }

  /** The time of the model as `HH:mm` for the panel, `null` if it is not a valid time. */
  get panelValue(): string | null {
    return normalizeTime(this._model[this._field]);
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

  ngAfterViewInit(): void {
    if (this.autoFocus) {
      this.inputBox?.nativeElement.focus();
    }
  }

  ngOnDestroy(): void {
    this.close();
  }

  /** Opens the time panel (click, the clock icon button or Alt+ArrowDown). */
  open(): void {
    if (this.disabled || this.isViewOnly || this.isOpen || !this.control) {
      return;
    }

    this.pickerRef = this.pickerOverlay.open({
      origin: this.control,
      template: this.panelTemplate,
      viewContainerRef: this.viewContainerRef,
      ariaLabel: this._label ? `${this.pickerLabel}: ${this._label}` : this.pickerLabel,
      role: 'dialog',
      id: this.panelId,
      returnFocusTo: this.inputBox.nativeElement,
      // as wide as the field, but at least 14rem
      width: this.control.nativeElement.offsetWidth || undefined,
      minWidth: '14rem'
    });
    this.isOpen = true;
    this.pickerRef.closed.subscribe(() => {
      this.pickerRef = null;
      this.isOpen = false;
      this.changeDetector.markForCheck();
    });
  }

  close(): void {
    this.pickerRef?.close();
  }

  toggle(): void {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  onInputKeydown(event: KeyboardEvent): void {
    if (event.altKey && event.key === 'ArrowDown') {
      event.preventDefault();
      this.open();
    } else if (event.key === 'Escape' && this.isOpen) {
      // only the panel closes, not a dialog around the field
      event.preventDefault();
      event.stopPropagation();
      this.close();
    }
  }

  /** A typed time (keyup); keys that leave a valid text unchanged (arrows, Tab, ...) do nothing. */
  onTyped(event: Event): void {
    const text = (event.target as HTMLInputElement).value.trim();

    if (!this.isTypedInvalid && text === this.displayValue) {
      return;
    }

    this.setTime(text);
  }

  /** A chip or the applied time of the panel: written to the model, then the panel closes. */
  onPanelValue(value: string): void {
    this.setTime(value);
    this.close();
  }

  validateField(): void {
    const isValid = this.helperService.validateField(this._model, this._field);

    if (isValid) {
      this.changed.emit(this._model);
    }
  }

  /**
   * Writes a time to the model as `HH:mm` (a `Date` by its local time, `''` / `null` empties the
   * field), validates it and emits `changed` when it is valid. A text that is not a time (e.g.
   * `25:61`) or is outside of `min` / `max` is not written; the field gets into `validationErrors`.
   */
  setTime(time: Date | null | string | undefined): void {
    const text =
      time instanceof Date
        ? formatTime({ hours: time.getHours(), minutes: time.getMinutes() })
        : (time ?? '').trim();
    const parts = parseTimeParts(text);

    if (text !== '' && (!parts || isOutsideTimeRange(parts, this.min, this.max))) {
      this.markTypedInvalid();

      return;
    }
    const value = parts ? formatTime(parts) : '';

    this.clearTypedInvalid();
    this.timeValue = this.parseTime(value);
    this._model[this._field] = value;

    // a picked time replaces a typed text that was not written to the model
    if (this.inputBox?.nativeElement) {
      this.inputBox.nativeElement.value = value;
    }

    this.validateField();
  }

  private markTypedInvalid(): void {
    const errors = this._model.validationErrors ?? (this._model.validationErrors = []);

    if (!errors.includes(this._field)) {
      errors.push(this._field);
    }

    this.isTypedInvalid = true;
  }

  private clearTypedInvalid(): void {
    const errors = this._model.validationErrors;

    if (this.isTypedInvalid && errors?.includes(this._field)) {
      errors.splice(errors.indexOf(this._field), 1);
    }

    this.isTypedInvalid = false;
  }

  private parseTime(value: unknown): Date | null {
    // the model is 24 hour HH:mm (a single digit hour is accepted, like before)
    const parts =
      typeof value === 'string' && !/[ap]m$/i.test(value) ? parseTimeParts(value) : null;

    if (!parts) {
      return null;
    }
    const result = new Date();

    result.setHours(parts.hours, parts.minutes, 0, 0);

    return result;
  }
}
