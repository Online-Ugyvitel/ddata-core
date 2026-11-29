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
import { faCalendar, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import {
  BaseModel,
  BaseModelInterface,
  DdataCoreModule,
  FieldsInterface
} from '@netdjw/ddata-core';
import { DdDateRangeValueInterface } from '../../models/date/date-time-value.interface';
import { DdRangeQuickPick } from '../../models/date/quick-pick.interface';
import { InputHelperServiceInterface } from '../../services/input/helper/input-helper-service.interface';
import { InputHelperService } from '../../services/input/helper/input-helper.service';
import { PickerOverlayRef } from '../../services/picker-overlay/picker-overlay-ref';
import { PickerOverlayService } from '../../services/picker-overlay/picker-overlay.service';
import { normalizeIsoDate } from '../calendar-panel/calendar-date';

type FieldModel = BaseModelInterface<unknown> & FieldsInterface<unknown>;

/**
 * A date range field for filters: one calendar highlights the range (start click, end click), the
 * panel has "Kezdete" / "Vége" fields, quick picks and a "Törlés" / "Alkalmaz" footer. Both model
 * fields get `YYYY-MM-DD`; a reversed range is swapped.
 */
@Component({
  selector: 'dd-input-date-range',
  templateUrl: './date-range-input.component.html',
  styleUrls: ['./date-range-input.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DdataInputDateRangeComponent implements AfterViewInit, OnDestroy {
  /** The model field of the last day of the range (`field` is the first day). */
  @Input() endField = '';
  @Input() min: Date | string | null = null;
  @Input() max: Date | string | null = null;
  @Input() weekStart: 0 | 1 = 1;
  @Input() disabled = false;
  @Input() isViewOnly = false;
  @Input() showLabel = true;
  @Input() autoFocus = false;
  @Input() withTime = false;
  /** The model field of the start time (`HH:mm`) in `withTime` mode. */
  @Input() timeField = '';
  /** The model field of the end time (`HH:mm`) in `withTime` mode. */
  @Input() endTimeField = '';
  /** `null` = Ma, Elmúlt 7 nap, Elmúlt 30 nap, Ez a hónap; `[]` = no quick picks. */
  @Input() quickPicks: Array<DdRangeQuickPick> | null = null;
  @Input() inputClass = 'form-control';
  @Input() labelClass = 'form-label';
  @Input() inputBlockClass = 'dd-field-control';
  @Input() viewOnlyClass = 'form-control border-0 bg-body-tertiary';
  @Input() wrapperClass = 'dd-field';
  @Input() buttonClass = 'dd-control-button';
  @Input() showIcon = true;
  @Input() helpText = '';
  @Input() errorText = '';
  @Input() errorSuggestion = '';
  @Input() size: 'md' | 'sm' = 'md';
  @Input() layout: 'stacked' | 'inline' = 'stacked';
  /** Between the start and the end in the field. */
  @Input() separator = ' – ';
  @Input() applyLabel = 'Alkalmaz';
  @Input() clearLabel = 'Törlés';
  @Input() startLabel = 'Kezdete';
  @Input() endLabel = 'Vége';
  @Input() openLabel = 'Naptár megnyitása';
  /** The panel's accessible name is "<pickerLabel>: <field label>". */
  @Input() pickerLabel = 'Időszak választása';

  @Output() readonly changed: EventEmitter<FieldModel> = new EventEmitter();

  @ViewChild('inputBox') inputBox: ElementRef<HTMLInputElement>;
  @ViewChild('control') control: ElementRef<HTMLElement>;
  @ViewChild('panelTemplate') panelTemplate: TemplateRef<unknown>;

  private pickerRef: PickerOverlayRef | null = null;
  private readonly pickerOverlay = inject(PickerOverlayService);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly changeDetector = inject(ChangeDetectorRef);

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
  _model: FieldModel = new BaseModel();

  icon = { calendar: faCalendar, warning: faTriangleExclamation };
  random: string = this.helperService.randChars();
  isOpen = false;

  @Input() set model(value: FieldModel | null) {
    this._model = value || new BaseModel();

    if (!!this._model.fields[this._field]) {
      this._title = this.helperService.getTitle(this._model, this._field);
      this._placeholder = this.helperService.getPlaceholder(this._model, this._field);
      this._prepend = this.helperService.getPrepend(this._model, this._field);
      this._append = this.helperService.getAppend(this._model, this._field);
      this._label = this.helperService.getLabel(this._model, this._field);
      this._help = this._model.fields[this._field].help ?? '';
    }

    if (!!this._model.validationRules?.[this._field]) {
      this._isRequired = this.helperService.isRequired(this._model, this._field);
    }
  }

  get model(): FieldModel {
    return this._model;
  }

  /** The model field of the first day of the range. */
  @Input() set field(value: string) {
    this._field = value === 'undefined' ? 'isValid' : value;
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

  get startValue(): string | null {
    return normalizeIsoDate(this.read(this._field) || null);
  }

  get endValue(): string | null {
    return normalizeIsoDate(this.read(this.endField) || null);
  }

  get startTimeValue(): string {
    return this.withTime ? this.read(this.timeField) : '';
  }

  get endTimeValue(): string {
    return this.withTime ? this.read(this.endTimeField) : '';
  }

  /** "2026-11-01 – 2026-11-07", with the times in `withTime` mode. */
  get displayValue(): string {
    const start = this.join(this.read(this._field), this.startTimeValue);
    const end = this.join(this.read(this.endField), this.endTimeValue);

    return start && end ? `${start}${this.separator}${end}` : start || end;
  }

  get isInvalid(): boolean {
    const errors = this._model.validationErrors;

    return errors.includes(this._field) || (!!this.endField && errors.includes(this.endField));
  }

  get helpMessage(): string {
    return this.helpText || this._help;
  }

  get errorMessage(): string {
    const start = this.helperService.getErrorText(
      this._model,
      this._field,
      this.errorText,
      this.errorSuggestion
    );

    return (
      start || this.helperService.getErrorText(this._model, this.endField, '', this.errorSuggestion)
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
      returnFocusTo: this.inputBox.nativeElement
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

  /** Alt+ArrowDown or Enter opens the panel, Escape closes it (and only it). */
  onInputKeydown(event: KeyboardEvent): void {
    if ((event.altKey && event.key === 'ArrowDown') || event.key === 'Enter') {
      event.preventDefault();
      this.open();
    } else if (event.key === 'Escape' && this.isOpen) {
      event.preventDefault();
      event.stopPropagation();
      this.close();
    }
  }

  onApply(value: DdDateRangeValueInterface): void {
    this.write({ [this._field]: value.start, [this.endField]: value.end });

    if (this.withTime) {
      this.write({ [this.timeField]: value.startTime, [this.endTimeField]: value.endTime });
    }

    this.validateAndEmit();
    this.close();
  }

  /** "Törlés": empties both fields (and both times). */
  onClear(): void {
    this.write({ [this._field]: '', [this.endField]: '' });

    if (this.withTime) {
      this.write({ [this.timeField]: '', [this.endTimeField]: '' });
    }

    this.validateAndEmit();
    this.close();
  }

  private read(field: string): string {
    const value = field ? this._model[field] : '';

    return value === null || value === undefined ? '' : String(value);
  }

  private join(date: string, time: string): string {
    return date && time ? `${date} ${time}` : date;
  }

  // empty field names (e.g. no endField) are skipped
  private write(values: Record<string, string>): void {
    Object.entries(values)
      .filter(([field]) => field !== '')
      .forEach(([field, value]) => (this._model[field] = value));
  }

  // only the fields with validation rules are validated, every one of them
  private validateAndEmit(): void {
    const fields = [this._field, this.endField, this.timeField, this.endTimeField].filter(
      (field) => field !== '' && !!this._model.validationRules?.[field]
    );
    const results = fields.map((field) => this.helperService.validateField(this._model, field));

    if (results.every(Boolean)) {
      this.changed.emit(this._model);
    }
  }
}
