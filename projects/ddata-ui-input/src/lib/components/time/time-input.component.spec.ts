// @ts-nocheck -- generated spec uses loosely typed mock models, events and private members
import { ElementRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DdataCoreModule, BaseModel } from '@netdjw/ddata-core';
import { DdataUiInputModule } from '../../ddata-ui-input.module';
import { DdataInputTimeComponent } from './time-input.component';
import { InputHelperService } from '../../services/input/helper/input-helper.service';

describe('DdataInputTimeComponent', () => {
  let component: DdataInputTimeComponent;
  let fixture: ComponentFixture<DdataInputTimeComponent>;
  let debugElement: any;
  let element: any;
  let helperServiceSpy: any;

  beforeEach(() => {
    const spy = {
      validateField: vi.fn().mockName('InputHelperService.validateField'),
      getTitle: vi.fn().mockName('InputHelperService.getTitle'),
      getLabel: vi.fn().mockName('InputHelperService.getLabel'),
      getPlaceholder: vi.fn().mockName('InputHelperService.getPlaceholder'),
      getPrepend: vi.fn().mockName('InputHelperService.getPrepend'),
      getAppend: vi.fn().mockName('InputHelperService.getAppend'),
      isRequired: vi.fn().mockName('InputHelperService.isRequired'),
      // the pure helpers of the real service, they do not use `this`
      getErrorText: InputHelperService.prototype.getErrorText,
      buildDescribedBy: InputHelperService.prototype.buildDescribedBy,
      randChars: vi.fn().mockName('InputHelperService.randChars')
    };

    TestBed.configureTestingModule({
      imports: [DdataUiInputModule],
      providers: [{ provide: InputHelperService, useValue: spy }]
    }).compileComponents();

    helperServiceSpy = TestBed.inject(InputHelperService) as any;
  });

  beforeEach(() => {
    DdataCoreModule.InjectorInstance = {
      get: (token: never) => TestBed.inject(token)
    };
    helperServiceSpy.randChars.mockReturnValue('random123');
    fixture = TestBed.createComponent(DdataInputTimeComponent);
    component = fixture.componentInstance;
    debugElement = fixture.debugElement;
    element = debugElement.nativeElement;

    // Setup default spy returns
    helperServiceSpy.getTitle.mockReturnValue('Test Title');
    helperServiceSpy.getLabel.mockReturnValue('Test Label');
    helperServiceSpy.getPlaceholder.mockReturnValue('Test Placeholder');
    helperServiceSpy.getPrepend.mockReturnValue('Prepend');
    helperServiceSpy.getAppend.mockReturnValue('Append');
    helperServiceSpy.isRequired.mockReturnValue(true);
    helperServiceSpy.validateField.mockReturnValue(true);
  });

  afterEach(() => {
    fixture.destroy();

    if (element && element.parentNode) {
      element.parentNode.removeChild(element);
    }
  });

  describe('Component Creation', () => {
    it('should be created', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with default values', () => {
      expect(component._field).toBe('');
      expect(component._title).toBe('');
      expect(component._label).toBe('');
      expect(component._placeholder).toBe('');
      expect(component._prepend).toBe('');
      expect(component._append).toBe('');
      expect(component._max).toBe('');
      expect(component._isRequired).toBe(false);
      expect(component.disabled).toBe(false);
      expect(component.isViewOnly).toBe(false);
      expect(component.type).toBe('text');
      expect(component.format).toBe(24);
      expect(component.autoFocus).toBe(false);
      expect(component.showLabel).toBe(true);
      expect(component.step).toBe(15);
      expect(component.quickPicks).toEqual(['08:00', '09:00', '12:00', '15:00', '18:00']);
      expect(component.min).toBeNull();
      expect(component.max).toBeNull();
    });

    it('should initialize random string from helper service', () => {
      expect(component.random).toBe('random123');
      expect(helperServiceSpy.randChars).toHaveBeenCalled();
    });
  });

  describe('Input Property Setters', () => {
    describe('model setter', () => {
      it('should handle null/undefined model', () => {
        vi.spyOn(console, 'error').mockReturnValue(undefined);
        component.model = null;

        expect(console.error).toHaveBeenCalledWith('The input-box component get undefined model');
      });

      it('should handle model without fields', () => {
        vi.spyOn(console, 'error').mockReturnValue(undefined);
        const invalidModel = new BaseModel();

        invalidModel.fields = null;
        component.model = invalidModel;

        expect(console.error).toHaveBeenCalledWith(
          `Your ${invalidModel.model_name}'s 'fields' field is`,
          null
        );
      });

      it('should handle model without specific field', () => {
        vi.spyOn(console, 'error').mockReturnValue(undefined);
        const model = new BaseModel();

        component._field = 'nonexistent';
        component.model = model;

        expect(console.error).toHaveBeenCalledWith(
          `The ${model.model_name}'s nonexistent field is `,
          undefined
        );
      });

      it('should set model properties when valid model and field exist', () => {
        const model = new BaseModel();

        model.fields = { testField: { title: 'Test', label: 'Label' } };
        model.validationRules = { testField: ['required'] };
        component._field = 'testField';

        component.model = model;

        expect(component._model).toBe(model);
        expect(helperServiceSpy.getTitle).toHaveBeenCalledWith(model, 'testField');
        expect(helperServiceSpy.getPlaceholder).toHaveBeenCalledWith(model, 'testField');
        expect(helperServiceSpy.getPrepend).toHaveBeenCalledWith(model, 'testField');
        expect(helperServiceSpy.getAppend).toHaveBeenCalledWith(model, 'testField');
        expect(helperServiceSpy.getLabel).toHaveBeenCalledWith(model, 'testField');
        expect(helperServiceSpy.isRequired).toHaveBeenCalledWith(model, 'testField');
      });

      it('should get model correctly', () => {
        const model = new BaseModel();

        component._model = model;

        expect(component.model).toBe(model);
      });
    });

    describe('field setter', () => {
      it('should set field value', () => {
        component.field = 'testField';

        expect(component._field).toBe('testField');
      });

      it('should handle undefined field by setting to isValid', () => {
        component.field = 'undefined';

        expect(component._field).toBe('isValid');
      });
    });

    describe('append setter', () => {
      it('should set append value', () => {
        component.append = 'appendText';

        expect(component._append).toBe('appendText');
      });

      it('should handle undefined append by setting to empty string', () => {
        component.append = 'undefined';

        expect(component._append).toBe('');
      });
    });

    describe('prepend setter', () => {
      it('should set prepend value', () => {
        component.prepend = 'prependText';

        expect(component._prepend).toBe('prependText');
      });

      it('should handle undefined prepend by setting to empty string', () => {
        component.prepend = 'undefined';

        expect(component._prepend).toBe('');
      });
    });

    describe('labelText setter', () => {
      it('should set label value', () => {
        component.labelText = 'labelText';

        expect(component._label).toBe('labelText');
      });

      it('should handle undefined labelText by setting to empty string', () => {
        component.labelText = 'undefined';

        expect(component._label).toBe('');
      });
    });
  });

  describe('Lifecycle Methods', () => {
    describe('ngAfterViewInit', () => {
      it('should focus input when autoFocus is true', () => {
        component.autoFocus = true;
        const mockElement = { focus: vi.fn().mockName('focus') };

        component.inputBox = { nativeElement: mockElement } as ElementRef;

        component.ngAfterViewInit();

        expect(mockElement.focus).toHaveBeenCalled();
      });

      it('should not focus input when autoFocus is false', () => {
        component.autoFocus = false;
        const mockElement = { focus: vi.fn().mockName('focus') };

        component.inputBox = { nativeElement: mockElement } as ElementRef;

        component.ngAfterViewInit();

        expect(mockElement.focus).not.toHaveBeenCalled();
      });

      it('should handle missing inputBox reference', () => {
        component.autoFocus = true;
        component.inputBox = undefined;

        expect(() => component.ngAfterViewInit()).not.toThrow();
      });
    });
  });

  describe('validateField Method', () => {
    it('should call helper service validateField and emit changed event when valid', () => {
      vi.spyOn(component.changed, 'emit').mockReturnValue(undefined);
      helperServiceSpy.validateField.mockReturnValue(true);
      const model = new BaseModel();

      component._model = model;
      component._field = 'testField';

      component.validateField();

      expect(helperServiceSpy.validateField).toHaveBeenCalledWith(model, 'testField');
      expect(component.changed.emit).toHaveBeenCalledWith(model);
    });

    it('should call helper service validateField but not emit when invalid', () => {
      vi.spyOn(component.changed, 'emit').mockReturnValue(undefined);
      helperServiceSpy.validateField.mockReturnValue(false);
      const model = new BaseModel();

      component._model = model;
      component._field = 'testField';

      component.validateField();

      expect(helperServiceSpy.validateField).toHaveBeenCalledWith(model, 'testField');
      expect(component.changed.emit).not.toHaveBeenCalled();
    });
  });

  describe('setTime Method', () => {
    it('should set time value on model field and validate', () => {
      vi.spyOn(component, 'validateField').mockReturnValue(undefined);
      const model = new BaseModel();

      component._model = model;
      component._field = 'timeField';

      component.setTime('12:30');

      expect(model['timeField']).toBe('12:30');
      expect(component.validateField).toHaveBeenCalled();
    });

    it('should handle empty time string', () => {
      vi.spyOn(component, 'validateField').mockReturnValue(undefined);
      const model = new BaseModel();

      component._model = model;
      component._field = 'timeField';

      component.setTime('');

      expect(model['timeField']).toBe('');
      expect(component.validateField).toHaveBeenCalled();
    });

    it('should handle null time', () => {
      vi.spyOn(component, 'validateField').mockReturnValue(undefined);
      const model = new BaseModel();

      component._model = model;
      component._field = 'timeField';

      component.setTime(null);

      expect(model['timeField']).toBe('');
      expect(component.validateField).toHaveBeenCalled();
    });
  });

  describe('Component Properties', () => {
    it('should handle all input properties correctly', () => {
      component.disabled = true;
      component.isViewOnly = true;
      component.type = 'time';
      component.inputClass = 'custom-input';
      component.labelClass = 'custom-label';
      component.inputBlockClass = 'custom-block';
      component.inputBlockExtraClass = 'custom-extra';
      component.viewOnlyClass = 'custom-view';
      component.showLabel = false;
      component.autoFocus = true;
      component.wrapperClass = 'custom-wrapper';
      component.format = 12;

      expect(component.disabled).toBe(true);
      expect(component.isViewOnly).toBe(true);
      expect(component.type).toBe('time');
      expect(component.inputClass).toBe('custom-input');
      expect(component.labelClass).toBe('custom-label');
      expect(component.inputBlockClass).toBe('custom-block');
      expect(component.inputBlockExtraClass).toBe('custom-extra');
      expect(component.viewOnlyClass).toBe('custom-view');
      expect(component.showLabel).toBe(false);
      expect(component.autoFocus).toBe(true);
      expect(component.wrapperClass).toBe('custom-wrapper');
      expect(component.format).toBe(12);
    });
  });

  describe('Integration Tests', () => {
    it('should handle complete workflow with valid model', () => {
      const model = new BaseModel();

      model.fields = {
        testTime: {
          title: 'Time Field',
          label: 'Select Time',
          placeholder: 'HH:MM',
          prepend: 'Time:',
          append: 'hrs'
        }
      };
      model.validationRules = { testTime: ['required'] };
      component.field = 'testTime';

      vi.spyOn(component.changed, 'emit').mockReturnValue(undefined);
      helperServiceSpy.validateField.mockReturnValue(true);

      component.model = model;
      component.setTime('14:30');

      expect(component._title).toBe('Test Title');
      expect(component._label).toBe('Test Label');
      expect(component._placeholder).toBe('Test Placeholder');
      expect(component._prepend).toBe('Prepend');
      expect(component._append).toBe('Append');
      expect(component._isRequired).toBe(true);
      expect(model.testTime).toBe('14:30');
      expect(component.changed.emit).toHaveBeenCalledWith(model);
    });

    it('should handle edge cases with model setter', () => {
      vi.spyOn(console, 'error').mockReturnValue(undefined);

      // Test null model
      component.model = null;

      expect(console.error).toHaveBeenCalledWith('The input-box component get undefined model');
      // Test model without fields
      const modelWithoutFields = new BaseModel();

      modelWithoutFields.fields = null;
      component.model = modelWithoutFields;

      expect(console.error).toHaveBeenCalledWith(
        `Your ${modelWithoutFields.model_name}'s 'fields' field is`,
        null
      );
      // Test model without specific field
      const modelWithFields = new BaseModel();

      modelWithFields.fields = {};
      component._field = 'missingField';
      component.model = modelWithFields;

      expect(console.error).toHaveBeenCalledWith(
        `The ${modelWithFields.model_name}'s missingField field is `,
        undefined
      );
    });

    it('should handle model with fields but no validation rules for field', () => {
      const model = new BaseModel();

      model.fields = { testField: { title: 'Test' } };
      model.validationRules = {}; // No validation rules for testField
      component._field = 'testField';

      component.model = model;

      // Should call helper methods for field properties but not for validation
      expect(helperServiceSpy.getTitle).toHaveBeenCalledWith(model, 'testField');
      expect(helperServiceSpy.isRequired).not.toHaveBeenCalled();
    });

    it('should handle model with validation rules but no field definitions', () => {
      vi.spyOn(console, 'error').mockReturnValue(undefined);
      const model = new BaseModel();

      model.fields = {}; // No fields defined
      model.validationRules = { testField: ['required'] };
      component._field = 'testField';

      component.model = model;

      expect(console.error).toHaveBeenCalledWith(
        `The ${model.model_name}'s testField field is `,
        undefined
      );
    });

    it('should not call helper methods when model field does not exist', () => {
      vi.spyOn(console, 'error').mockReturnValue(undefined);
      const model = new BaseModel();

      model.fields = {};
      component._field = 'nonExistentField';

      component.model = model;

      // Should not call helper methods when field doesn't exist
      expect(helperServiceSpy.getTitle).not.toHaveBeenCalled();
      expect(helperServiceSpy.getLabel).not.toHaveBeenCalled();
      expect(helperServiceSpy.getPlaceholder).not.toHaveBeenCalled();
      expect(helperServiceSpy.getPrepend).not.toHaveBeenCalled();
      expect(helperServiceSpy.getAppend).not.toHaveBeenCalled();
    });

    it('should handle undefined passed to various setters correctly', () => {
      // Test all undefined cases
      component.field = 'undefined';

      expect(component._field).toBe('isValid');

      component.append = 'undefined';

      expect(component._append).toBe('');

      component.prepend = 'undefined';

      expect(component._prepend).toBe('');

      component.labelText = 'undefined';

      expect(component._label).toBe('');
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle setTime with various data types', () => {
      vi.spyOn(component, 'validateField').mockReturnValue(undefined);
      const model = new BaseModel();

      component._model = model;
      component._field = 'timeField';

      // Test with undefined
      component.setTime(undefined);

      expect(model['timeField']).toBe('');
      expect(component.validateField).toHaveBeenCalled();
    });

    it('should handle ngAfterViewInit when inputBox is null', () => {
      component.autoFocus = true;
      component.inputBox = null;

      expect(() => component.ngAfterViewInit()).not.toThrow();
    });

    it('should handle model setter when model has null validationRules', () => {
      const model = new BaseModel();

      model.fields = { testField: { title: 'Test' } };
      model.validationRules = null;
      component._field = 'testField';

      expect(() => (component.model = model)).not.toThrow();
      expect(helperServiceSpy.isRequired).not.toHaveBeenCalled();
    });

    it('should handle all class properties correctly', () => {
      // Test that all properties can be set and retrieved
      expect(component.inputClass).toBe('form-control');
      expect(component.labelClass).toBe('form-label');
      expect(component.inputBlockClass).toBe('dd-field-control');
      expect(component.inputBlockExtraClass).toBe('');
      expect(component.viewOnlyClass).toBe('form-control border-0 bg-body-tertiary');
      expect(component.wrapperClass).toBe('dd-field');

      // Test that changed event emitter is initialized
      expect(component.changed).toBeDefined();
      expect(component.changed.emit).toBeDefined();
    });

    it('should handle helper service injection correctly', () => {
      expect(component.helperService).toBeDefined();
      expect(component.random).toBe('random123');
    });
  });
  describe('time parsing', () => {
    const modelWith = (value: unknown): BaseModel => {
      const model = new BaseModel();

      model.fields = { start: { title: 'Start', label: 'Start' } };
      model['start'] = value;

      return model;
    };
    const parsed = (value: unknown): Date | null => {
      component.field = 'start';
      component.model = modelWith(value);

      return component.timeValue;
    };

    it.each(['00:00', '9:05', '23:59', '12:30'])('should parse the valid time %s', (value) => {
      const [hours, minutes] = value.split(':').map(Number);
      const result = parsed(value);

      expect(result).toBeInstanceOf(Date);
      expect(result.getHours()).toBe(hours);
      expect(result.getMinutes()).toBe(minutes);
      expect(result.getSeconds()).toBe(0);
      expect(result.getMilliseconds()).toBe(0);
    });

    it.each(['24:00', '12:60', '99:99', '12:5', '123:00', '12-30', 'noon', '', ' 12:30'])(
      'should reject the invalid time %j',
      (value) => {
        expect(parsed(value)).toBeNull();
      }
    );

    it.each([null, undefined, 1230, new Date(2024, 1, 29, 10, 0)])(
      'should reject the non string value %j',
      (value) => {
        expect(parsed(value)).toBeNull();
      }
    );

    it('should parse the value again when the field changes', () => {
      const model = modelWith('08:15');

      model.fields['end'] = { title: 'End', label: 'End' };
      model['end'] = '17:45';
      component.field = 'start';
      component.model = model;

      expect(component.timeValue.getHours()).toBe(8);

      component.field = 'end';

      expect(component.timeValue.getHours()).toBe(17);
      expect(component.timeValue.getMinutes()).toBe(45);
    });

    it('should store a picked Date as zero padded local HH:mm', () => {
      const model = modelWith('');
      const picked = new Date(2024, 1, 29, 7, 5);

      component.field = 'start';
      component.model = model;
      component.setTime(picked);

      expect(model['start']).toBe('07:05');
      expect(component.timeValue.getHours()).toBe(7);
      expect(component.timeValue.getMinutes()).toBe(5);
      expect(helperServiceSpy.validateField).toHaveBeenCalledWith(model, 'start');
    });

    it('should store midnight and the last minute of the day', () => {
      const model = modelWith('');

      component.field = 'start';
      component.model = model;
      component.setTime(new Date(2023, 11, 31, 23, 59));

      expect(model['start']).toBe('23:59');

      component.setTime(new Date(2024, 0, 1, 0, 0));

      expect(model['start']).toBe('00:00');
    });

    it('should not write a string that is not a time and mark the field invalid', () => {
      const model = modelWith('10:00');

      component.field = 'start';
      component.model = model;
      component.setTime('25:00');

      expect(model['start']).toBe('10:00');
      expect(model.validationErrors).toEqual(['start']);
      expect(helperServiceSpy.validateField).not.toHaveBeenCalled();

      component.setTime(' 9:30 ');

      expect(model['start']).toBe('09:30');
      expect(model.validationErrors).toEqual([]);
      expect(component.timeValue.getHours()).toBe(9);
    });

    it('should create the validation errors of a model without them', () => {
      const model = modelWith('');

      model.validationErrors = undefined;
      component.field = 'start';
      component.model = model;
      component.setTime('nem idő');

      expect(model.validationErrors).toEqual(['start']);

      component.setTime(new Date(Number.NaN));

      expect(model.validationErrors).toEqual(['start']);
    });

    it('should not parse a model value with a period as the 24 hour time', () => {
      expect(parsed('9:30 PM')).toBeNull();
    });
  });

  describe('rendering', () => {
    const createModel = (): BaseModel => {
      const model = new BaseModel();

      model.fields = { start: { title: 'Start', label: 'Start' } };
      model.validationRules = { start: ['required'] };
      model['start'] = '10:00';

      return model;
    };
    const render = (inputs: Record<string, unknown>): void => {
      Object.entries(inputs).forEach(([key, value]) => fixture.componentRef.setInput(key, value));
      fixture.detectChanges();
    };
    const affixes = (): Array<string> =>
      Array.from(element.querySelectorAll('.dd-control-affix:not(.dd-control-icon)')).map(
        (affix: HTMLElement) => affix.textContent.trim()
      );

    it('should render label, required mark, prepend and append and follow their changes', () => {
      render({ field: 'start', model: createModel() });

      expect(element.querySelector('label').textContent).toContain('Test Label');
      expect(element.querySelector('label span').textContent).toBe(' *');
      expect(affixes()[0]).toBe('Prepend');
      expect(affixes()[1]).toBe('Append');

      render({ labelText: 'Kezdés', prepend: 'P2', append: 'A2' });

      expect(element.querySelector('label').textContent).toContain('Kezdés');
      expect(affixes()[0]).toBe('P2');
      expect(affixes()[1]).toBe('A2');
    });

    it('should hide the optional parts', () => {
      helperServiceSpy.isRequired.mockReturnValue(false);
      helperServiceSpy.getPrepend.mockReturnValue('');
      helperServiceSpy.getAppend.mockReturnValue('');
      render({ field: 'start', model: createModel(), showLabel: false });

      expect(element.querySelector('label')).toBeNull();
      expect(element.querySelector('.dd-control-affix:not(.dd-control-icon)')).toBeNull();
    });

    it('should disable the input', () => {
      render({ field: 'start', model: createModel(), disabled: true });

      expect(element.querySelector('input').disabled).toBe(true);
    });

    it('should show the value as text in view only mode', () => {
      const model = createModel();

      render({ field: 'start', model, isViewOnly: true });

      expect(element.querySelector('input')).toBeNull();
      expect(element.querySelector('.bg-body-tertiary').textContent.trim()).toBe('10:00');

      model['start'] = '11:00';
      render({ model: Object.assign(new BaseModel(), model) });

      expect(element.querySelector('.bg-body-tertiary').textContent.trim()).toBe('11:00');
    });

    it('should toggle the invalid class as the validation error appears and disappears', () => {
      const model = createModel();

      helperServiceSpy.validateField.mockImplementation((m: BaseModel, field: string) => {
        const valid = m[field] !== '';

        m.validationErrors = valid ? [] : [field];

        return valid;
      });
      render({ field: 'start', model });
      const input = (): HTMLInputElement => element.querySelector('input');

      input().value = '';
      input().dispatchEvent(new KeyboardEvent('keyup'));
      fixture.detectChanges();

      expect(model['start']).toBe('');
      expect(input().getAttribute('aria-invalid')).toBe('true');

      input().value = '12:00';
      input().dispatchEvent(new KeyboardEvent('keyup'));
      fixture.detectChanges();

      expect(model['start']).toBe('12:00');
      expect(input().hasAttribute('aria-invalid')).toBe(false);
    });

    it('should focus the input on init when autoFocus is set', () => {
      render({ field: 'start', model: createModel(), autoFocus: true });

      expect(document.activeElement).toBe(element.querySelector('input'));
    });
  });

  describe('form field skeleton', () => {
    const FIELD = 'start';
    const buildModel = (options: {
      errors: Array<string>;
      help?: string;
      message?: string;
    }): BaseModel => {
      const model = new BaseModel();

      model.fields = { start: { title: 'Start', label: 'Start', help: options.help } };
      model.validationRules = { start: ['required'] };
      model['start'] = '10:00';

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

    it('should apply the overridden legacy classes', () => {
      render({ wrapperClass: 'my-wrapper', labelClass: 'my-label', inputBlockClass: 'my-block' });

      expect(query('.my-wrapper label.my-label')).not.toBeNull();
      expect(query('.my-wrapper .my-block .dd-control')).not.toBeNull();
    });

    it('should render the clock icon as a button suffix inside the control', () => {
      render({});
      const button = query('.dd-control > button.dd-control-icon');

      expect(button.classList).toContain('dd-control-button');
      expect(button.getAttribute('aria-label')).toBe('Időválasztó megnyitása');
      expect(button.getAttribute('aria-haspopup')).toBe('dialog');
      expect(button.querySelector('fa-icon').getAttribute('aria-hidden')).toBe('true');
    });

    it('should not render the clock icon when showIcon is false or the field is disabled', () => {
      render({ showIcon: false });

      expect(query('.dd-control-icon')).toBeNull();

      render({ showIcon: true, disabled: true });

      expect(query('.dd-control-icon')).toBeNull();
    });

    it('should keep the label, the help and the error in the label column of the inline layout', () => {
      render({
        model: buildModel({ errors: [FIELD], message: 'Hibás idő.' }),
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
      render({ model: buildModel({ errors: [FIELD], message: 'Hibás idő.' }), helpText: 'Súgó' });

      expect(query('.dd-field-label-col')).toBeNull();
      expect(
        Array.from(query('.dd-field').children).map((child) =>
          ['dd-field-label-row', 'dd-field-block', 'form-text', 'invalid-feedback'].find((name) =>
            child.classList.contains(name)
          )
        )
      ).toEqual(['dd-field-label-row', 'dd-field-block', 'form-text', 'invalid-feedback']);
    });
  });

  describe('time panel', () => {
    let model: BaseModel;
    let changed: ReturnType<typeof vi.fn>;
    const input = (): HTMLInputElement => element.querySelector('input');
    const iconButton = (): HTMLButtonElement => element.querySelector('button.dd-control-icon');
    const pane = (): HTMLElement | null => document.querySelector('.cdk-overlay-pane');
    const chip = (label: string): HTMLButtonElement =>
      Array.from(document.querySelectorAll<HTMLButtonElement>('.dd-picker-chips button')).find(
        (button) => button.textContent.trim() === label
      );
    const footerButton = (label: string): HTMLButtonElement =>
      Array.from(document.querySelectorAll<HTMLButtonElement>('.dd-picker-footer button')).find(
        (button) => button.textContent.trim() === label
      );
    const panelField = (name: 'hour' | 'minute'): HTMLInputElement =>
      document.querySelector(`.dd-picker-fields input[id$="_${name}"]`);
    const render = (inputs: Record<string, unknown> = {}): void => {
      Object.entries({ field: 'start', model, ...inputs }).forEach(([key, value]) =>
        fixture.componentRef.setInput(key, value)
      );
      fixture.detectChanges();
    };
    const click = (target: HTMLElement): void => {
      target.click();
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
    const type = (value: string): void => {
      input().value = value;
      input().dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
      fixture.detectChanges();
    };

    beforeEach(() => {
      model = new BaseModel();
      model.fields = { start: { title: 'Kezdés', label: 'Kezdés' } };
      model['start'] = '';
      helperServiceSpy.getLabel.mockReturnValue('Kezdés');
      helperServiceSpy.getPrepend.mockReturnValue('');
      helperServiceSpy.getAppend.mockReturnValue('');
      changed = vi.fn();
      component.changed.subscribe(changed);
      document.body.appendChild(element);
    });

    it('should be a combobox that opens the panel in a .cdk-overlay-pane dialog on a click', () => {
      render();

      expect(input().getAttribute('role')).toBe('combobox');
      expect(input().getAttribute('aria-haspopup')).toBe('dialog');
      expect(input().getAttribute('aria-expanded')).toBe('false');
      expect(input().hasAttribute('aria-controls')).toBe(false);
      expect(pane()).toBeNull();

      click(input());

      expect(pane().classList).toContain('dd-picker-panel');
      expect(pane().getAttribute('role')).toBe('dialog');
      expect(pane().getAttribute('aria-modal')).toBe('false');
      expect(pane().getAttribute('aria-label')).toBe('Idő választása: Kezdés');
      expect(pane().style.minWidth).toBe('14rem');
      expect(pane().querySelector('dd-time-panel .dd-time-panel-title').textContent.trim()).toBe(
        'Idő választása'
      );
      expect(input().getAttribute('aria-expanded')).toBe('true');
      expect(input().getAttribute('aria-controls')).toBe(component.panelId);
      expect(pane().id).toBe(component.panelId);
      expect(element.querySelector('.dd-control').classList).toContain('is-open');
      // the focus is in the panel, on the hour field
      expect(document.activeElement).toBe(panelField('hour'));
    });

    it('should name the panel "Idő választása" without a field label', () => {
      helperServiceSpy.getLabel.mockReturnValue('');
      render();
      click(input());

      expect(document.querySelector('[role="dialog"][aria-label="Idő választása"]')).toBe(pane());
    });

    it('should make the panel as wide as the field', () => {
      render();
      Object.defineProperty(element.querySelector('.dd-control'), 'offsetWidth', {
        configurable: true,
        value: 320
      });
      click(input());

      expect(pane().style.width).toBe('320px');
    });

    it('should write a picked chip to the model, emit, close and focus the field', () => {
      render();
      click(input());
      chip('09:00').focus();
      click(chip('09:00'));

      expect(model['start']).toBe('09:00');
      expect(input().value).toBe('09:00');
      expect(changed).toHaveBeenCalledExactlyOnceWith(model);
      expect(pane()).toBeNull();
      expect(component.isOpen).toBe(false);
      expect(input().getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe(input());
    });

    it('should press the chip of the current value', () => {
      model['start'] = '12:00';
      render();
      click(iconButton());

      expect(chip('12:00').getAttribute('aria-pressed')).toBe('true');
      expect(chip('09:00').getAttribute('aria-pressed')).toBe('false');
    });

    it('should apply the hour and the minute of the panel with the button', () => {
      model['start'] = '10:00';
      render({ step: 5 });
      click(input());
      key(panelField('minute'), 'ArrowUp');
      click(footerButton('Alkalmaz'));

      expect(model['start']).toBe('10:05');
      expect(changed).toHaveBeenCalledExactlyOnceWith(model);
      expect(pane()).toBeNull();
      expect(document.activeElement).toBe(input());
    });

    it('should open with Alt+ArrowDown and keep one panel', () => {
      render();

      expect(key(input(), 'ArrowDown').defaultPrevented).toBe(false);
      expect(pane()).toBeNull();
      expect(key(input(), 'ArrowDown', { altKey: true }).defaultPrevented).toBe(true);
      expect(pane()).not.toBeNull();

      key(input(), 'ArrowDown', { altKey: true });

      expect(document.querySelectorAll('.cdk-overlay-pane').length).toBe(1);
    });

    it('should toggle the panel with the clock icon button', () => {
      render();
      click(iconButton());

      expect(pane()).not.toBeNull();
      expect(iconButton().getAttribute('aria-expanded')).toBe('true');
      expect(iconButton().getAttribute('aria-controls')).toBe(component.panelId);

      click(iconButton());

      expect(pane()).toBeNull();
      expect(iconButton().getAttribute('aria-expanded')).toBe('false');
    });

    it('should close on Escape in the panel without a change and give the focus back', () => {
      const outer = vi.fn();

      model['start'] = '10:00';
      render();
      click(input());
      document.addEventListener('keydown', outer);
      const event = key(panelField('hour'), 'Escape');

      expect(event.defaultPrevented).toBe(true);
      expect(outer).not.toHaveBeenCalled();
      expect(pane()).toBeNull();
      expect(document.activeElement).toBe(input());
      expect(model['start']).toBe('10:00');
      expect(changed).not.toHaveBeenCalled();
      document.removeEventListener('keydown', outer);
    });

    it('should cancel with the Mégse button', () => {
      render();
      click(input());
      click(footerButton('Mégse'));

      expect(pane()).toBeNull();
      expect(document.activeElement).toBe(input());
      expect(changed).not.toHaveBeenCalled();
    });

    it('should close only the panel on Escape in the field', () => {
      const outer = vi.fn();

      document.addEventListener('keydown', outer);
      render();

      expect(key(input(), 'Escape').defaultPrevented).toBe(false);
      expect(outer).toHaveBeenCalledTimes(1);

      click(input());
      input().focus();

      expect(key(input(), 'Escape').defaultPrevented).toBe(true);
      expect(outer).toHaveBeenCalledTimes(1);
      expect(pane()).toBeNull();
      document.removeEventListener('keydown', outer);
    });

    it('should keep typing possible and keep a valid time that is not a chip', () => {
      render();
      click(input());
      type('8:07');

      expect(model['start']).toBe('08:07');
      expect(input().value).toBe('08:07');
      expect(changed).toHaveBeenCalledExactlyOnceWith(model);
      expect(pane()).not.toBeNull();

      // keys that do not change the text do nothing
      type('08:07');

      expect(changed).toHaveBeenCalledTimes(1);
    });

    it('should not write an invalid or an out of range text and mark the field invalid', () => {
      model['start'] = '09:00';
      render({ min: '08:00', max: '18:00' });
      type('07:30');

      expect(model['start']).toBe('09:00');
      expect(model.validationErrors).toContain('start');
      expect(element.querySelector('.dd-control').classList).toContain('is-invalid');
      expect(input().getAttribute('aria-invalid')).toBe('true');

      type('25:61');

      expect(model['start']).toBe('09:00');
      expect(model.validationErrors).toEqual(['start']);

      type('18:01');

      expect(model['start']).toBe('09:00');
      expect(changed).not.toHaveBeenCalled();

      // the same valid text as the model clears the mark
      type('09:00');

      expect(model.validationErrors).toEqual([]);
      expect(element.querySelector('.dd-control').classList).not.toContain('is-invalid');
      expect(changed).toHaveBeenCalledExactlyOnceWith(model);
    });

    it('should replace an invalid typed text with a picked time', () => {
      model['start'] = '09:00';
      render();
      type('9:9');
      click(input());
      click(chip('09:00'));

      expect(input().value).toBe('09:00');
      expect(model.validationErrors).toEqual([]);
    });

    it('should disable the chips outside of min and max', () => {
      render({ min: '08:30', max: '16:00' });
      click(input());

      expect(chip('08:00').getAttribute('aria-disabled')).toBe('true');
      expect(chip('18:00').getAttribute('aria-disabled')).toBe('true');

      click(chip('08:00'));

      expect(model['start']).toBe('');
      expect(pane()).not.toBeNull();
    });

    it('should show AM / PM in 12 hour format and keep the model 24 hour', () => {
      model['start'] = '09:30';
      render({ format: 12, quickPicks: ['12:00', '18:30'] });
      click(input());

      expect(document.querySelector('[role="radiogroup"]')).not.toBeNull();
      expect(chip('12:00 PM')).toBeDefined();
      expect(chip('6:30 PM')).toBeDefined();

      click(document.querySelectorAll<HTMLButtonElement>('[role="radio"]')[1]);
      click(footerButton('Alkalmaz'));

      expect(model['start']).toBe('21:30');
    });

    it('should not open when disabled or view only', () => {
      render({ disabled: true });
      component.open();
      key(input(), 'ArrowDown', { altKey: true });
      click(input());

      expect(pane()).toBeNull();
      expect(iconButton()).toBeNull();

      render({ disabled: false, isViewOnly: true });
      component.open();
      component.toggle();

      expect(pane()).toBeNull();
    });

    it('should not open before the view is rendered', () => {
      component.open();

      expect(pane()).toBeNull();
    });

    it('should close the panel when the component is destroyed', () => {
      render();
      click(input());

      expect(pane()).not.toBeNull();

      fixture.destroy();

      expect(pane()).toBeNull();
    });

    it('should not throw with a null model', () => {
      vi.spyOn(console, 'error').mockReturnValue(undefined);
      render({ model: null });

      expect(() => {
        click(input());
        click(chip('08:00'));
        component.close();
      }).not.toThrow();
      expect(pane()).toBeNull();
    });

    it('should copy the closest data-bs-theme of the field to the overlay pane', () => {
      element.setAttribute('data-bs-theme', 'dark');
      render();
      click(input());

      expect(pane().getAttribute('data-bs-theme')).toBe('dark');
    });
  });
});
