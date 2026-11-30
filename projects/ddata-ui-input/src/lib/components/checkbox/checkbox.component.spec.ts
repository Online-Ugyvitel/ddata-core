import { Component, Injector } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCheckSquare, faSquare } from '@fortawesome/free-solid-svg-icons';
import { DdataInputCheckboxComponent } from './checkbox.component';
import { DdataCoreModule, BaseModel, ValidatorService } from '@netdjw/ddata-core';
import { InputHelperService } from '../../services/input/helper/input-helper.service';
import { DdataUiInputModule } from '../../ddata-ui-input.module';

@Component({
  selector: 'dd-checkbox-test-host',
  template: `<dd-input-checkbox
    [model]="model"
    field="is_active"
    title="Aktív státusz"
    [iconOn]="iconOn"
    [iconOff]="iconOff"
  ></dd-input-checkbox>`,
  imports: [DdataUiInputModule]
})
class CheckboxTestHostComponent {
  model = new BaseModel();
  readonly iconOn = faCheckSquare;
  readonly iconOff = faSquare;
}

describe('DdataInputCheckboxComponent', () => {
  let component: DdataInputCheckboxComponent;
  let fixture: ComponentFixture<DdataInputCheckboxComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DdataInputCheckboxComponent],
      imports: [FontAwesomeModule],
      providers: [Injector, ValidatorService, InputHelperService]
    }).compileComponents();
  });

  beforeEach(() => {
    DdataCoreModule.InjectorInstance = TestBed.inject(Injector);

    fixture = TestBed.createComponent(DdataInputCheckboxComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    fixture.nativeElement.remove();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default values', () => {
    expect(component.disabled).toBe(false);
    expect(component.showLabel).toBe(true);
    expect(component.showLabelAfter).toBe(true);
    expect(component.labelClass).toBe('form-check-label');
    expect(component.wrapperClass).toBe('form-check');
    expect(component.inputClass).toBe('');
    expect(component.appearance).toBe('check');
    expect(component.indeterminate).toBe(false);
    expect(component.layout).toBe('stacked');
    expect(component.stateText).toBe(false);
    expect(component.stateTextOn).toBe('Igen');
    expect(component.stateTextOff).toBe('Nem');
    expect(component.helpText).toBe('');
    expect(component.errorText).toBe('');
    expect(component.errorSuggestion).toBe('');
    expect(component.iconOn).toBe(faCheckSquare);
    expect(component.iconOff).toBe(faSquare);
    expect(component._field).toBe('isValid');
    expect(component._label).toBe('');
    expect(component._model).toBeInstanceOf(BaseModel);
  });

  describe('ngOnInit', () => {
    it('should set iterable to a random number between 0 and 100', () => {
      component.ngOnInit();

      expect(component.iterable).toBeGreaterThanOrEqual(0);
      expect(component.iterable).toBeLessThanOrEqual(100);
    });
  });

  describe('model property', () => {
    it('should set model to be instance of BaseModel when null', () => {
      component.model = null;

      expect(component._model).toBeInstanceOf(BaseModel);
    });

    it('should accept and set a valid model', () => {
      const testModel = new BaseModel();

      testModel.isValid = true;
      component.model = testModel;

      expect(component._model).toBe(testModel);
    });

    it('should set label from model fields when model has fields', () => {
      const testModel = new BaseModel();

      testModel.fields = {
        isValid: {
          label: 'Test Label',
          title: 'Test Title'
        }
      };
      component.model = testModel;

      expect(component._label).toBe('Test Label');
    });

    it('should set label to empty string when model fields do not have label', () => {
      const testModel = new BaseModel();

      testModel.fields = {
        isValid: {
          title: 'Test Title'
        }
      };
      component.model = testModel;

      expect(component._label).toBe('');
    });

    it('should handle model without fields property', () => {
      const testModel = new BaseModel();

      component.model = testModel;

      expect(component._model).toBe(testModel);
      expect(component._label).toBe('');
    });

    it('should handle model with fields but without the current field', () => {
      const testModel = new BaseModel();

      testModel.fields = {
        otherField: {
          label: 'Other Label',
          title: 'Other Title'
        }
      };
      component.model = testModel;

      expect(component._model).toBe(testModel);
      expect(component._label).toBe('');
    });

    it('should return the current model', () => {
      const testModel = new BaseModel();

      component._model = testModel;

      expect(component.model).toBe(testModel);
    });
  });

  describe('field property', () => {
    it('should set field to "isValid" when value is "undefined"', () => {
      component.field = 'undefined';

      expect(component._field).toBe('isValid');
    });

    it('should set field to the provided value when it is not "undefined"', () => {
      component.field = 'customField';

      expect(component._field).toBe('customField');
    });

    it('should return the current field', () => {
      component._field = 'testField';

      expect(component.field).toBe('testField');
    });

    it('should update label when field changes and model has fields', () => {
      const testModel = new BaseModel();

      testModel.fields = {
        customField: {
          label: 'Custom Label',
          title: 'Custom Title'
        }
      };
      component.model = testModel;
      component.field = 'customField';

      expect(component._label).toBe('Custom Label');
    });
  });

  describe('clicked method', () => {
    it('should toggle model field value when not disabled', () => {
      component.disabled = false;
      component.model.isValid = false;
      component.clicked();

      expect(component.model.isValid).toBe(true);
    });

    it('should not change model field value when disabled', () => {
      component.disabled = true;
      component.model.isValid = false;
      component.clicked();

      expect(component.model.isValid).toBe(false);
    });

    it('should emit changed event when not disabled', () => {
      vi.spyOn(component.changed, 'emit').mockReturnValue(undefined);
      component.disabled = false;
      component.model.isValid = false;
      component.clicked();

      expect(component.changed.emit).toHaveBeenCalledWith(true);
    });

    it('should not emit changed event when disabled', () => {
      vi.spyOn(component.changed, 'emit').mockReturnValue(undefined);
      component.disabled = true;
      component.model.isValid = false;
      component.clicked();

      expect(component.changed.emit).not.toHaveBeenCalled();
    });

    it('should work with custom field names', () => {
      component.field = 'customField';
      component.disabled = false;
      (component.model as any)['customField'] = false;
      component.clicked();

      expect((component.model as any)['customField']).toBe(true);
    });
  });

  describe('deprecated iconOn / iconOff', () => {
    it('should still accept the icon inputs and return them from getIcon', () => {
      component.iconOn = faSquare;
      component.iconOff = faCheckSquare;
      component.model.isValid = true;

      expect(component.getIcon()).toBe(faSquare);

      component.model.isValid = false;

      expect(component.getIcon()).toBe(faCheckSquare);
    });

    it('should compile with the icon inputs bound and render no icon', () => {
      const host = TestBed.createComponent(CheckboxTestHostComponent);

      host.detectChanges();
      const root: HTMLElement = host.nativeElement;

      expect(root.querySelector('fa-icon')).toBeNull();
      expect(root.querySelector('svg')).toBeNull();
      expect(root.querySelector('input[type="checkbox"]')).not.toBeNull();
      host.nativeElement.remove();
    });
  });

  describe('constructor', () => {
    it('should initialize with default values', () => {
      const newComponent = TestBed.runInInjectionContext(() => new DdataInputCheckboxComponent());

      expect(newComponent._model).toBeInstanceOf(BaseModel);
      expect(newComponent._field).toBe('isValid');
      expect(newComponent._label).toBe('');
      expect(newComponent.disabled).toBe(false);
      expect(newComponent.showLabel).toBe(true);
      expect(newComponent.showLabelAfter).toBe(true);
      expect(newComponent.iterable).toBe(0);
    });
  });

  describe('edge cases', () => {
    it('should keep the label when the model has no fields at all', () => {
      const testModel = new BaseModel();

      component._label = 'Previous';
      testModel.fields = null;
      component.model = testModel;

      expect(component._model).toBe(testModel);
      expect(component._label).toBe('Previous');
    });

    it('should set an empty label when the new field has no label', () => {
      const testModel = new BaseModel();

      testModel.fields = { is_active: { title: 'Active' } };
      component.model = testModel;
      component._label = 'Previous';
      component.field = 'is_active';

      expect(component._label).toBe('');
    });
  });

  describe('rendering', () => {
    const createModel = (): BaseModel => {
      const model = new BaseModel();

      model.fields = { is_active: { label: 'Aktív', title: 'Aktív' } };
      model['is_active'] = false;
      model.validationRules = { is_active: [] };

      return model;
    };
    const render = (inputs: Record<string, unknown>): void => {
      Object.entries(inputs).forEach(([key, value]) => fixture.componentRef.setInput(key, value));
      fixture.detectChanges();
    };
    const element = (): HTMLElement => fixture.nativeElement;
    const input = (): HTMLInputElement => element().querySelector('input');
    const labels = (): NodeListOf<HTMLLabelElement> => element().querySelectorAll('label');
    // the accessible name of a native input: aria-label, else the text of its label[for]
    const accessibleName = (target: HTMLInputElement): string =>
      target.getAttribute('aria-label') ??
      (target.labels?.[0]?.textContent ?? '').replace(/\s+/g, ' ').trim();
    // the elements of a role with the given name, like getByRole(role, { name })
    const allByRole = (role: 'checkbox' | 'switch', name: string): Array<HTMLInputElement> =>
      Array.from(element().querySelectorAll<HTMLInputElement>('input[type="checkbox"]')).filter(
        (box) => (box.getAttribute('role') ?? 'checkbox') === role && accessibleName(box) === name
      );
    const press = (target: HTMLInputElement, key: string): void => {
      target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      target.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true }));
    };

    describe('native checkbox', () => {
      it('should render a native checkbox instead of the button and the icon', () => {
        render({ field: 'is_active', model: createModel() });

        expect(element().querySelector('button')).toBeNull();
        expect(element().querySelector('fa-icon')).toBeNull();
        expect(input().type).toBe('checkbox');
        expect(input().classList).toContain('form-check-input');
        expect(input().id).toBe(`is_active${component.iterable}`);
        expect(input().getAttribute('name')).toBe(`is_active${component.iterable}`);
        expect(input().title).toBe('Aktív');
        expect(input().hasAttribute('role')).toBe(false);
        expect(allByRole('checkbox', 'Aktív').length).toBe(1);
      });

      it('should render the label after the box in a .form-check wrapper', () => {
        render({ field: 'is_active', model: createModel() });
        const wrapper = element().firstElementChild;

        expect(Array.from(wrapper.classList).sort()).toEqual(['dd-check', 'form-check']);
        expect(wrapper.firstElementChild).toBe(input());
        expect(labels().length).toBe(1);
        expect(wrapper.lastElementChild).toBe(labels()[0]);
        expect(Array.from(labels()[0].classList).sort()).toEqual([
          'dd-check-label',
          'form-check-label'
        ]);
        expect(labels()[0].htmlFor).toBe(input().id);
        expect(labels()[0].textContent.trim()).toBe('Aktív');
      });

      it('should follow the checked state of the model', () => {
        const model = createModel();

        model['is_active'] = true;
        render({ field: 'is_active', model });

        expect(input().checked).toBe(true);
      });

      it('should follow the label changes of the model', () => {
        render({ field: 'is_active', model: createModel() });
        const model = createModel();

        model.fields['is_active'].label = 'Engedélyezve';
        render({ model });

        expect(labels()[0].textContent.trim()).toBe('Engedélyezve');
        expect(input().title).toBe('Engedélyezve');
      });

      it('should toggle the value and emit it on clicks', () => {
        const model = createModel();
        const changed = vi.fn();

        component.changed.subscribe(changed);
        render({ field: 'is_active', model });

        input().click();
        fixture.detectChanges();

        expect(model['is_active']).toBe(true);
        expect(input().checked).toBe(true);
        expect(changed).toHaveBeenLastCalledWith(true);

        input().click();
        fixture.detectChanges();

        expect(model['is_active']).toBe(false);
        expect(input().checked).toBe(false);
        expect(changed).toHaveBeenLastCalledWith(false);
      });

      it('should toggle with Space as a focusable native checkbox', () => {
        const model = createModel();
        const changed = vi.fn();

        component.changed.subscribe(changed);
        render({ field: 'is_active', model });
        input().focus();

        expect(document.activeElement).toBe(input());
        expect(input().tabIndex).toBe(0);

        // Space on a focused native checkbox fires its activation (a click) in the browser;
        // jsdom does not synthesise it from the key events, so the activation is dispatched here.
        press(input(), ' ');
        input().click();
        fixture.detectChanges();

        expect(model['is_active']).toBe(true);
        expect(changed).toHaveBeenCalledExactlyOnceWith(true);
      });

      it('should toggle when the label is clicked', () => {
        const model = createModel();
        const changed = vi.fn();

        component.changed.subscribe(changed);
        render({ field: 'is_active', model });

        labels()[0].click();
        fixture.detectChanges();

        expect(model['is_active']).toBe(true);
        expect(input().checked).toBe(true);
        expect(changed).toHaveBeenCalledExactlyOnceWith(true);
      });

      it('should disable the input, not toggle, not emit and not take the focus when disabled', () => {
        const model = createModel();
        const changed = vi.fn();

        component.changed.subscribe(changed);
        render({ field: 'is_active', model, disabled: true });

        expect(input().disabled).toBe(true);
        expect(labels()[0].classList).toContain('is-disabled');

        input().click();
        labels()[0].click();
        input().focus();
        fixture.detectChanges();

        expect(model['is_active']).toBe(false);
        expect(input().checked).toBe(false);
        expect(changed).not.toHaveBeenCalled();
        expect(document.activeElement).not.toBe(input());
      });

      it('should bind the indeterminate DOM property and clear it on a click', () => {
        const model = createModel();
        const changed = vi.fn();

        component.changed.subscribe(changed);
        render({ field: 'is_active', model, indeterminate: true });

        expect(input().indeterminate).toBe(true);
        expect(input().matches(':indeterminate')).toBe(true);

        input().click();
        fixture.detectChanges();

        expect(input().indeterminate).toBe(false);
        expect(model['is_active']).toBe(true);
        expect(changed).toHaveBeenCalledExactlyOnceWith(true);

        render({ indeterminate: false });
        render({ indeterminate: true });

        expect(input().indeterminate).toBe(true);
      });

      it('should add the inputClass next to form-check-input', () => {
        render({ field: 'is_active', model: createModel(), inputClass: 'my-box' });

        expect(Array.from(input().classList).sort()).toEqual(['form-check-input', 'my-box']);
      });
    });

    describe('switch', () => {
      it('should render a role=switch checkbox in a .form-switch wrapper', () => {
        render({ field: 'is_active', model: createModel(), appearance: 'switch' });

        expect(input().type).toBe('checkbox');
        expect(input().getAttribute('role')).toBe('switch');
        expect(element().firstElementChild.classList).toContain('form-switch');
        expect(allByRole('switch', 'Aktív').length).toBe(1);
        expect(allByRole('checkbox', 'Aktív').length).toBe(0);
      });

      it('should render the default appearance like the check box', () => {
        render({ field: 'is_active', model: createModel(), appearance: 'check' });
        const check = element().innerHTML;

        render({ appearance: 'switch' });
        render({ appearance: 'check' });

        expect(element().innerHTML).toBe(check);
        expect(element().firstElementChild.classList).not.toContain('form-switch');
      });

      it('should toggle the switch with a click', () => {
        const model = createModel();

        render({ field: 'is_active', model, appearance: 'switch' });
        input().click();

        expect(model['is_active']).toBe(true);
      });

      it('should render the inline settings row with the help text', () => {
        const model = createModel();

        model.fields['is_active'].help = 'Az inaktív elem nem jelenik meg.';
        render({ field: 'is_active', model, appearance: 'switch', layout: 'inline' });
        const wrapper = element().firstElementChild;
        const help = wrapper.querySelector('small.form-text');

        expect(wrapper.classList).toContain('dd-switch-row');
        expect(help.textContent.trim()).toBe('Az inaktív elem nem jelenik meg.');
        expect(input().getAttribute('aria-describedby')).toBe(help.id);
        expect(help.id).toBe(`${input().id}_help`);
      });

      it('should keep the row layout inline even with showLabelAfter=false', () => {
        render({
          field: 'is_active',
          model: createModel(),
          appearance: 'switch',
          layout: 'inline',
          showLabelAfter: false
        });

        expect(element().querySelector('.dd-field')).toBeNull();
        expect(element().firstElementChild.classList).toContain('dd-switch-row');
        expect(labels()[0].classList).toContain('form-check-label');
      });

      it('should show the state as text that follows the value', () => {
        const model = createModel();

        render({ field: 'is_active', model, appearance: 'switch', stateText: true });
        const state = (): HTMLElement => element().querySelector('.dd-check-state');

        expect(element().firstElementChild.classList).toContain('dd-check-has-state');
        expect(state().getAttribute('aria-hidden')).toBe('true');
        expect(state().nextElementSibling).toBe(input());
        expect(state().textContent.trim()).toBe('Nem');

        input().click();
        fixture.detectChanges();

        expect(state().textContent.trim()).toBe('Igen');

        render({ stateTextOn: 'Be', stateTextOff: 'Ki' });

        expect(state().textContent.trim()).toBe('Be');
      });

      it('should not show the state text by default', () => {
        render({ field: 'is_active', model: createModel(), appearance: 'switch' });

        expect(element().querySelector('.dd-check-state')).toBeNull();
      });
    });

    describe('label placement', () => {
      it('should render the label above the box with showLabelAfter=false', () => {
        render({ field: 'is_active', model: createModel(), showLabelAfter: false });
        const field = element().firstElementChild;

        expect(field.classList).toContain('dd-field');
        expect(field.children[0].tagName).toBe('LABEL');
        expect(Array.from(field.children[0].classList)).toEqual(['form-label']);
        expect(field.children[1].classList).toContain('form-check');
        expect(field.children[1].firstElementChild).toBe(input());
        expect(
          element().querySelector('div.dd-field > label.form-label + div.form-check > input')
        ).toBe(input());
        expect(labels().length).toBe(1);
        expect(labels()[0].textContent.trim()).toBe('Aktív');
        expect(allByRole('checkbox', 'Aktív').length).toBe(1);
      });

      it('should keep an overridden labelClass above the box and mark it when disabled', () => {
        render({
          field: 'is_active',
          model: createModel(),
          showLabelAfter: false,
          labelClass: 'my-label',
          disabled: true
        });

        expect(Array.from(labels()[0].classList).sort()).toEqual(['is-disabled', 'my-label']);
      });

      it('should show the help and the error below the box above-labelled', () => {
        const model = createModel();

        model.validationErrors = ['is_active'];
        render({
          field: 'is_active',
          model,
          showLabelAfter: false,
          helpText: 'Segítség',
          errorText: 'Hibás.'
        });
        const field = element().firstElementChild;

        expect(field.children[2].textContent.trim()).toBe('Segítség');
        expect(field.children[3].textContent.trim()).toBe('Hibás.');
      });

      it('should render only the box with an aria-label when the label is hidden', () => {
        render({ field: 'is_active', model: createModel(), showLabel: false });

        expect(labels().length).toBe(0);
        expect(input().getAttribute('aria-label')).toBe('Aktív');
        expect(input().title).toBe('Aktív');
        expect(allByRole('checkbox', 'Aktív').length).toBe(1);
      });

      it('should render only the box when the label is hidden with showLabelAfter=false', () => {
        render({
          field: 'is_active',
          model: createModel(),
          showLabel: false,
          showLabelAfter: false
        });

        expect(element().querySelector('.dd-field')).toBeNull();
        expect(labels().length).toBe(0);
        expect(input().getAttribute('aria-label')).toBe('Aktív');
      });

      it('should not set an aria-label when the label is visible', () => {
        render({ field: 'is_active', model: createModel() });

        expect(input().hasAttribute('aria-label')).toBe(false);
      });

      it('should keep overridden labelClass and wrapperClass', () => {
        render({
          field: 'is_active',
          model: createModel(),
          labelClass: 'custom-label',
          wrapperClass: 'custom-wrapper'
        });

        expect(Array.from(element().firstElementChild.classList).sort()).toEqual([
          'custom-wrapper',
          'dd-check'
        ]);
        expect(Array.from(labels()[0].classList).sort()).toEqual([
          'custom-label',
          'dd-check-label'
        ]);
      });
    });

    describe('validation', () => {
      it('should mark the invalid field with is-invalid and aria-invalid', () => {
        const model = createModel();

        model.validationErrors = ['is_active'];
        render({ field: 'is_active', model });

        expect(input().classList).toContain('is-invalid');
        expect(input().getAttribute('aria-invalid')).toBe('true');
      });

      it('should not mark a valid field', () => {
        render({ field: 'is_active', model: createModel() });

        expect(input().classList).not.toContain('is-invalid');
        expect(input().hasAttribute('aria-invalid')).toBe(false);
        expect(input().hasAttribute('aria-describedby')).toBe(false);
        expect(input().hasAttribute('aria-required')).toBe(false);
        expect(element().querySelector('.dd-required')).toBeNull();
      });

      it('should mark a required field with aria-required and the asterisk', () => {
        const model = createModel();

        model.validationRules = { is_active: ['required'] };
        render({ field: 'is_active', model });

        expect(input().getAttribute('aria-required')).toBe('true');
        expect(labels()[0].querySelector('.dd-required').getAttribute('aria-hidden')).toBe('true');
        expect(accessibleName(input())).toBe('Aktív *');
      });

      it('should mark a required field above-labelled too', () => {
        const model = createModel();

        model.validationRules = { is_active: ['required'] };
        render({ field: 'is_active', model, showLabelAfter: false });

        expect(input().getAttribute('aria-required')).toBe('true');
        expect(labels()[0].querySelector('.dd-required')).not.toBeNull();
      });

      it('should show the error message of the model and describe the input with it', () => {
        const model = createModel();

        model.validationErrors = ['is_active'];
        model.getFieldErrorMessage = (): string => 'Az elfogadás kötelező.';
        render({ field: 'is_active', model, errorSuggestion: 'Jelölje be.' });
        const error = element().querySelector('.invalid-feedback');

        expect(error.textContent.trim()).toBe('Az elfogadás kötelező. Jelölje be.');
        expect(error.getAttribute('aria-live')).toBe('polite');
        expect(error.id).toBe(`${input().id}_error`);
        expect(input().getAttribute('aria-describedby')).toBe(error.id);
      });

      it('should describe the input with the help and the error text', () => {
        const model = createModel();

        model.validationErrors = ['is_active'];
        render({ field: 'is_active', model, helpText: 'Segítség', errorText: 'Hibás.' });

        expect(input().getAttribute('aria-describedby')).toBe(
          `${input().id}_help ${input().id}_error`
        );
      });

      it('should prefer the helpText input over the help of the model', () => {
        const model = createModel();

        model.fields['is_active'].help = 'A modell segítsége';
        render({ field: 'is_active', model, helpText: 'Saját segítség' });

        expect(element().querySelector('.form-text').textContent.trim()).toBe('Saját segítség');
      });
    });

    describe('fallbacks', () => {
      it('should not throw with a null model and fall back to a BaseModel', () => {
        expect(() => render({ model: null })).not.toThrow();
        expect(component._model).toBeInstanceOf(BaseModel);
        expect(input().id).toBe(`isValid${component.iterable}`);
      });

      it('should use isValid for field="undefined"', () => {
        render({ field: 'undefined' });

        expect(component._field).toBe('isValid');
        expect(input().id).toBe(`isValid${component.iterable}`);
      });

      it('should keep the host title and field attributes', () => {
        const host = TestBed.createComponent(CheckboxTestHostComponent);

        host.componentInstance.model.fields = { is_active: { label: 'Aktív' } };
        host.detectChanges();
        const hostElement: HTMLElement = host.nativeElement.querySelector(
          'dd-input-checkbox[field="is_active"]'
        );

        expect(hostElement).not.toBeNull();
        expect(hostElement.getAttribute('title')).toBe('Aktív státusz');
        expect(hostElement.querySelector('input').id.startsWith('is_active')).toBe(true);
        host.nativeElement.remove();
      });
    });

    describe('styles', () => {
      // the compiled component styles, without the encapsulation attributes and placeholders
      const css = (): string =>
        ((DdataInputCheckboxComponent as any).ɵcmp.styles as Array<string>)
          .join('\n')
          .replace(/\[_ngcontent-%COMP%\]|%NS%/g, '')
          .replace(/\s+/g, ' ')
          .replace(/\( /g, '(');

      it('should size the box and the switch with the tokens', () => {
        expect(css()).toContain('width: var(--dcms-size-icon, 1rem)');
        expect(css()).toContain('height: var(--dcms-size-icon, 1rem)');
        expect(css()).toContain(
          'border: 1px solid var(--dcms-control-border, var(--bs-border-color))'
        );
        expect(css()).toContain('border-radius: var(--bs-border-radius-sm, 0.25rem)');
        expect(css()).toContain('background-color: var(--dcms-primary-fill, var(--bs-primary))');
        expect(css()).toContain('border-color: var(--dcms-focus-ring, var(--bs-primary))');
        expect(css()).toContain('width: var(--dcms-space-2, 2rem)');
        expect(css()).toContain('height: var(--dcms-space-1-125, 1.125rem)');
        expect(css()).toContain(
          'background-size: var(--dcms-size-icon-sm, 0.875rem) var(--dcms-size-icon-sm, 0.875rem)'
        );
        expect(css()).toContain(
          'background-position: left var(--dcms-space-0-125, 0.125rem) center'
        );
        expect(css()).toContain(
          'radial-gradient(circle closest-side, var(--dcms-switch-thumb) 100%, transparent)'
        );
        expect(css()).toContain(
          '.dd-check.form-switch .form-check-input { --dcms-switch-thumb: var(--bs-body-bg); width: var(--dcms-space-2, 2rem); height: var(--dcms-space-1-125, 1.125rem); margin: 0; background-color: var(--dcms-control-border, var(--bs-border-color));'
        );
        expect(css()).toContain('--dcms-switch-thumb: var(--dcms-on-primary, var(--bs-white))');
      });

      it('should draw the switch without a data-URI image and without fixed colours', () => {
        expect(css()).not.toContain('data:');
        expect(css()).not.toMatch(/#[0-9a-f]{3,8}\b/i);
        expect(css()).not.toContain('dd-btn-neutral');
        expect(css()).not.toContain('opacity: .3');
      });

      it('should draw a 2px focus outline and no transition with reduced motion', () => {
        expect(css()).toContain('outline: 2px solid var(--dcms-focus-ring, var(--bs-primary))');
        expect(css()).toContain('outline-offset: 2px');
        expect(css()).toMatch(/@media \(prefers-reduced-motion: reduce\) \{[^}]*transition: none/);
      });
    });
  });
});
