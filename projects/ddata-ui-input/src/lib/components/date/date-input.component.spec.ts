// @ts-nocheck -- generated spec uses loosely typed mock models, events and private members
// tslint:disable: max-line-length
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import {
  BaseModel,
  BaseModelInterface,
  DdataCoreModule,
  FieldsInterface,
  ID,
  ISODate,
  ValidatorService
} from '@netdjw/ddata-core';
import * as moment from 'moment';
import { DateStructInterface } from '../../models/date/date-struct.interface';
import { DdataUiInputModule } from '../../ddata-ui-input.module';
import { InputHelperService } from '../../services/input/helper/input-helper.service';
import { DdataInputDateComponent } from './date-input.component';

interface MockModelInterface extends BaseModelInterface<MockModelInterface> {
  date: ISODate;
  requiredDate: ISODate;
}

class MockModel extends BaseModel implements MockModelInterface {
  id: ID;
  date: ISODate;
  requiredDate: ISODate;

  init(initData?: any): this {
    const data = !!initData ? initData : {};

    this.id = !!data.id ? data.id : 0;
    this.date = !!data.date ? data.date : '';
    this.requiredDate = !!data.requiredDate ? data.requiredDate : '';

    // Setup fields for testing
    this.fields = {
      date: {
        title: 'Date Field',
        label: 'Date Label',
        placeholder: 'Date Placeholder',
        prepend: '$',
        append: 'USD'
      },
      requiredDate: {
        title: 'Required Date',
        label: 'Required Date Label',
        placeholder: 'Required Date Placeholder'
      }
    };

    // Setup validation rules for testing
    this.validationRules = {
      date: ['minlength:1'],
      requiredDate: ['required', 'minlength:1']
    };

    return this;
  }
}
// Components are OnPush by default in Angular 22, so direct property changes need an explicit dirty mark.
const detectChangesOf = (fixture: ComponentFixture<unknown>): void => {
  fixture.debugElement.injector.get(ChangeDetectorRef).markForCheck();
  fixture.detectChanges();
};

describe('DdataInputDateComponent', () => {
  beforeEach(() => {
    vi.useFakeTimers({ advanceTimeDelta: 1, shouldAdvanceTime: true });
  });
  afterEach(() => {
    vi.useRealTimers();
  });
  let component: DdataInputDateComponent;
  let fixture: ComponentFixture<DdataInputDateComponent>;
  let mockHelperService: any;
  let mockChangeDetector: any;

  beforeEach(async () => {
    mockHelperService = {
      getTitle: vi.fn().mockName('InputHelperService.getTitle'),
      getLabel: vi.fn().mockName('InputHelperService.getLabel'),
      getPlaceholder: vi.fn().mockName('InputHelperService.getPlaceholder'),
      getPrepend: vi.fn().mockName('InputHelperService.getPrepend'),
      getAppend: vi.fn().mockName('InputHelperService.getAppend'),
      isRequired: vi.fn().mockName('InputHelperService.isRequired'),
      validateField: vi.fn().mockName('InputHelperService.validateField'),
      // the pure helpers of the real service, they do not use `this`
      getErrorText: InputHelperService.prototype.getErrorText,
      buildDescribedBy: InputHelperService.prototype.buildDescribedBy,
      randChars: vi.fn().mockName('InputHelperService.randChars')
    };

    mockChangeDetector = {
      detectChanges: vi.fn().mockName('ChangeDetectorRef.detectChanges')
    };

    // Set up default return values
    mockHelperService.getTitle.mockReturnValue('Test Title');
    mockHelperService.getLabel.mockReturnValue('Test Label');
    mockHelperService.getPlaceholder.mockReturnValue('Test Placeholder');
    mockHelperService.getPrepend.mockReturnValue('$');
    mockHelperService.getAppend.mockReturnValue('USD');
    mockHelperService.isRequired.mockReturnValue(false);
    mockHelperService.validateField.mockReturnValue(true);
    mockHelperService.randChars.mockReturnValue('randomstring123');

    await TestBed.configureTestingModule({
      imports: [DdataUiInputModule, DdataCoreModule],
      providers: [
        {
          provide: InputHelperService,
          useValue: mockHelperService
        },
        {
          provide: ChangeDetectorRef,
          useValue: mockChangeDetector
        },
        {
          provide: ValidatorService,
          useValue: {
            validate: vi.fn().mockName('ValidatorService.validate'),
            firstFailedRule: vi
              .fn()
              .mockName('ValidatorService.firstFailedRule')
              .mockReturnValue(null)
          }
        },
        {
          provide: Router,
          useValue: {
            navigate: vi.fn().mockName('Router.navigate')
          }
        },
        {
          provide: ActivatedRoute,
          useValue: {
            queryParams: vi.fn().mockName('ActivatedRoute.queryParams')
          }
        },
        {
          provide: 'env',
          useValue: {
            get: vi.fn().mockName('EnvService.get')
          }
        },
        {
          provide: HttpClient,
          useValue: {
            get: vi.fn().mockName('HttpClient.get')
          }
        }
      ]
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(DdataInputDateComponent);
        component = fixture.componentInstance;

        // Override the helperService property to use our mock
        component.helperService = mockHelperService;

        detectChangesOf(fixture);
      });
  });

  describe('Component Creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with default values', () => {
      expect(component._field).toBe('');
      expect(component._title).toBe('');
      expect(component._label).toBe('');
      expect(component._placeholder).toBe('');
      expect(component._prepend).toBe('');
      expect(component._append).toBe('');
      expect(component._isRequired).toBe(false);
      expect(component.disabled).toBe(false);
      expect(component.inputClass).toBe('form-control');
      expect(component.labelClass).toBe('form-label');
      expect(component.showLabel).toBe(true);
      expect(component.autoFocus).toBe(false);
      expect(component.isViewOnly).toBe(false);
      expect(component.format).toBe('YYYY-MM-DD');
      expect(component.separator).toBe('-');
      expect(component.position).toBe('center');
      expect(component.direction).toBe('down');
      expect(component.showIcon).toBe(true);
      expect(component.autoApply).toBe(true);
      expect(component.singleDatePicker).toBe(true);
      expect(component.viewOnlyClass).toBe('form-control border-0 bg-body-tertiary');
      expect(component.buttonClass).toBe('dd-control-button');
      expect(component.withTime).toBe(false);
      expect(component.timeField).toBe('');
      expect(component.quickPicks).toBeNull();
      expect(component.applyLabel).toBe('Alkalmaz');
      expect(component.weekStart).toBe(1);
    });

    it('should initialize random string from helperService', () => {
      expect(component.random).toBe('randomstring123');
      expect(mockHelperService.randChars).toHaveBeenCalled();
    });

    it('should initialize moment with default moment library', () => {
      expect(component._moment).toBe(moment);
    });
  });

  describe('Input Setters', () => {
    describe('moment setter', () => {
      it('should set moment value when provided', () => {
        const customMoment = { custom: true };

        component.moment = customMoment;

        expect(component._moment).toBe(customMoment);
      });

      it('should set default moment when falsy value provided', () => {
        component.moment = null;

        expect(component._moment).toBe(moment);
      });

      it('should set default moment when undefined provided', () => {
        component.moment = undefined;

        expect(component._moment).toBe(moment);
      });
    });

    describe('model setter', () => {
      it('should set model when valid model provided', () => {
        const testModel = new MockModel().init({ date: '2023-01-01' });

        component.model = testModel;

        expect(component._model).toBe(testModel);
      });

      it('should create new BaseModel when null provided', () => {
        component.model = null;

        expect(component._model).toBeInstanceOf(BaseModel);
      });

      it('should call helper service methods when model has fields', () => {
        const testModel = new MockModel().init({ date: '2023-01-01' });

        component._field = 'date';
        component.model = testModel;

        expect(mockHelperService.getTitle).toHaveBeenCalledWith(testModel, 'date');
        expect(mockHelperService.getLabel).toHaveBeenCalledWith(testModel, 'date');
        expect(mockHelperService.getPlaceholder).toHaveBeenCalledWith(testModel, 'date');
        expect(mockHelperService.getPrepend).toHaveBeenCalledWith(testModel, 'date');
        expect(mockHelperService.getAppend).toHaveBeenCalledWith(testModel, 'date');
      });

      it('should set properties from helper service when model has fields', () => {
        const testModel = new MockModel().init({ date: '2023-01-01' });

        component._field = 'date';
        component.model = testModel;

        expect(component._title).toBe('Test Title');
        expect(component._label).toBe('Test Label');
        expect(component._placeholder).toBe('Test Placeholder');
        expect(component._prepend).toBe('$');
        expect(component._append).toBe('USD');
      });

      it('should call isRequired when model has validation rules', () => {
        const testModel = new MockModel().init({ requiredDate: '2023-01-01' });

        component._field = 'requiredDate';
        mockHelperService.isRequired.mockReturnValue(true);
        component.model = testModel;

        expect(mockHelperService.isRequired).toHaveBeenCalledWith(testModel, 'requiredDate');
        expect(component._isRequired).toBe(true);
      });

      it('should not call helper methods when model has no fields for the field', () => {
        const testModel = new MockModel().init({});

        component._field = 'nonexistentField';
        mockHelperService.getTitle.mockClear();
        component.model = testModel;

        expect(mockHelperService.getTitle).not.toHaveBeenCalled();
      });
    });

    describe('model getter', () => {
      it('should return the current _model', () => {
        const testModel = new MockModel().init({ date: '2023-01-01' });

        component._model = testModel;

        expect(component.model).toBe(testModel);
      });
    });

    describe('field setter', () => {
      it('should set field when valid string provided', () => {
        component.field = 'testField';

        expect(component._field).toBe('testField');
      });

      it('should set field to "isValid" when "undefined" string provided', () => {
        component.field = 'undefined';

        expect(component._field).toBe('isValid');
      });
    });

    describe('append setter', () => {
      it('should set append when valid string provided', () => {
        component.append = 'USD';

        expect(component._append).toBe('USD');
      });

      it('should set append to empty string when "undefined" string provided', () => {
        component.append = 'undefined';

        expect(component._append).toBe('');
      });
    });

    describe('prepend setter', () => {
      it('should set prepend when valid string provided', () => {
        component.prepend = '$';

        expect(component._prepend).toBe('$');
      });

      it('should set prepend to empty string when "undefined" string provided', () => {
        component.prepend = 'undefined';

        expect(component._prepend).toBe('');
      });
    });

    describe('labelText setter', () => {
      it('should set label when valid string provided', () => {
        component.labelText = 'Custom Label';

        expect(component._label).toBe('Custom Label');
      });

      it('should set label to empty string when "undefined" string provided', () => {
        component.labelText = 'undefined';

        expect(component._label).toBe('');
      });
    });
  });

  describe('ngOnInit', () => {
    beforeEach(() => {
      // Mock inputBox ElementRef
      component.inputBox = {
        nativeElement: {
          focus: vi.fn().mockName('focus')
        }
      } as any;
    });

    it('should set selectedValue from model field when model has value', () => {
      const testModel = new MockModel().init({ date: '2023-01-15' });

      component._model = testModel;
      component._field = 'date';

      component.ngOnInit();

      expect(component.selectedValue).toBe('2023-01-15');
    });

    it('should not change selectedValue when model field is empty', () => {
      const testModel = new MockModel().init({ date: '' });

      component._model = testModel;
      component._field = 'date';
      component.selectedValue = '';

      component.ngOnInit();

      expect(component.selectedValue).toBe('');
    });

    it('should focus input when autoFocus is true', () => {
      component.autoFocus = true;

      component.ngOnInit();

      expect(component.inputBox.nativeElement.focus).toHaveBeenCalled();
    });

    it('should not focus input when autoFocus is false', () => {
      component.autoFocus = false;

      component.ngOnInit();

      expect(component.inputBox.nativeElement.focus).not.toHaveBeenCalled();
    });
  });

  describe('change method', () => {
    let testModel: MockModel;
    let mockDate: DateStructInterface;

    beforeEach(() => {
      testModel = new MockModel().init({ date: '' });
      component._model = testModel;
      component._field = 'date';

      mockDate = {
        year: 2023,
        month: 7,
        day: 15
      };
    });

    it('should format date correctly with padding', () => {
      mockDate.month = 7;
      mockDate.day = 5;

      component.change(mockDate);

      expect(component.selectedValue).toBe('2023-07-05');
    });

    it('should set selectedValue with formatted date', () => {
      component.change(mockDate);

      expect(component.selectedValue).toBe('2023-07-15');
    });

    it('should set model field value', () => {
      component.change(mockDate);

      expect(component.model[component._field]).toBe('2023-07-15');
    });

    it('should call validateField with correct parameters', () => {
      component.change(mockDate);

      expect(mockHelperService.validateField).toHaveBeenCalledWith(
        component._model,
        component._field
      );
    });

    it('should emit changed event when validation passes', () => {
      vi.spyOn(component.changed, 'emit').mockReturnValue(undefined);
      mockHelperService.validateField.mockReturnValue(true);

      component.change(mockDate);

      expect(component.changed.emit).toHaveBeenCalledWith(component._model);
    });

    it('should not emit changed event when validation fails', () => {
      vi.spyOn(component.changed, 'emit').mockReturnValue(undefined);
      mockHelperService.validateField.mockReturnValue(false);

      component.change(mockDate);

      expect(component.changed.emit).not.toHaveBeenCalled();
    });
  });

  describe('date boundaries', () => {
    let testModel: MockModel;

    beforeEach(() => {
      testModel = new MockModel().init({ date: '' });
      component._model = testModel;
      component._field = 'date';
    });

    it.each([
      [2024, 2, 29, '2024-02-29'],
      [2000, 2, 29, '2000-02-29'],
      [2023, 12, 31, '2023-12-31'],
      [2024, 1, 1, '2024-01-01'],
      [2024, 1, 31, '2024-01-31'],
      [2024, 3, 1, '2024-03-01'],
      [1, 1, 1, '1-01-01'],
      [9999, 12, 31, '9999-12-31']
    ])('should store %i-%i-%i as %s', (year, month, day, expected) => {
      component.change({ year, month, day });

      expect(testModel.date).toBe(expected);
      expect(component.selectedValue).toBe(expected);
    });

    it('should not shift the selected day by the time zone', () => {
      const realDate: DateStructInterface = { year: 2024, month: 3, day: 31 };

      vi.setSystemTime(new Date('2024-03-31T23:30:00Z'));
      component.change(realDate);

      expect(testModel.date).toBe('2024-03-31');
    });

    it('should store the date picked in the calendar panel', () => {
      const changed = vi.fn();

      component.changed.subscribe(changed);
      testModel.date = '2024-02-15';
      fixture.componentRef.setInput('field', 'date');
      fixture.componentRef.setInput('model', testModel);
      detectChangesOf(fixture);

      fixture.nativeElement.querySelector('input').click();
      fixture.detectChanges();
      document.querySelector<HTMLElement>('[data-date="2024-02-29"]').click();
      fixture.detectChanges();

      expect(testModel.date).toBe('2024-02-29');
      expect(changed).toHaveBeenCalledExactlyOnceWith(testModel);
      expect(document.querySelector('.cdk-overlay-pane')).toBeNull();
    });

    it('should keep an invalid typed date as it is and let the validator decide', () => {
      const input = document.createElement('input');

      input.value = '2023-02-30';
      component.typeChange({ target: input } as unknown as Event);

      expect(testModel.date).toBe('2023-02-30');

      input.value = 'not a date';
      component.typeChange({ target: input } as unknown as Event);

      expect(testModel.date).toBe('not a date');
    });

    it('should render the stored date in the input', () => {
      testModel.date = '2024-02-29';
      fixture.componentRef.setInput('field', 'date');
      fixture.componentRef.setInput('model', testModel);
      detectChangesOf(fixture);

      expect(fixture.nativeElement.querySelector('input').value).toBe('2024-02-29');
    });
  });

  describe('typeChange method', () => {
    let testModel: MockModel;

    beforeEach(() => {
      testModel = new MockModel().init({ date: '' });
      component._model = testModel;
      component._field = 'date';
    });

    it('should update model field with input value', () => {
      const event = {
        target: {
          value: '2023-12-25'
        }
      };

      component.typeChange(event);

      expect(component._model[component._field]).toBe('2023-12-25');
    });

    it('should handle empty string input', () => {
      const event = {
        target: {
          value: ''
        }
      };

      component.typeChange(event);

      expect(component._model[component._field]).toBe('');
    });
  });

  describe('Integration Tests', () => {
    it('should handle complete workflow with valid date', async () => {
      const testModel = new MockModel().init({ date: '2022-02-19' });

      component._model = testModel;
      component._field = 'date';
      vi.spyOn(component.changed, 'emit').mockReturnValue(undefined);

      detectChangesOf(fixture);
      const newDate = '2022-12-12';
      const event = { target: { value: newDate } };

      component.typeChange(event);

      expect(component._model['date']).toEqual(newDate);
    });

    it('should handle a date struct change with validation', () => {
      const testModel = new MockModel().init({ date: '' });

      component._model = testModel;
      component._field = 'date';
      vi.spyOn(component.changed, 'emit').mockReturnValue(undefined);
      mockHelperService.validateField.mockReturnValue(true);
      const dateStruct: DateStructInterface = { year: 2023, month: 8, day: 20 };

      component.change(dateStruct);

      expect(component.selectedValue).toBe('2023-08-20');
      expect(component._model['date']).toBe('2023-08-20');
      expect(component.changed.emit).toHaveBeenCalledWith(testModel);
    });

    it('should initialize properly with all dependencies', () => {
      const testModel = new MockModel().init({ date: '2023-01-01' });

      component._field = 'date';
      component.model = testModel;

      expect(component).toBeTruthy();
      expect(component._model).toBe(testModel);
      expect(component._field).toBe('date');
      expect(component.random).toBe('randomstring123');
    });

    it('should handle edge case with single digit month and day', () => {
      const mockDate: DateStructInterface = {
        year: 2023,
        month: 1,
        day: 5
      };

      component.change(mockDate);

      expect(component.selectedValue).toBe('2023-01-05');
    });

    it('should work with different field names', () => {
      const testModel = new MockModel().init({ requiredDate: '2023-05-10' });

      component._field = 'requiredDate';
      component.model = testModel;

      expect(mockHelperService.getTitle).toHaveBeenCalledWith(testModel, 'requiredDate');
    });
  });

  describe('Component Properties', () => {
    it('should have correct icon configuration', () => {
      expect(component.icon.calendar).toBeDefined();
    });

    it('should set selectedValue from initial model value', () => {
      const testModel = new MockModel().init({ date: '2023-01-01' });

      component._model = testModel;
      component._field = 'date';

      // Simulate component initialization
      component.selectedValue = !!component.model[component._field]
        ? component.model[component._field]
        : '';

      expect(component.selectedValue).toBe('2023-01-01');
    });

    it('should set selectedValue as empty string when model field is empty', () => {
      const testModel = new MockModel().init({ date: '' });

      component._model = testModel;
      component._field = 'date';

      // Simulate component initialization
      component.selectedValue = !!component.model[component._field]
        ? component.model[component._field]
        : '';

      expect(component.selectedValue).toBe('');
    });
  });

  describe('Template Behavior', () => {
    beforeEach(() => {
      // Mock inputBox for template tests
      component.inputBox = {
        nativeElement: {
          focus: vi.fn().mockName('focus')
        }
      } as any;
    });

    it('should display label when showLabel is true', () => {
      const testModel = new MockModel().init({ date: '2023-01-01' });

      component._model = testModel;
      component._field = 'date';
      component._label = 'Test Label';
      component.showLabel = true;

      detectChangesOf(fixture);
      const labelElement = fixture.debugElement.query(By.css('label'));

      expect(labelElement).toBeTruthy();
    });

    it('should not display label when showLabel is false', () => {
      component.showLabel = false;

      detectChangesOf(fixture);
      const labelElement = fixture.debugElement.query(By.css('label.form-label'));

      expect(labelElement).toBeFalsy();
    });

    it('should show prepend text when _prepend is not empty', () => {
      component._prepend = '$';

      detectChangesOf(fixture);
      const prependElement = fixture.debugElement.query(
        By.css('.dd-control > .dd-control-affix:not(.dd-control-icon)')
      );

      expect(prependElement).toBeTruthy();
    });

    it('should not show prepend when _prepend is empty', () => {
      component._prepend = '';

      detectChangesOf(fixture);
      const prependElement = fixture.debugElement.query(
        By.css('.dd-control > .dd-control-affix:not(.dd-control-icon)')
      );

      expect(prependElement).toBeFalsy();
    });

    it('should show append text when _append is not empty', () => {
      component._append = 'USD';

      detectChangesOf(fixture);
      const appendElement = fixture.debugElement.query(
        By.css('.dd-control > .dd-control-affix:not(.dd-control-icon)')
      );

      expect(appendElement).toBeTruthy();
    });

    it('should not show append when _append is empty', () => {
      component._append = '';

      detectChangesOf(fixture);
      const appendElement = fixture.debugElement.query(
        By.css('.dd-control > .dd-control-affix:not(.dd-control-icon)')
      );

      expect(appendElement).toBeFalsy();
    });

    it('should show input when not in view-only mode', () => {
      component.isViewOnly = false;

      detectChangesOf(fixture);
      const inputElement = fixture.debugElement.query(By.css('input'));

      expect(inputElement).toBeTruthy();
    });

    it('should show view-only div when in view-only mode', () => {
      component.isViewOnly = true;
      const testModel = new MockModel().init({ date: '2023-01-01' });

      component._model = testModel;
      component._field = 'date';

      detectChangesOf(fixture);
      const viewOnlyElement = fixture.debugElement.query(
        By.css('.form-control.border-0.bg-body-tertiary')
      );

      expect(viewOnlyElement).toBeTruthy();
    });

    it('should render the calendar icon as a labelled button suffix inside the control', () => {
      component.showIcon = true;
      component.disabled = false;

      detectChangesOf(fixture);
      const icon = fixture.debugElement.query(By.css('.dd-control > button.dd-control-icon'))
        .nativeElement as HTMLElement;

      expect(icon.getAttribute('type')).toBe('button');
      expect(icon.getAttribute('aria-label')).toBe('Naptár megnyitása');
      expect(icon.classList).toContain('dd-control-button');
      expect(icon.querySelector('fa-icon').getAttribute('aria-hidden')).toBe('true');
      expect(fixture.debugElement.query(By.css('label.btn'))).toBeFalsy();
    });

    it('should apply buttonClass to the calendar icon button', () => {
      fixture.componentRef.setInput('buttonClass', 'btn btn-sm my-button');
      fixture.detectChanges();
      const icon = fixture.nativeElement.querySelector('.dd-control-icon') as HTMLElement;

      expect(icon.classList).toContain('my-button');
      expect(icon.classList).toContain('btn');
      expect(icon.classList).not.toContain('dd-control-button');
    });

    it('should show calendar icon when showIcon is true and not disabled', () => {
      component.showIcon = true;
      component.disabled = false;

      detectChangesOf(fixture);
      const iconElement = fixture.debugElement.query(By.css('fa-icon'));

      expect(iconElement).toBeTruthy();
    });

    it('should not show calendar icon when disabled', () => {
      component.showIcon = true;
      component.disabled = true;

      detectChangesOf(fixture);
      const iconElement = fixture.debugElement.query(By.css('fa-icon'));

      expect(iconElement).toBeFalsy();
    });

    it('should not show calendar icon when showIcon is false', () => {
      component.showIcon = false;
      component.disabled = false;

      detectChangesOf(fixture);
      const iconElement = fixture.debugElement.query(By.css('fa-icon'));

      expect(iconElement).toBeFalsy();
    });

    it('should apply validation error class when field has validation errors', () => {
      const testModel = new MockModel().init({ date: '2023-01-01' });

      testModel.validationErrors = ['date']; // Add validation error
      component._model = testModel;
      component._field = 'date';
      component.isViewOnly = false;

      detectChangesOf(fixture);
      const inputElement = fixture.debugElement.query(By.css('input'));

      expect(inputElement.nativeElement.getAttribute('aria-invalid')).toBe('true');
      expect(fixture.debugElement.query(By.css('.dd-control')).nativeElement.classList).toContain(
        'is-invalid'
      );
    });

    it('should not apply validation error class when field has no validation errors', () => {
      const testModel = new MockModel().init({ date: '2023-01-01' });

      testModel.validationErrors = []; // No validation errors
      component._model = testModel;
      component._field = 'date';
      component.isViewOnly = false;

      detectChangesOf(fixture);
      const inputElement = fixture.debugElement.query(By.css('input'));

      expect(inputElement.nativeElement.hasAttribute('aria-invalid')).toBe(false);
      expect(
        fixture.debugElement.query(By.css('.dd-control')).nativeElement.classList
      ).not.toContain('is-invalid');
    });

    it('should show required indicator when field is required', () => {
      const testModel = new MockModel().init({ requiredDate: '2023-01-01' });

      component._model = testModel;
      component._field = 'requiredDate';
      component._label = 'Required Field';
      component._isRequired = true;
      component.showLabel = true;

      detectChangesOf(fixture);
      const requiredSpan = fixture.debugElement.query(By.css('span'));

      expect(requiredSpan).toBeTruthy();
      expect(requiredSpan.nativeElement.textContent.trim()).toBe('*');
    });

    it('should not show required indicator when field is not required', () => {
      const testModel = new MockModel().init({ date: '2023-01-01' });

      component._model = testModel;
      component._field = 'date';
      component._label = 'Optional Field';
      component._isRequired = false;
      component.showLabel = true;

      detectChangesOf(fixture);
      const requiredSpan = fixture.debugElement.query(By.css('.dd-required'));

      expect(requiredSpan).toBeFalsy();
    });

    it('should set correct input attributes', () => {
      const testModel = new MockModel().init({ date: '2023-01-01' });

      component._model = testModel;
      component._field = 'date';
      component._placeholder = 'Enter date';
      component._title = 'Date field';
      component.inputClass = 'custom-input';
      component.disabled = false;
      component.isViewOnly = false;
      component.random = 'test123';

      detectChangesOf(fixture);
      const inputElement = fixture.debugElement.query(By.css('input'));
      const input = inputElement.nativeElement;

      expect(input.id).toBe('date_test123');
      expect(input.name).toBe('date_test123');
      expect(input.placeholder).toBe('Enter date');
      expect(input.title).toBe('Date field');
      expect(input.className).toContain('custom-input');
      expect(input.disabled).toBe(false);
      expect(input.type).toBe('text');
    });

    it('should disable input when disabled is true', () => {
      const testModel = new MockModel().init({ date: '2023-01-01' });

      component._model = testModel;
      component._field = 'date';
      component.disabled = true;
      component.isViewOnly = false;

      detectChangesOf(fixture);
      const inputElement = fixture.debugElement.query(By.css('input'));

      expect(inputElement.nativeElement.disabled).toBe(true);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle a null date in change method gracefully', () => {
      const testModel = new MockModel().init({ date: '' });

      component._model = testModel;
      component._field = 'date';

      expect(() => {
        component.change(null);
      }).toThrowError();
    });

    it('should handle undefined event in typeChange method', () => {
      const testModel = new MockModel().init({ date: '' });

      component._model = testModel;
      component._field = 'date';

      expect(() => {
        component.typeChange(undefined);
      }).toThrowError();
    });

    it('should handle null event in typeChange method', () => {
      const testModel = new MockModel().init({ date: '' });

      component._model = testModel;
      component._field = 'date';

      expect(() => {
        component.typeChange(null);
      }).toThrowError();
    });

    it('should handle event with null target in typeChange method', () => {
      const testModel = new MockModel().init({ date: '' });

      component._model = testModel;
      component._field = 'date';
      const event = { target: null };

      expect(() => {
        component.typeChange(event as any);
      }).toThrowError();
    });

    it('should handle empty field name', () => {
      const testModel = new MockModel().init({ date: '2023-01-01' });

      component._field = '';
      component.model = testModel;

      expect(component._field).toBe('');
    });

    it('should handle model without fields property', () => {
      const emptyModel = new BaseModel();

      component._field = 'nonexistent';
      component.model = emptyModel;

      // Should not call helper methods when fields don't exist
      expect(mockHelperService.getTitle).not.toHaveBeenCalled();
    });

    it('should handle model without validationRules property', () => {
      const emptyModel = new BaseModel();

      component._field = 'nonexistent';
      component.model = emptyModel;

      // Should not call isRequired when validationRules don't exist
      expect(mockHelperService.isRequired).not.toHaveBeenCalled();
    });

    it('should maintain selectedValue when model is updated without field value', () => {
      component.selectedValue = 'existing-value';
      const testModel = new MockModel().init({});

      component._field = 'date';
      component.model = testModel;

      component.ngOnInit();

      expect(component.selectedValue).toBe('existing-value');
    });

    it('should work with different date formats in change method', () => {
      const testModel = new MockModel().init({ date: '' });

      component._model = testModel;
      component._field = 'date';
      const dateStruct: DateStructInterface = { year: 2023, month: 12, day: 31 };

      component.change(dateStruct);

      expect(component.selectedValue).toBe('2023-12-31');
    });

    it('should handle very long field names', () => {
      const longFieldName = 'a'.repeat(100);

      component.field = longFieldName;

      expect(component._field).toBe(longFieldName);
    });

    it('should handle special characters in field names', () => {
      const specialFieldName = 'field-with_special.chars$123';

      component.field = specialFieldName;

      expect(component._field).toBe(specialFieldName);
    });
  });
  describe('min and max', () => {
    let testModel: MockModel;
    let changed: ReturnType<typeof vi.fn>;
    const input = (): HTMLInputElement => fixture.nativeElement.querySelector('input');
    const openCalendar = (): void => {
      component.open();
      fixture.detectChanges();
    };
    const calendarDay = (iso: string): HTMLElement =>
      document.querySelector(`.dd-calendar-day[data-date="${iso}"]`);
    const render = (inputs: Record<string, unknown>): void => {
      Object.entries(inputs).forEach(([key, value]) => fixture.componentRef.setInput(key, value));
      fixture.detectChanges();
    };
    const type = (value: string): void => {
      input().value = value;
      input().dispatchEvent(new Event('change'));
      fixture.detectChanges();
    };
    const pick = (year: number, month: number, day: number): void => {
      component.selectDate(
        `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      );
      fixture.detectChanges();
    };

    beforeEach(() => {
      testModel = new MockModel().init({ date: '2024-06-15' });
      changed = vi.fn();
      component.changed.subscribe(changed);
      vi.spyOn(console, 'warn').mockReturnValue(undefined);
      render({ field: 'date', model: testModel });
    });

    it('should not restrict anything without min and max', () => {
      expect(component.minDate).toBeNull();
      expect(component.maxDate).toBeNull();

      type('1900-01-01');

      expect(testModel.date).toBe('1900-01-01');

      pick(2999, 12, 31);

      expect(testModel.date).toBe('2999-12-31');
      expect(testModel.validationErrors).toEqual([]);
    });

    it.each([null, undefined, ''])('should not restrict anything with %j limits', (limit) => {
      render({ min: limit, max: limit });

      expect(component.minDate).toBeNull();
      expect(component.maxDate).toBeNull();

      type('1900-01-01');

      expect(testModel.date).toBe('1900-01-01');
    });

    it('should pass string limits to the calendar in the given format', () => {
      testModel.date = '15.02.2024';
      render({ format: 'DD.MM.YYYY', min: '01.02.2024', max: '29.02.2024' });

      expect(component.minDate).toEqual({ year: 2024, month: 2, day: 1 });
      expect(component.maxDate).toEqual({ year: 2024, month: 2, day: 29 });
      expect(component.minIso).toBe('2024-02-01');
      expect(component.maxIso).toBe('2024-02-29');

      openCalendar();

      expect(calendarDay('2024-01-31').getAttribute('aria-disabled')).toBe('true');
      expect(calendarDay('2024-02-01').hasAttribute('aria-disabled')).toBe(false);
      expect(calendarDay('2024-02-29').hasAttribute('aria-disabled')).toBe(false);
      expect(calendarDay('2024-03-01').getAttribute('aria-disabled')).toBe('true');
      expect(calendarDay('2024-02-15').getAttribute('aria-selected')).toBe('true');
    });

    it('should accept Date limits', () => {
      render({ min: new Date(2024, 0, 1), max: new Date(2024, 11, 31, 23, 59) });

      expect(component.minDate).toEqual({ year: 2024, month: 1, day: 1 });
      expect(component.maxDate).toEqual({ year: 2024, month: 12, day: 31 });
    });

    it('should work with a callable moment factory', () => {
      render({
        moment: (moment as unknown as { default: typeof moment }).default,
        min: '2024-01-01'
      });

      expect(component.minDate).toEqual({ year: 2024, month: 1, day: 1 });
    });

    it('should ignore an invalid limit with a warning', () => {
      render({ min: '2024-13-45', max: 'tomorrow' });

      expect(component.minDate).toBeNull();
      expect(component.maxDate).toBeNull();
      expect(console.warn).toHaveBeenCalledWith(
        'Invalid min date: "2024-13-45", the min limit is ignored.'
      );
      expect(console.warn).toHaveBeenCalledWith(
        'Invalid max date: "tomorrow", the max limit is ignored.'
      );

      type('1900-01-01');

      expect(testModel.date).toBe('1900-01-01');
    });

    describe('with both limits', () => {
      beforeEach(() => {
        render({ min: '2024-01-10', max: '2024-01-20' });
      });

      it.each(['2024-01-10', '2024-01-15', '2024-01-20'])(
        'should accept the typed value %s',
        (value) => {
          type(value);

          expect(testModel.date).toBe(value);
          expect(input().hasAttribute('aria-invalid')).toBe(false);
        }
      );

      it.each([
        [2024, 1, 10, '2024-01-10'],
        [2024, 1, 20, '2024-01-20']
      ])('should accept the picked boundary %i-%i-%i', (year, month, day, expected) => {
        pick(year, month, day);

        expect(testModel.date).toBe(expected);
        expect(changed).toHaveBeenCalledExactlyOnceWith(testModel);
      });

      it.each(['2024-01-09', '2024-01-21', '2023-12-31', '2025-01-15'])(
        'should reject the typed value %s and mark the field invalid',
        (value) => {
          type(value);

          expect(testModel.date).toBe('2024-06-15');
          expect(testModel.validationErrors).toEqual(['date']);
          expect(input().getAttribute('aria-invalid')).toBe('true');
        }
      );

      it('should reject a picked date outside of the range without emitting', () => {
        pick(2024, 1, 9);

        expect(testModel.date).toBe('2024-06-15');
        expect(testModel.validationErrors).toEqual(['date']);
        expect(changed).not.toHaveBeenCalled();

        pick(2024, 1, 21);

        expect(testModel.validationErrors).toEqual(['date']);
      });

      it('should clear the range error when a value in range follows', () => {
        type('2024-01-01');

        expect(input().getAttribute('aria-invalid')).toBe('true');

        type('2024-01-12');

        expect(testModel.date).toBe('2024-01-12');
        expect(testModel.validationErrors).toEqual([]);
        expect(input().hasAttribute('aria-invalid')).toBe(false);
      });

      it('should not fail when the range error was already removed by the validator', () => {
        type('2024-01-01');
        testModel.validationErrors = [];

        type('2024-01-12');

        expect(testModel.date).toBe('2024-01-12');
        expect(testModel.validationErrors).toEqual([]);
      });

      it('should keep the error of other validation untouched for a value in range', () => {
        testModel.validationErrors = ['date'];

        type('2024-01-12');

        expect(testModel.validationErrors).toEqual(['date']);
      });

      it('should leave an unparsable value to the validator', () => {
        type('not a date');

        expect(testModel.date).toBe('not a date');
        expect(testModel.validationErrors).toEqual([]);
      });
    });

    it('should only restrict the past with only min', () => {
      render({ min: '2024-01-10' });

      expect(component.maxDate).toBeNull();

      type('2024-01-09');

      expect(testModel.date).toBe('2024-06-15');

      type('2999-01-01');

      expect(testModel.date).toBe('2999-01-01');
    });

    it('should only restrict the future with only max', () => {
      render({ max: '2024-01-20' });

      expect(component.minDate).toBeNull();

      type('2024-01-21');

      expect(testModel.date).toBe('2024-06-15');

      type('1900-01-01');

      expect(testModel.date).toBe('1900-01-01');
    });

    it('should follow min and max changes after init', () => {
      render({ min: '2024-01-10', max: '2024-01-20' });
      type('2024-02-01');

      expect(testModel.date).toBe('2024-06-15');

      render({ max: '2024-02-28' });

      expect(component.maxIso).toBe('2024-02-28');

      type('2024-02-01');

      expect(testModel.date).toBe('2024-02-01');

      render({ min: null, max: null });
      type('1999-01-01');

      expect(testModel.date).toBe('1999-01-01');
      expect(component.minIso).toBeNull();
    });

    it('should not recalculate the range for other input changes', () => {
      render({ min: '2024-01-10' });
      const minDate = component.minDate;

      render({ disabled: true });

      expect(component.minDate).toBe(minDate);
    });
  });

  describe('form field skeleton', () => {
    const FIELD = 'date';
    const buildModel = (options: {
      errors: Array<string>;
      help?: string;
      message?: string;
    }): BaseModel => {
      const model = new MockModel().init({ date: '2024-01-01' });

      model.fields = {
        date: { title: 'Dátum', label: 'Dátum', placeholder: '', help: options.help }
      };

      model.validationErrors = options.errors;
      model.getFieldErrorMessage = options.message ? () => options.message : undefined;

      return model;
    };
    const query = (selector: string): HTMLElement => fixture.nativeElement.querySelector(selector);
    const render = (extra: Record<string, unknown> = {}): void => {
      Object.entries({ field: FIELD, model: buildModel({ errors: [] }), ...extra }).forEach(
        ([key, value]) => fixture.componentRef.setInput(key, value)
      );
      fixture.detectChanges();
    };
    const describedBy = (): Array<string> =>
      (query('input').getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);

    it('should render the label above the .dd-control without a colon', () => {
      mockHelperService.isRequired.mockReturnValue(true);
      render({});

      expect(query('.dd-field > .dd-field-label-row > label.form-label')).not.toBeNull();
      expect(query('label').textContent).not.toContain(':');
      expect(query('.dd-field-control .dd-control input')).not.toBeNull();
      expect(query('.dd-required').getAttribute('aria-hidden')).toBe('true');
    });

    it('should render no label row without a label', () => {
      render({ showLabel: false });

      expect(query('label')).toBeNull();
      expect(query('.dd-field-label-row')).toBeNull();
    });

    it('should render the help of the model and let helpText override it', () => {
      render({ model: buildModel({ errors: [], help: 'Súgó a modellből' }) });

      expect(query('.form-text').textContent.trim()).toBe('Súgó a modellből');
      expect(describedBy()).toEqual([query('.form-text').id]);

      fixture.componentRef.setInput('helpText', 'Súgó a sablonból');
      fixture.detectChanges();

      expect(query('.form-text').textContent.trim()).toBe('Súgó a sablonból');
    });

    it('should render the error message with the suggestion and the aria attributes', () => {
      render({
        model: buildModel({ errors: [FIELD], message: 'Hibás érték.' }),
        errorSuggestion: 'Javítsd ki.'
      });
      const error = query('.invalid-feedback.d-flex');

      expect(error.querySelector('span').textContent).toBe('Hibás érték. Javítsd ki.');
      expect(error.querySelector('fa-icon').getAttribute('aria-hidden')).toBe('true');
      expect(query('.dd-control').classList).toContain('is-invalid');
      expect(query('input').getAttribute('aria-invalid')).toBe('true');
      expect(describedBy()).toEqual([error.id]);

      fixture.componentRef.setInput('errorText', 'Saját üzenet');
      fixture.detectChanges();

      expect(query('.invalid-feedback span').textContent).toBe('Saját üzenet Javítsd ki.');
    });

    it('should only mark the border when the model has no message', () => {
      render({ model: buildModel({ errors: [FIELD] }) });

      expect(query('.invalid-feedback')).toBeNull();
      expect(query('.dd-control').classList).toContain('is-invalid');
    });

    it('should render nothing about errors and help for a valid field', () => {
      render({ errorText: 'Nem látszhat' });

      expect(query('.invalid-feedback')).toBeNull();
      expect(query('.form-text')).toBeNull();
      expect(query('input').hasAttribute('aria-invalid')).toBe(false);
      expect(query('input').hasAttribute('aria-describedby')).toBe(false);
    });

    it('should render the size, the layout and the disabled state', () => {
      render({ size: 'sm', layout: 'inline', disabled: true });

      expect(query('.dd-control').classList).toContain('dd-control-sm');
      expect(query('.dd-control').classList).toContain('is-disabled');
      expect(query('.dd-field').classList).toContain('dd-field-inline');
    });

    it('should keep the label, the help and the error in the label column of the inline layout', () => {
      render({
        model: buildModel({ errors: [FIELD], message: 'Hibás dátum.' }),
        layout: 'inline',
        helpText: 'Súgó'
      });
      const wrapper = query('.dd-field-inline');
      const column = wrapper.querySelector(':scope > .dd-field-label-col');

      expect(wrapper.children.length).toBe(2);
      expect(wrapper.children[0]).toBe(column);
      expect(wrapper.children[1].matches('.dd-field-block.dd-field-control')).toBe(true);
      expect(Array.from(column.children).map((child) => child.classList[0])).toEqual([
        'dd-field-label-row',
        'form-text',
        'invalid-feedback'
      ]);
      expect(describedBy()).toEqual([
        column.querySelector('.form-text').id,
        column.querySelector('.invalid-feedback').id
      ]);
    });

    it('should render the help and the error after the control in the stacked layout', () => {
      render({ model: buildModel({ errors: [FIELD], message: 'Hibás dátum.' }), helpText: 'Súgó' });

      expect(query('.dd-field-label-col')).toBeNull();
      expect(
        Array.from(query('.dd-field').children).map((child) =>
          ['dd-field-label-row', 'dd-field-block', 'form-text', 'invalid-feedback'].find((name) =>
            child.classList.contains(name)
          )
        )
      ).toEqual(['dd-field-label-row', 'dd-field-block', 'form-text', 'invalid-feedback']);
    });

    it('should apply the overridden legacy classes', () => {
      render({ wrapperClass: 'my-wrapper', labelClass: 'my-label', inputBlockClass: 'my-block' });

      expect(query('.my-wrapper label.my-label')).not.toBeNull();
      expect(query('.my-wrapper .my-block .dd-control')).not.toBeNull();
    });

    it('should render the calendar icon as a button suffix inside the control', () => {
      render({});

      expect(
        query('.dd-control > button.dd-control-icon fa-icon').getAttribute('aria-hidden')
      ).toBe('true');
    });

    it('should not render the calendar icon when showIcon is false', () => {
      render({ showIcon: false });

      expect(query('.dd-control-icon')).toBeNull();
    });
  });
  describe('calendar panel', () => {
    let testModel: MockModel;
    let changed: ReturnType<typeof vi.fn>;
    const input = (): HTMLInputElement => fixture.nativeElement.querySelector('input');
    const iconButton = (): HTMLButtonElement =>
      fixture.nativeElement.querySelector('button.dd-control-icon');
    const pane = (): HTMLElement | null => document.querySelector('.cdk-overlay-pane');
    const day = (iso: string): HTMLElement =>
      document.querySelector(`.dd-calendar-day[data-date="${iso}"]`);
    const grid = (): HTMLElement => document.querySelector('.dd-calendar-grid');
    const render = (inputs: Record<string, unknown> = {}): void => {
      Object.entries({ field: 'date', model: testModel, ...inputs }).forEach(([key, value]) =>
        fixture.componentRef.setInput(key, value)
      );
      fixture.detectChanges();
    };
    const key = (
      target: Element,
      eventKey: string,
      init: KeyboardEventInit = {}
    ): KeyboardEvent => {
      const event = new KeyboardEvent('keydown', {
        key: eventKey,
        bubbles: true,
        cancelable: true,
        ...init
      });

      target.dispatchEvent(event);
      fixture.detectChanges();

      return event;
    };
    const openByClick = (): void => {
      input().click();
      fixture.detectChanges();
    };

    beforeEach(() => {
      vi.setSystemTime(new Date(2026, 10, 9, 10, 30));
      testModel = new MockModel().init({ date: '' });
      changed = vi.fn();
      component.changed.subscribe(changed);
      mockHelperService.getLabel.mockReturnValue('Megjelenés');
    });

    it('should open the calendar in a .cdk-overlay-pane dialog on a click of the field', () => {
      render();

      expect(pane()).toBeNull();
      expect(input().getAttribute('role')).toBe('combobox');
      expect(input().getAttribute('aria-haspopup')).toBe('dialog');
      expect(input().getAttribute('aria-expanded')).toBe('false');
      expect(input().hasAttribute('aria-controls')).toBe(false);

      openByClick();

      expect(pane().classList).toContain('dd-picker-panel');
      expect(pane().getAttribute('role')).toBe('dialog');
      expect(pane().getAttribute('aria-modal')).toBe('false');
      expect(pane().getAttribute('aria-label')).toBe('Dátum választása: Megjelenés');
      expect(pane().id).toBe(component.panelId);
      expect(pane().querySelector('dd-calendar-panel')).not.toBeNull();
      expect(component.isOpen).toBe(true);
      expect(input().getAttribute('aria-expanded')).toBe('true');
      expect(input().getAttribute('aria-controls')).toBe(component.panelId);
      expect(fixture.nativeElement.querySelector('.dd-control').classList).toContain('is-open');
    });

    it('should name the panel without a field label', () => {
      mockHelperService.getLabel.mockReturnValue('');
      render();
      openByClick();

      expect(pane().getAttribute('aria-label')).toBe('Dátum választása');
    });

    it('should pick the 10th with Enter, emit once, close and focus the field', () => {
      render();
      openByClick();

      // the focus is on today's day (nothing is selected yet)
      expect(document.activeElement).toBe(day('2026-11-09'));
      expect(day('2026-11-09').getAttribute('aria-current')).toBe('date');

      key(grid(), 'ArrowRight');

      expect(document.activeElement).toBe(day('2026-11-10'));

      key(grid(), 'Enter');

      expect(testModel.date).toBe('2026-11-10');
      expect(input().value).toBe('2026-11-10');
      expect(changed).toHaveBeenCalledExactlyOnceWith(testModel);
      expect(pane()).toBeNull();
      expect(document.activeElement).toBe(input());
      expect(input().getAttribute('aria-expanded')).toBe('false');
    });

    it('should focus the selected day when the panel opens', () => {
      testModel.date = '2026-12-24';
      render();
      openByClick();

      expect(document.activeElement).toBe(day('2026-12-24'));
      expect(day('2026-12-24').getAttribute('aria-selected')).toBe('true');
      expect(document.querySelector('.dd-calendar-title').textContent.trim()).toBe(
        '2026. december'
      );
    });

    it('should open with Alt+ArrowDown only', () => {
      render();

      expect(key(input(), 'ArrowDown').defaultPrevented).toBe(false);
      expect(pane()).toBeNull();
      const event = key(input(), 'ArrowDown', { altKey: true });

      expect(event.defaultPrevented).toBe(true);
      expect(pane()).not.toBeNull();

      // a second Alt+ArrowDown keeps the open panel
      key(input(), 'ArrowDown', { altKey: true });

      expect(document.querySelectorAll('.cdk-overlay-pane').length).toBe(1);
    });

    it('should toggle the panel with the calendar icon button', () => {
      render();
      iconButton().click();
      fixture.detectChanges();

      expect(pane()).not.toBeNull();
      expect(iconButton().getAttribute('aria-expanded')).toBe('true');
      expect(iconButton().getAttribute('aria-controls')).toBe(component.panelId);

      iconButton().click();
      fixture.detectChanges();

      expect(pane()).toBeNull();
      expect(iconButton().getAttribute('aria-expanded')).toBe('false');
    });

    it('should keep the panel open on a click of the field, so typing stays possible', () => {
      render();
      openByClick();
      openByClick();

      expect(pane()).not.toBeNull();

      input().value = '2026-11-20';
      input().dispatchEvent(new Event('change'));
      fixture.detectChanges();

      expect(testModel.date).toBe('2026-11-20');
      expect(day('2026-11-20').getAttribute('aria-selected')).toBe('true');
    });

    it('should close only the panel on Escape in the field, not a dialog around it', () => {
      const outer = vi.fn();

      document.addEventListener('keydown', outer);
      render();

      // closed: Escape is left to the page
      expect(key(input(), 'Escape').defaultPrevented).toBe(false);
      expect(outer).toHaveBeenCalledTimes(1);

      openByClick();
      input().focus();
      const event = key(input(), 'Escape');

      expect(event.defaultPrevented).toBe(true);
      expect(outer).toHaveBeenCalledTimes(1);
      expect(pane()).toBeNull();
      expect(document.activeElement).toBe(input());
      document.removeEventListener('keydown', outer);
    });

    it('should close on Escape in the panel and give the focus back to the field', () => {
      const outer = vi.fn();

      render();
      openByClick();
      document.addEventListener('keydown', outer);
      const event = key(document.activeElement, 'Escape');

      expect(event.defaultPrevented).toBe(true);
      expect(outer).not.toHaveBeenCalled();
      expect(pane()).toBeNull();
      expect(document.activeElement).toBe(input());
      expect(testModel.date).toBe('');
      expect(changed).not.toHaveBeenCalled();
      document.removeEventListener('keydown', outer);
    });

    it('should close on an outside click without taking the focus from the clicked control', () => {
      const other = document.createElement('input');

      document.body.appendChild(other);
      render();
      openByClick();
      other.focus();
      other.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      other.click();
      fixture.detectChanges();

      expect(pane()).toBeNull();
      expect(component.isOpen).toBe(false);
      expect(document.activeElement).toBe(other);
      other.remove();
    });

    it('should not open when disabled or view only', () => {
      render({ disabled: true });
      component.open();
      key(input(), 'ArrowDown', { altKey: true });

      expect(pane()).toBeNull();
      expect(iconButton()).toBeNull();

      render({ disabled: false, isViewOnly: true });
      component.open();
      component.toggle();

      expect(pane()).toBeNull();
    });

    it('should remove the overlay when the component is destroyed', () => {
      render();
      openByClick();

      expect(pane()).not.toBeNull();

      fixture.destroy();

      expect(pane()).toBeNull();
    });

    it('should not throw without a model and a field', () => {
      fixture.componentRef.setInput('model', null);
      fixture.detectChanges();

      expect(() => {
        openByClick();
        key(grid(), 'Enter');
        component.close();
        component.close();
      }).not.toThrow();
      expect(pane()).toBeNull();
    });

    it('should start the week on Sunday with weekStart=0', () => {
      render({ weekStart: 0 });
      openByClick();
      const headers = Array.from(document.querySelectorAll('[role="columnheader"] abbr')).map(
        (abbr) => abbr.textContent.trim()
      );

      expect(headers).toEqual(['V', 'H', 'K', 'Sze', 'Cs', 'P', 'Szo']);
    });

    it('should not select a day outside of min and max', () => {
      render({ min: '2026-11-05' });
      openByClick();
      day('2026-11-04').click();
      fixture.detectChanges();

      expect(day('2026-11-04').getAttribute('aria-disabled')).toBe('true');
      expect(testModel.date).toBe('');
      expect(changed).not.toHaveBeenCalled();
      expect(pane()).not.toBeNull();
    });

    it('should copy the closest data-bs-theme of the field to the overlay pane', () => {
      fixture.nativeElement.setAttribute('data-bs-theme', 'dark');
      render();
      openByClick();

      expect(pane().getAttribute('data-bs-theme')).toBe('dark');
    });

    it('should not open before the view is rendered', () => {
      component.control = undefined;
      component.open();

      expect(pane()).toBeNull();
    });
  });

  describe('typed values', () => {
    let testModel: MockModel;
    const input = (): HTMLInputElement => fixture.nativeElement.querySelector('input');
    const type = (value: string): void => {
      input().value = value;
      input().dispatchEvent(new Event('change'));
      fixture.detectChanges();
    };

    beforeEach(() => {
      testModel = new MockModel().init({ date: '2026-11-10' });
      // like the iso_date rule: an unparsable text is invalid
      mockHelperService.validateField.mockImplementation((model, field) => {
        const isValid = /^\d{4}-\d{2}-\d{2}$/.test(String(model[field]));

        if (!isValid && !model.validationErrors.includes(field)) {
          model.validationErrors.push(field);
        }

        if (isValid && model.validationErrors.includes(field)) {
          model.validationErrors.splice(model.validationErrors.indexOf(field), 1);
        }

        return isValid;
      });
      fixture.componentRef.setInput('field', 'date');
      fixture.componentRef.setInput('model', testModel);
      fixture.componentRef.setInput('min', '2026-11-05');
      fixture.detectChanges();
    });

    it('should not write a date before min, and mark the field invalid', () => {
      type('2026-11-01');

      expect(testModel.date).toBe('2026-11-10');
      expect(testModel.validationErrors).toEqual(['date']);
      expect(fixture.nativeElement.querySelector('.dd-control').classList).toContain('is-invalid');
      expect(input().getAttribute('aria-invalid')).toBe('true');
    });

    it('should let the validation rules mark an invalid text', () => {
      type('abc');

      expect(testModel.validationErrors).toEqual(['date']);
      expect(fixture.nativeElement.querySelector('.dd-control').classList).toContain('is-invalid');

      type('2026-11-12');

      expect(testModel.date).toBe('2026-11-12');
      expect(testModel.validationErrors).toEqual([]);
    });

    it('should not validate a field without validation rules', () => {
      testModel.validationRules = {};
      mockHelperService.validateField.mockClear();
      type('abc');

      expect(mockHelperService.validateField).not.toHaveBeenCalled();
    });
  });

  describe('withTime mode', () => {
    interface TimedModel extends MockModel {
      time: string;
    }
    let testModel: TimedModel;
    let changed: ReturnType<typeof vi.fn>;
    const input = (): HTMLInputElement => fixture.nativeElement.querySelector('input');
    const pane = (): HTMLElement | null => document.querySelector('.cdk-overlay-pane');
    const chip = (label: string): HTMLButtonElement =>
      Array.from(document.querySelectorAll<HTMLButtonElement>('.dd-picker-chip')).find(
        (button) => button.textContent.trim() === label
      );
    const footerButton = (label: string): HTMLButtonElement =>
      Array.from(document.querySelectorAll<HTMLButtonElement>('.dd-picker-footer button')).find(
        (button) => button.textContent.trim() === label
      );
    const fields = (): Array<HTMLInputElement> =>
      Array.from(document.querySelectorAll('.dd-picker-fields input'));
    const render = (inputs: Record<string, unknown> = {}): void => {
      Object.entries({
        field: 'date',
        model: testModel,
        withTime: true,
        timeField: 'time',
        ...inputs
      }).forEach(([name, value]) => fixture.componentRef.setInput(name, value));
      fixture.detectChanges();
    };
    const open = (): void => {
      input().click();
      fixture.detectChanges();
    };
    const click = (element: HTMLElement): void => {
      element.click();
      fixture.detectChanges();
    };
    const typeIn = (field: HTMLInputElement, value: string): void => {
      field.value = value;
      field.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };

    beforeEach(() => {
      // a Monday
      vi.setSystemTime(new Date(2026, 10, 9, 10, 30));
      testModel = new MockModel().init({ date: '2026-11-20' }) as TimedModel;
      testModel.time = '14:00';
      changed = vi.fn();
      component.changed.subscribe(changed);
    });

    it('should show the date and the time in the field', () => {
      render();

      expect(input().value).toBe('2026-11-20 14:00');

      testModel.time = '';
      detectChangesOf(fixture);

      expect(input().value).toBe('2026-11-20');
    });

    it('should show the time without a date and read a missing time as empty', () => {
      testModel.date = undefined;
      render();

      expect(input().value).toBe(' 14:00');

      testModel.time = undefined;

      expect(component.timeValue).toBe('');
    });

    it('should render the quick picks, the date and time fields and the footer', () => {
      render();
      open();
      const labels = Array.from(document.querySelectorAll('.dd-picker-chip')).map((button) =>
        button.textContent.trim()
      );

      expect(labels).toEqual(['Most', 'Holnap 9:00', 'Hétfő 9:00', 'Egyéni']);
      expect(document.querySelector('.dd-picker-chips').getAttribute('role')).toBe('group');
      expect(fields().map((field) => field.value)).toEqual(['2026-11-20', '14:00']);
      expect(
        Array.from(document.querySelectorAll('.dd-picker-fields label')).map((label) =>
          label.textContent.trim()
        )
      ).toEqual(['Dátum', 'Idő']);
      expect(footerButton('Mégse')).toBeDefined();
      expect(footerButton('Alkalmaz')).toBeDefined();
      expect(document.querySelector('.dd-picker-info')).not.toBeNull();
    });

    it('should write tomorrow and 09:00 with the "Holnap 9:00" quick pick', () => {
      render();
      open();
      click(chip('Holnap 9:00'));

      expect(chip('Holnap 9:00').getAttribute('aria-pressed')).toBe('true');
      expect(chip('Most').getAttribute('aria-pressed')).toBe('false');
      expect(fields().map((field) => field.value)).toEqual(['2026-11-10', '09:00']);
      expect(testModel.date).toBe('2026-11-20');

      click(footerButton('Alkalmaz'));

      expect(testModel.date).toBe('2026-11-10');
      expect(testModel.time).toBe('09:00');
      expect(changed).toHaveBeenCalledExactlyOnceWith(testModel);
      expect(pane()).toBeNull();
      expect(document.activeElement).toBe(input());
    });

    it('should take now with "Most" and the next Monday with "Hétfő 9:00"', () => {
      render();
      open();
      click(chip('Most'));

      expect(fields().map((field) => field.value)).toEqual(['2026-11-09', '10:30']);

      click(chip('Hétfő 9:00'));

      expect(fields().map((field) => field.value)).toEqual(['2026-11-16', '09:00']);
    });

    it('should keep the values and focus the date field with "Egyéni"', () => {
      render();
      open();
      click(chip('Egyéni'));

      expect(chip('Egyéni').getAttribute('aria-pressed')).toBe('true');
      expect(fields().map((field) => field.value)).toEqual(['2026-11-20', '14:00']);
      expect(document.activeElement).toBe(fields()[0]);
    });

    it('should keep a picked day in the panel until it is applied with Enter', () => {
      render();
      open();
      click(document.querySelector('[data-date="2026-11-25"]'));

      expect(pane()).not.toBeNull();
      expect(testModel.date).toBe('2026-11-20');
      expect(fields()[0].value).toBe('2026-11-25');

      typeIn(fields()[1], '08:15');
      const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });

      fields()[1].dispatchEvent(enter);
      fixture.detectChanges();

      expect(enter.defaultPrevented).toBe(true);
      expect(testModel.date).toBe('2026-11-25');
      expect(testModel.time).toBe('08:15');
      expect(changed).toHaveBeenCalledTimes(1);
      expect(pane()).toBeNull();
    });

    it('should apply a typed date of the panel', () => {
      render();
      open();
      typeIn(fields()[0], '2026-12-01');

      expect(document.querySelector('[data-date="2026-12-01"]').getAttribute('aria-selected')).toBe(
        'true'
      );

      fields()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
      click(footerButton('Alkalmaz'));

      expect(testModel.date).toBe('2026-12-01');
      expect(testModel.time).toBe('14:00');
    });

    it('should not apply an invalid date or time', () => {
      render({ max: '2026-12-31' });
      open();
      typeIn(fields()[1], '25:00');
      click(footerButton('Alkalmaz'));

      expect(fields()[1].getAttribute('aria-invalid')).toBe('true');
      expect(pane()).not.toBeNull();

      typeIn(fields()[1], '');
      typeIn(fields()[0], '2027-01-01');
      click(footerButton('Alkalmaz'));

      expect(fields()[0].getAttribute('aria-invalid')).toBe('true');
      expect(fields()[1].hasAttribute('aria-invalid')).toBe(false);

      typeIn(fields()[0], 'abc');
      click(footerButton('Alkalmaz'));

      expect(fields()[0].getAttribute('aria-invalid')).toBe('true');
      expect(testModel.date).toBe('2026-11-20');
      expect(changed).not.toHaveBeenCalled();
    });

    it('should cancel with "Mégse" and with Escape', () => {
      render();
      open();
      click(chip('Holnap 9:00'));
      click(footerButton('Mégse'));

      expect(pane()).toBeNull();
      expect(testModel.date).toBe('2026-11-20');

      open();
      document.activeElement.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
      );
      fixture.detectChanges();

      expect(pane()).toBeNull();
      expect(testModel.time).toBe('14:00');
      expect(changed).not.toHaveBeenCalled();
    });

    it('should use the given quick picks and footer label', () => {
      render({
        quickPicks: [{ label: 'Karácsony', date: '2026-12-24', time: '18:00' }],
        applyLabel: 'Időzítés',
        cancelLabel: 'Vissza'
      });
      open();
      click(chip('Karácsony'));
      click(footerButton('Időzítés'));

      expect(footerButton('Vissza')).toBeUndefined();
      expect(testModel.date).toBe('2026-12-24');
      expect(testModel.time).toBe('18:00');
    });

    it('should keep the time of the panel for a quick pick without time', () => {
      render({ quickPicks: [{ label: 'Szilveszter', date: () => '2026-12-31' }] });
      open();
      click(chip('Szilveszter'));

      expect(fields().map((field) => field.value)).toEqual(['2026-12-31', '14:00']);
    });

    it('should render no chips for an empty quick pick list', () => {
      render({ quickPicks: [] });
      open();

      expect(document.querySelector('.dd-picker-chips')).toBeNull();
    });

    it('should not write a date out of range applied in the panel', () => {
      render({ min: '2026-11-05' });
      component.onPanelApply({ date: '2026-11-01', time: '09:00' });

      expect(testModel.date).toBe('2026-11-20');
      expect(testModel.validationErrors).toEqual(['date']);
      expect(changed).not.toHaveBeenCalled();
    });

    it('should validate the time field when it has validation rules', () => {
      testModel.validationRules = { ...testModel.validationRules, time: ['required'] };
      mockHelperService.validateField.mockImplementation((model, field) => field !== 'time');
      render();
      component.onPanelApply({ date: '2026-11-21', time: '' });

      expect(mockHelperService.validateField).toHaveBeenCalledWith(testModel, 'time');
      expect(changed).not.toHaveBeenCalled();
    });

    it('should write the date without a time field', () => {
      render({ timeField: '' });
      component.onPanelApply({ date: '2026-11-21', time: '09:00' });

      expect(testModel.date).toBe('2026-11-21');
      expect(testModel.time).toBe('14:00');
      expect(changed).toHaveBeenCalledTimes(1);
    });

    it('should split a typed "<date> <time>"', () => {
      render();
      input().value = ' 2026-11-30  07:45 ';
      input().dispatchEvent(new Event('change'));

      expect(testModel.date).toBe('2026-11-30');
      expect(testModel.time).toBe('07:45');

      input().value = '2026-12-01';
      input().dispatchEvent(new Event('change'));

      expect(testModel.date).toBe('2026-12-01');
      expect(testModel.time).toBe('');

      fixture.componentRef.setInput('timeField', '');
      input().value = '2026-12-02 10:00';
      input().dispatchEvent(new Event('change'));

      expect(testModel.date).toBe('2026-12-02');
      expect(testModel.time).toBe('');
    });
  });

  describe('selectDate', () => {
    it('should write a date and an empty value', () => {
      const testModel = new MockModel().init({ date: '2026-11-10' });
      const changed = vi.fn();

      component.changed.subscribe(changed);
      component._field = 'date';
      component.model = testModel;

      component.selectDate('2026-11-11');

      expect(testModel.date).toBe('2026-11-11');

      component.selectDate(null);

      expect(testModel.date).toBe('');
      expect(changed).toHaveBeenCalledTimes(2);
    });

    it('should give no calendar value for an empty or invalid model value', () => {
      const testModel = new MockModel().init({ date: '' });

      component._field = 'date';
      component.model = testModel;

      expect(component.calendarValue).toBeNull();

      testModel.date = 'abc';

      expect(component.calendarValue).toBeNull();

      testModel.date = 42 as unknown as string;

      expect(component.calendarValue).toBeNull();

      testModel.date = new Date(2026, 0, 2) as unknown as string;

      expect(component.calendarValue).toBe('2026-01-02');
      expect(component.timeValue).toBe('');
    });
  });
});
