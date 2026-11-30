import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faCheckSquare, faSquare, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import {
  BaseModel,
  BaseModelInterface,
  DdataCoreModule,
  FieldsInterface
} from '@netdjw/ddata-core';
import { InputHelperServiceInterface } from '../../services/input/helper/input-helper-service.interface';
import { InputHelperService } from '../../services/input/helper/input-helper.service';
/** The default `labelClass`; with `showLabelAfter=false` the label above the box gets `form-label`. */
const defaultLabelClass = 'form-check-label';

/**
 * A native `input[type=checkbox]` for a boolean field of the model: a check box, or a switch
 * (`role="switch"`) with `appearance="switch"`. The label is associated with `for`; Space and a
 * click on the label toggle the value natively.
 */
@Component({
  selector: 'dd-input-checkbox',
  templateUrl: './checkbox.component.html',
  styleUrls: ['./checkbox.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class DdataInputCheckboxComponent implements OnInit {
  // Input properties
  @Input() disabled = false;
  @Input() showLabel = true;
  /**
   * `true`: the label follows the box. `false`: the label stands above the box
   * (`div.dd-field > label.form-label + div.form-check`).
   */
  @Input() showLabelAfter = true;
  @Input() labelClass = defaultLabelClass;
  @Input() wrapperClass = 'form-check';
  /** Extra classes of the native input; `form-check-input` always stays on it. */
  @Input() inputClass = '';
  /** `check`: a check box; `switch`: a switch with `role="switch"` in a `.form-switch` wrapper. */
  @Input() appearance: 'check' | 'switch' = 'check';
  /**
   * The mixed state, bound to the DOM property (`aria-checked="mixed"` natively). The browser clears
   * it on a click; the host may reset this input to `false` then.
   */
  @Input() indeterminate = false;
  /**
   * `inline`: a settings row, the label (and the help text below it) on the left, the box or
   * switch at the right end of the row.
   */
  @Input() layout: 'stacked' | 'inline' = 'stacked';
  /** Show the state as text ("Igen" / "Nem") before the box, not only by colour and position. */
  @Input() stateText = false;
  @Input() stateTextOn = 'Igen';
  @Input() stateTextOff = 'Nem';
  @Input() helpText = '';
  @Input() errorText = '';
  @Input() errorSuggestion = '';
  /**
   * @deprecated the component renders a native checkbox without icons, it does nothing
   */
  @Input() iconOn: IconDefinition = faCheckSquare;
  /**
   * @deprecated the component renders a native checkbox without icons, it does nothing
   */
  @Input() iconOff: IconDefinition = faSquare;

  // Output properties
  @Output() readonly changed: EventEmitter<boolean> = new EventEmitter();

  helperService: InputHelperServiceInterface =
    DdataCoreModule.InjectorInstance.get<InputHelperServiceInterface>(InputHelperService);

  readonly icon = { warning: faTriangleExclamation };

  // tslint:disable: variable-name
  _model: BaseModelInterface<unknown> & FieldsInterface<unknown> = new BaseModel();
  _field = 'isValid';
  _label = '';
  iterable = 0;

  @Input() set model(value: (BaseModelInterface<unknown> & FieldsInterface<unknown>) | null) {
    let actualValue = value;

    if (!actualValue) {
      actualValue = new BaseModel();
    }

    this._model = actualValue;

    if (!!this._model.fields) {
      if (!!this._model.fields[this._field]) {
        this._label = this._model.fields[this._field].label ?? '';
      }
    }
  }

  get model(): BaseModelInterface<unknown> & FieldsInterface<unknown> {
    return this._model;
  }

  @Input() set field(fieldValue: string) {
    let actualValue = fieldValue;

    if (actualValue === 'undefined') {
      actualValue = 'isValid';
    }

    this._field = actualValue;

    if (!!this._model?.fields?.[actualValue]) {
      this._label = this._model.fields[actualValue].label ?? '';
    }
  }

  get field(): string {
    return this._field;
  }

  constructor() {}

  /** The id (and name) of the native input: the field name and a random number. */
  get inputId(): string {
    return this._field + this.iterable;
  }

  get helpId(): string {
    return `${this.inputId}_help`;
  }

  get errorId(): string {
    return `${this.inputId}_error`;
  }

  get checked(): boolean {
    return !!this._model[this._field];
  }

  /** The label stands above the box: `showLabelAfter=false` in the stacked layout. */
  get labelAbove(): boolean {
    return this.showLabel && !this.showLabelAfter && this.layout !== 'inline';
  }

  /** The class of the label above the box: `form-label` unless `labelClass` is overridden. */
  get labelAboveClass(): string {
    return this.labelClass === defaultLabelClass ? 'form-label' : this.labelClass;
  }

  get isRequired(): boolean {
    return this.helperService.isRequired(this._model, this._field);
  }

  get isInvalid(): boolean {
    return !!this._model.validationErrors?.includes(this._field);
  }

  get helpMessage(): string {
    return this.helpText || (this._model.fields?.[this._field]?.help ?? '');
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

  ngOnInit(): void {
    this.iterable = Math.floor(Math.random() * 100);
  }

  clicked(): void {
    if (!this.disabled) {
      this.model[this._field] = !this.model[this._field];
      this.changed.emit(this.model[this._field]);
    }
  }

  /**
   * @deprecated the component renders a native checkbox without icons; kept for compatibility
   */
  getIcon(): IconDefinition {
    return !!this.model[this._field] ? this.iconOn : this.iconOff;
  }
}
