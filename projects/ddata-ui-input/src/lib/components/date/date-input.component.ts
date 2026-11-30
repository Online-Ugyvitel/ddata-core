import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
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
import * as moment from 'moment';
import { DateStructInterface } from '../../models/date/date-struct.interface';
import { DdDateTimeValueInterface } from '../../models/date/date-time-value.interface';
import { DdQuickPick } from '../../models/date/quick-pick.interface';
import { InputHelperServiceInterface } from '../../services/input/helper/input-helper-service.interface';
import { InputHelperService } from '../../services/input/helper/input-helper.service';
import { PickerOverlayRef } from '../../services/picker-overlay/picker-overlay-ref';
import { PickerOverlayService } from '../../services/picker-overlay/picker-overlay.service';

@Component({
  selector: 'dd-input-date',
  templateUrl: './date-input.component.html',
  styleUrls: ['./date-input.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DdataInputDateComponent implements OnInit, OnChanges, OnDestroy {
  @Input() disabled = false;
  @Input() inputClass = 'form-control';
  @Input() labelClass = 'form-label';
  @Input() inputBlockClass = 'dd-field-control';
  /**
   * @deprecated the input block has no extra class any more, it does nothing
   */
  @Input() inputBlockExtraClass = '';
  @Input() showLabel = true;
  @Input() autoFocus = false;
  @Input() isViewOnly = false;
  @Input() viewOnlyClass = 'form-control border-0 bg-body-tertiary';
  /** Class of the calendar icon button (the suffix inside the control) that opens the panel. */
  @Input() buttonClass = 'dd-control-button';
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
  /** The moment.js format of a typed date and of string `min` / `max`; picked days are `YYYY-MM-DD`. */
  @Input() format = 'YYYY-MM-DD';
  @Input() separator = '-';
  /** @deprecated the calendar panel has no OK button (see `applyLabel` in `withTime` mode) */
  @Input() labelApply = 'OK';
  /** @deprecated the calendar panel has no cancel button (see `cancelLabel` in `withTime` mode) */
  @Input() labelCancel = 'Cancel';
  /** @deprecated the panel opens below the field, or above it when there is no room below */
  @Input() position: 'left' | 'center' | 'right' = 'center';
  /** @deprecated the panel opens below the field, or above it when there is no room below */
  @Input() direction: 'up' | 'down' = 'down';
  @Input() showIcon = true;
  /** @deprecated a picked day is always applied at once (except in `withTime` mode) */
  @Input() autoApply = true;
  /** @deprecated always a single date; use `dd-input-date-range` for a range */
  @Input() singleDatePicker = true;
  // earliest / latest allowed date (inclusive), a Date or a string in `format`
  @Input() min: Date | string | null = null;
  @Input() max: Date | string | null = null;
  /** The first day of the week in the calendar: 1 = Monday, 0 = Sunday. */
  @Input() weekStart: 0 | 1 = 1;
  /** Date and time: quick picks, date and time fields, `[ddPickerInfo]` slot and a footer. */
  @Input() withTime = false;
  /** The time field of the model (`HH:mm`) in `withTime` mode. */
  @Input() timeField = '';
  /** The quick pick chips of `withTime` mode; `null` = Most, Holnap 9:00, Hétfő 9:00, Egyéni. */
  @Input() quickPicks: Array<DdQuickPick> | null = null;
  @Input() applyLabel = 'Alkalmaz';
  @Input() cancelLabel = 'Mégse';
  /** The accessible name of the calendar icon button. */
  @Input() openLabel = 'Naptár megnyitása';
  /** The panel's accessible name is "<pickerLabel>: <field label>". */
  @Input() pickerLabel = 'Dátum választása';

  @Output() readonly changed: EventEmitter<BaseModelInterface<unknown> & FieldsInterface<unknown>> =
    new EventEmitter();

  @ViewChild('inputBox') inputBox: ElementRef;
  @ViewChild('control') control: ElementRef<HTMLElement>;
  @ViewChild('panelTemplate') panelTemplate: TemplateRef<unknown>;

  private minMoment: moment.Moment | null = null;
  private maxMoment: moment.Moment | null = null;
  private isOutOfRange = false;
  private pickerRef: PickerOverlayRef | null = null;
  private readonly pickerOverlay = inject(PickerOverlayService);
  private readonly viewContainerRef = inject(ViewContainerRef);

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
  _moment = moment;

  @Input() set moment(value: typeof moment) {
    this._moment = value || moment;
  }

  @Input() set model(value: (BaseModelInterface<unknown> & FieldsInterface<unknown>) | null) {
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

  get model(): BaseModelInterface<unknown> & FieldsInterface<unknown> {
    return this._model;
  }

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

  icon = {
    calendar: faCalendar,
    warning: faTriangleExclamation
  };

  random: string = this.helperService.randChars();
  selectedValue: unknown = '';
  minDate: DateStructInterface | null = null;
  maxDate: DateStructInterface | null = null;
  /** `min` / `max` as `YYYY-MM-DD` for the calendar. */
  minIso: string | null = null;
  maxIso: string | null = null;
  isOpen = false;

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

  /** The value of the input: the date, and the time after it in `withTime` mode. */
  get displayValue(): unknown {
    const time = this.withTime && this.timeField ? this._model[this.timeField] : '';

    return time
      ? `${String(this._model[this._field] ?? '')} ${String(time)}`
      : this._model[this._field];
  }

  /** The date of the model as `YYYY-MM-DD` for the calendar, `null` if it is not a valid date. */
  get calendarValue(): string | null {
    const value = this._model[this._field];

    if (!value || (typeof value !== 'string' && !(value instanceof Date))) {
      return null;
    }
    const parsed = this.parseDate(value, this.format);

    return parsed.isValid() ? this.toIso(parsed) : null;
  }

  get timeValue(): string {
    return this.timeField ? String(this._model[this.timeField] ?? '') : '';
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

  constructor(private readonly changeDetector: ChangeDetectorRef) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['min'] || changes['max'] || changes['format'] || changes['moment']) {
      this.updateRange();
    }
  }

  ngOnDestroy(): void {
    this.close();
  }

  ngOnInit(): void {
    this.updateRange();

    if (!!this.model[this._field]) {
      this.selectedValue = this.model[this._field];
    }

    if (this.autoFocus) {
      this.inputBox?.nativeElement.focus();
    }
  }

  /** Opens the calendar panel (click, the icon button or Alt+ArrowDown). */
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

  /** A day picked in the panel: written to the model as `YYYY-MM-DD`, then the panel closes. */
  onPanelDate(value: string): void {
    this.selectDate(value);
    this.close();
  }

  /** The date and the time applied in the `withTime` panel. */
  onPanelApply(value: DdDateTimeValueInterface): void {
    if (this.acceptInRange(this.parseDate(value.date, 'YYYY-MM-DD'))) {
      this.selectedValue = value.date;
      this._model[this._field] = value.date;

      if (this.timeField) {
        this._model[this.timeField] = value.time;
      }

      this.validateAndEmit();
    }

    this.close();
  }

  /** Writes a `YYYY-MM-DD` date (or `null` = empty) to the model, validates it and emits `changed`. */
  selectDate(value: string | null): void {
    const selected = value ?? '';

    if (!this.acceptInRange(this.parseDate(selected, 'YYYY-MM-DD'))) {
      return;
    }

    this.selectedValue = selected;
    this._model[this._field] = selected;
    this.validateAndEmit();
  }

  /**
   * @deprecated use `selectDate('YYYY-MM-DD')`; kept for the callers of the former datepicker
   */
  change(value: DateStructInterface): void {
    this.selectDate(
      `${value.year}-${value.month.toString().padStart(2, '0')}-${value.day.toString().padStart(2, '0')}`
    );
  }

  typeChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    // in withTime mode the input holds "<date> <time>"
    const [date, time = ''] = this.withTime ? value.trim().split(/\s+/) : [value];

    if (!this.acceptInRange(this.parseDate(date, this.format))) {
      return;
    }

    this._model[this._field] = date;

    if (this.withTime && this.timeField) {
      this._model[this.timeField] = time;
    }

    // an unparsable text is kept, the validation rules of the field decide (e.g. iso_date)
    if (this._model.validationRules?.[this._field]) {
      this.helperService.validateField(this._model, this._field);
    }
  }

  private validateAndEmit(): void {
    const isTimeValid =
      !this.timeField ||
      !this._model.validationRules?.[this.timeField] ||
      this.helperService.validateField(this._model, this.timeField);
    const isValid = this.helperService.validateField(this._model, this._field);

    if (isValid && isTimeValid) {
      this.changed.emit(this._model);
    }
  }

  private updateRange(): void {
    this.minMoment = this.toMoment(this.min, 'min');
    this.maxMoment = this.toMoment(this.max, 'max');
    this.minDate = this.toDateStruct(this.minMoment);
    this.maxDate = this.toDateStruct(this.maxMoment);
    this.minIso = this.minMoment ? this.toIso(this.minMoment) : null;
    this.maxIso = this.maxMoment ? this.toIso(this.maxMoment) : null;
  }

  private toMoment(value: Date | string | null | undefined, name: string): moment.Moment | null {
    if (value === null || value === undefined || value === '') {
      return null;
    }
    const result = this.parseDate(value, this.format);

    if (!result.isValid()) {
      console.warn(`Invalid ${name} date: "${String(value)}", the ${name} limit is ignored.`);

      return null;
    }

    return result;
  }

  // a namespace import of moment is not callable, its factory is the default export then
  private parseDate(value: Date | string, format: string): moment.Moment {
    type MomentFactory = (input: Date | string, format?: string, strict?: boolean) => moment.Moment;
    const source = this._moment as unknown as MomentFactory | { default: MomentFactory };
    const factory = typeof source === 'function' ? source : source.default;

    return value instanceof Date ? factory(value) : factory(value, format, true);
  }

  private toDateStruct(value: moment.Moment | null): DateStructInterface | null {
    return value ? { year: value.year(), month: value.month() + 1, day: value.date() } : null;
  }

  private toIso(value: moment.Moment): string {
    const pad = (part: number, length = 2): string => part.toString().padStart(length, '0');

    return `${pad(value.year(), 4)}-${pad(value.month() + 1)}-${pad(value.date())}`;
  }

  // out of range dates are not written to the model, the field is marked as invalid instead;
  // values that can't be parsed are left to the validator, like before
  private acceptInRange(value: moment.Moment): boolean {
    const isOutside =
      value.isValid() &&
      ((!!this.minMoment && value.isBefore(this.minMoment, 'day')) ||
        (!!this.maxMoment && value.isAfter(this.maxMoment, 'day')));
    const errors = this._model.validationErrors;

    if (isOutside) {
      if (!errors.includes(this._field)) {
        errors.push(this._field);
      }

      this.isOutOfRange = true;

      return false;
    }

    if (this.isOutOfRange) {
      this.isOutOfRange = false;

      if (errors.includes(this._field)) {
        errors.splice(errors.indexOf(this._field), 1);
      }
    }

    return true;
  }
}
