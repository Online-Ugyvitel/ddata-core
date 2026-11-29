import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectorRef, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faSort } from '@fortawesome/free-solid-svg-icons';
import { DdataMultipleSelectComponent } from './multiple-select.component';
import { DialogContentWithOptionsInterface } from '../../../models/dialog/content/dialog-content.interface';
import { InputHelperService } from '../../../services/input/helper/input-helper.service';
import { DdataCoreModule, BaseModelInterface, FieldsInterface } from '@netdjw/ddata-core';

type MockModel = BaseModelInterface<unknown> & FieldsInterface<unknown>;

interface MockTagInterface {
  id: number;
  name: string;
  is_selected?: boolean;
  [key: string]: unknown;
}

interface MockModelWithSingleTagInterface {
  tag_id: number;
  tag: MockTagInterface | null;
  [key: string]: unknown;
}

describe('DdataMultipleSelectComponent', () => {
  let component: DdataMultipleSelectComponent;
  let fixture: ComponentFixture<DdataMultipleSelectComponent>;
  // Mock objects for testing
  const mockTag1: MockTagInterface = { id: 1, name: 'Test Tag 1' };
  const mockTag2: MockTagInterface = { id: 2, name: 'Test Tag 2' };
  const mockTag3: MockTagInterface = { id: 3, name: 'Test Tag 3' };
  const mockModel = {
    tags: [mockTag1, mockTag2],
    getObjectFieldName: (): string => 'tags',
    validationErrors: [] as Array<unknown>
  };
  const mockDialogSettings: DialogContentWithOptionsInterface = {
    createEditComponent: undefined,
    listComponent: null,
    listOptions: {
      isModal: true,
      multipleSelectEnabled: true,
      isSelectionList: true,
      selectedElements: [mockTag1, mockTag2],
      loadData: false
    }
  };

  beforeEach(async () => {
    // Mock injector service
    let randCharsCounter = 0;
    const mockInjector = {
      get: vi
        .fn()
        .mockName('get')
        .mockReturnValue({
          validateFieldValue: vi.fn().mockName('validateFieldValue').mockReturnValue([]),
          createUniqueId: vi.fn().mockName('createUniqueId').mockReturnValue('test-id-123'),
          // the pure helpers of the real service, they do not use `this`
          getErrorText: InputHelperService.prototype.getErrorText,
          buildDescribedBy: InputHelperService.prototype.buildDescribedBy,
          randChars: vi
            .fn()
            .mockName('randChars')
            .mockImplementation(() => `test-random-chars-${++randCharsCounter}`),
          getLabel: vi.fn().mockName('getLabel').mockReturnValue('Test Label'),
          getPlaceholder: vi.fn().mockName('getPlaceholder').mockReturnValue('Test Placeholder'),
          getPrepend: vi.fn().mockName('getPrepend').mockReturnValue('Test Prepend'),
          getAppend: vi.fn().mockName('getAppend').mockReturnValue('Test Append'),
          isRequired: vi.fn().mockName('isRequired').mockReturnValue(true),
          validateField: vi.fn().mockName('validateField').mockReturnValue(true)
        })
    };

    // Set up the mock injector before TestBed configuration
    Object.defineProperty(DdataCoreModule, 'InjectorInstance', {
      value: mockInjector,
      writable: true
    });

    await TestBed.configureTestingModule({
      declarations: [DdataMultipleSelectComponent],
      imports: [FormsModule, FontAwesomeModule],
      providers: [{ provide: InputHelperService, useValue: mockInjector.get() }],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(DdataMultipleSelectComponent);
    component = fixture.componentInstance;

    // Set up component with minimal mock data - don't call detectChanges yet
    component.model = mockModel as unknown as MockModel;
    component.field = 'tags';
    component.mode = 'multiple';
    component.dialogSettings = mockDialogSettings;

    // Don't call fixture.detectChanges() here - let individual tests handle it
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Component Properties', () => {
    it('should have default values for inputs', () => {
      const mockChangeDetectorRef = {
        detectChanges: vi.fn().mockName('ChangeDetectorRef.detectChanges')
      };
      const newComponent = new DdataMultipleSelectComponent(mockChangeDetectorRef as any);

      expect(newComponent.wrapperClass).toBe('dd-field');
      expect(newComponent.inputBlockClass).toBe('dd-field-control');
      expect(newComponent.inputBlockExtraClass).toBe('');
      expect(newComponent.unselectedText).toBe('Válassz');
      expect(newComponent.mode).toBe('multiple');
      expect(newComponent.isRequired).toBe(false);
      expect(newComponent.disabledAppearance).toBe(false);
      expect(newComponent.disabled).toBe(false);
      expect(newComponent.addEmptyOption).toBe(true);
      expect(newComponent.field).toBe('id');
      expect(newComponent.text).toBe('name');
      expect(newComponent.valueField).toBe('id');
    });

    it('should generate unique id', () => {
      component.field = 'test_field';
      const id1 = component.id;
      const mockChangeDetectorRef = {
        detectChanges: vi.fn().mockName('ChangeDetectorRef.detectChanges')
      };
      const newComponent = new DdataMultipleSelectComponent(mockChangeDetectorRef as any);

      newComponent.field = 'test_field';
      const id2 = newComponent.id;

      expect(id1).toContain('test_field_');
      expect(id2).toContain('test_field_');
      expect(id1).not.toBe(id2);
    });
  });

  describe('dialogSettings setter', () => {
    it('should set dialog settings when value is provided', () => {
      const settings = { ...mockDialogSettings };

      component.dialogSettings = settings;

      expect(component.dialogSettings).toBe(settings);
    });

    it('should log error when null value is provided', () => {
      vi.spyOn(console, 'error').mockReturnValue(undefined);

      component.dialogSettings = null;

      expect(console.error).toHaveBeenCalledWith(
        'You try to use dd-select as multiple select, but not defined dialogSettings. Please define it.'
      );
    });

    it('should log error when undefined value is provided', () => {
      vi.spyOn(console, 'error').mockReturnValue(undefined);

      component.dialogSettings = undefined;

      expect(console.error).toHaveBeenCalledWith(
        'You try to use dd-select as multiple select, but not defined dialogSettings. Please define it.'
      );
    });
  });

  describe('Modal Management', () => {
    it('should show modal and trigger change detection', () => {
      component.isModalVisible = false;
      // Get the actual change detector from the component
      const componentChangeDetector = (
        component as unknown as {
          changeDetector: ChangeDetectorRef;
        }
      ).changeDetector;

      vi.spyOn(componentChangeDetector, 'detectChanges').mockReturnValue(undefined);

      component.showModal();

      expect(component.isModalVisible).toBe(true);
      expect(componentChangeDetector.detectChanges).toHaveBeenCalledWith();
    });

    it('should hide modal', () => {
      component.isModalVisible = true;

      component.hideModal();

      expect(component.isModalVisible).toBe(false);
    });
  });

  describe('Event Emission', () => {
    it('should emit selected event', () => {
      vi.spyOn(component.selected, 'emit').mockReturnValue(undefined);
      const testEvent = { test: 'data' };

      component.selectedEmit(testEvent);

      expect(component.selected.emit).toHaveBeenCalledWith(testEvent);
    });

    it('should emit selectModel event', () => {
      vi.spyOn(component.selectModel, 'emit').mockReturnValue(undefined);
      const testEvent = { test: 'data' };

      component.selectModelEmit(testEvent);

      expect(component.selectModel.emit).toHaveBeenCalledWith(testEvent);
    });
  });

  describe('selectModelEmit for multiple mode', () => {
    beforeEach(() => {
      component.mode = 'multiple';
      component.model = { tags: [] } as unknown as MockModel;
      component.field = 'tags';
    });

    it('should set is_selected to true on event', () => {
      const event: MockTagInterface = { id: 4, name: 'New Tag' };

      vi.spyOn(component.selectModel, 'emit').mockReturnValue(undefined);

      component.selectModelEmit(event);

      expect(event.is_selected).toBe(true);
    });

    it('should add event to model field array', () => {
      const event = { id: 4, name: 'New Tag' };

      vi.spyOn(component.selectModel, 'emit').mockReturnValue(undefined);

      component.selectModelEmit(event);

      expect(component.model[component.field]).toContain(event);
    });

    it('should emit selectModel event for multiple mode', () => {
      const event = { id: 4, name: 'New Tag' };

      vi.spyOn(component.selectModel, 'emit').mockReturnValue(undefined);

      component.selectModelEmit(event);

      expect(component.selectModel.emit).toHaveBeenCalledWith(event);
    });
  });

  describe('selectModelEmit for single mode', () => {
    beforeEach(() => {
      component.mode = 'single';
      component.model = { tag_id: 0, tag: null } as unknown as MockModel;
      component.field = 'tag_id';
    });

    it('should set object and id for single mode', () => {
      const event = { id: 5, name: 'Single Tag' };

      vi.spyOn(component.selectModel, 'emit').mockReturnValue(undefined);

      component.selectModelEmit(event);

      expect((component.model as unknown as MockModelWithSingleTagInterface).tag).toBe(event);
      expect((component.model as unknown as MockModelWithSingleTagInterface).tag_id).toBe(5);
      expect(component.selectModel.emit).toHaveBeenCalledWith(event);
    });
  });

  describe('deleteFromMultipleSelectedList', () => {
    beforeEach(() => {
      // Set up model with tags
      component.model = {
        tags: [mockTag1, mockTag2, mockTag3]
      } as unknown as MockModel;
      component.field = 'tags';

      // Set up dialog settings with selected elements
      component.dialogSettings = {
        ...mockDialogSettings,
        listOptions: {
          ...mockDialogSettings.listOptions,
          selectedElements: [mockTag1, mockTag2, mockTag3]
        }
      };
    });

    it('should remove item from model field array', () => {
      component.deleteFromMultipleSelectedList(mockTag2 as unknown as MockModel);

      expect(component.model[component.field]).toEqual([mockTag1, mockTag3]);
      expect(component.model[component.field]).not.toContain(mockTag2);
    });

    it('should remove item from dialog selectedElements', () => {
      component.deleteFromMultipleSelectedList(mockTag2 as unknown as MockModel);

      expect(component.dialogSettings.listOptions.selectedElements).toEqual([mockTag1, mockTag3]);
      expect(component.dialogSettings.listOptions.selectedElements).not.toContain(mockTag2);
    });

    it('should handle removing first item', () => {
      component.deleteFromMultipleSelectedList(mockTag1 as unknown as MockModel);

      expect(component.model[component.field]).toEqual([mockTag2, mockTag3]);
      expect(component.dialogSettings.listOptions.selectedElements).toEqual([mockTag2, mockTag3]);
    });

    it('should handle removing last item', () => {
      component.deleteFromMultipleSelectedList(mockTag3 as unknown as MockModel);

      expect(component.model[component.field]).toEqual([mockTag1, mockTag2]);
      expect(component.dialogSettings.listOptions.selectedElements).toEqual([mockTag1, mockTag2]);
    });

    it('should handle removing non-existent item gracefully', () => {
      const originalModelArray = [...component.model[component.field]];
      const originalDialogArray = [...component.dialogSettings.listOptions.selectedElements];
      const nonExistentItem = { id: 999, name: 'Non-existent' };

      component.deleteFromMultipleSelectedList(nonExistentItem as unknown as MockModel);

      expect(component.model[component.field]).toEqual(originalModelArray);
      expect(component.dialogSettings.listOptions.selectedElements).toEqual(originalDialogArray);
    });

    it('should handle empty arrays gracefully', () => {
      component.model[component.field] = [];
      component.dialogSettings.listOptions.selectedElements = [];

      component.deleteFromMultipleSelectedList(mockTag1 as unknown as MockModel);

      expect(component.model[component.field]).toEqual([]);
      expect(component.dialogSettings.listOptions.selectedElements).toEqual([]);
    });

    it('should only remove one occurrence of duplicate items', () => {
      // Add duplicate
      component.model[component.field] = [mockTag1, mockTag2, mockTag1];
      component.dialogSettings.listOptions.selectedElements = [mockTag1, mockTag2, mockTag1];

      component.deleteFromMultipleSelectedList(mockTag1 as unknown as MockModel);

      // Should remove only first occurrence
      expect(component.model[component.field]).toEqual([mockTag2, mockTag1]);
      expect(component.dialogSettings.listOptions.selectedElements).toEqual([mockTag2, mockTag1]);
    });
  });

  describe('Required Field Asterisk Display', () => {
    it('should show asterisk when required then hide after toggled off', () => {
      component.model = {
        tags: [],
        validationErrors: [],
        getObjectFieldName: () => 'tags'
      } as unknown as MockModel;
      component.field = 'tags';
      component.showLabel = true;
      component.labelText = 'Tags';
      component.isRequired = true;

      fixture.detectChanges();
      const label = fixture.nativeElement.querySelector('label') as HTMLLabelElement;

      expect(label).toBeTruthy();
      expect(label.textContent).toContain('Tags');
      expect(label.textContent).toContain('*');
      expect(fixture.nativeElement.querySelector('label span[aria-hidden="true"]')).toBeTruthy();

      component.isRequired = false; // triggers setter => markForCheck
      fixture.detectChanges();
      const labelAfter = fixture.nativeElement.querySelector('label') as HTMLLabelElement;

      expect(labelAfter).toBeTruthy();
      expect(labelAfter.textContent).toContain('Tags');
      expect(fixture.nativeElement.querySelector('label span[aria-hidden="true"]')).toBeFalsy();
      expect(labelAfter.textContent).not.toMatch(/\*\s*$/); // no trailing asterisk
    });
  });

  describe('Utility Methods and Edge Cases', () => {
    it('should call markForCheck when isRequired setter invoked', () => {
      // Access private changeDetector through casting
      const cdRef = (
        component as unknown as {
          changeDetector: ChangeDetectorRef;
        }
      ).changeDetector;

      vi.spyOn(cdRef, 'markForCheck').mockReturnValue(undefined);

      component.isRequired = true;
      component.isRequired = false;

      expect(cdRef.markForCheck).toHaveBeenCalledTimes(2);
    });

    it('should derive object field name by stripping _id suffix', () => {
      component.field = 'tag_id';

      expect(component.getObjectFieldName()).toBe('tag');
    });

    it('should return full field when no _id suffix present', () => {
      component.field = 'category';

      expect(component.getObjectFieldName()).toBe('category');
    });

    it('trackByFn should return item when provided', () => {
      const item = { id: 123 };

      expect(component.trackByFn(0, item)).toBe(item);
    });

    it('trackByFn should fallback to index when item is null/undefined', () => {
      expect(component.trackByFn(5, null)).toBe(5);
      expect(component.trackByFn(7, undefined)).toBe(7);
    });

    it('should expose selectedModelName based on underlying object field', () => {
      component.field = 'tag_id';
      component.text = 'name';
      component.model = {
        tag_id: 1,
        tag: { id: 1, name: 'Primary Tag' }
      } as unknown as MockModel;

      expect(component.selectedModelName).toBe('Primary Tag');
    });

    it('should build template context with item and remove callback', () => {
      const item = { id: 1, name: 'A' };

      component.field = 'tags';
      component.model = { tags: [item] } as unknown as MockModel;
      const context = component.getSelectedItemContext(item as never);

      expect(context.$implicit).toBe(item);

      context.remove();

      expect(component.model['tags'].length).toBe(0);
    });

    it('should resolve selectedModelName for a field without _id suffix', () => {
      component.field = 'category';
      component.text = 'name';
      component.valueField = 'id';
      component.items = [{ id: 3, name: 'Third' }];
      component.model = { category: 3 } as unknown as MockModel;

      expect(component.selectedModelName).toBe('Third');
    });

    it('should keep the plain value for a field without _id suffix on single select', () => {
      component.mode = 'single';
      component.field = 'category';
      component.model = { category: 0 } as unknown as MockModel;

      component.selectModelEmit({ id: 3, name: 'Third' });

      expect(component.model['category']).toBe(3);
    });

    it('showModal should log error and not open when dialogSettings missing', () => {
      vi.spyOn(console, 'error').mockReturnValue(undefined);
      // Force internal dialog settings to undefined
      (
        component as unknown as {
          internalDialogSettings?: DialogContentWithOptionsInterface;
        }
      ).internalDialogSettings = undefined; // access private for test
      component.isModalVisible = false;

      component.showModal();

      expect(console.error).toHaveBeenCalledWith(
        'dialogSettings is not defined. Cannot show modal.'
      );

      expect(component.isModalVisible).toBe(false);
    });

    it('deleteFromMultipleSelectedList should not throw without dialogSettings', () => {
      component.model = { tags: [mockTag1] } as unknown as MockModel;
      component.field = 'tags';
      // Force internal dialog settings removal
      (
        component as unknown as {
          internalDialogSettings?: DialogContentWithOptionsInterface;
        }
      ).internalDialogSettings = undefined; // access private for test

      expect(() =>
        component.deleteFromMultipleSelectedList(mockTag1 as unknown as MockModel)
      ).not.toThrow();
    });
  });
  describe('selection edge cases', () => {
    const select = (): HTMLElement => fixture.nativeElement.querySelector('.multiple-select');
    const tags = (): Array<HTMLElement> =>
      Array.from(fixture.nativeElement.querySelectorAll('dd-tag'));
    const render = (inputs: Record<string, unknown>): void => {
      Object.entries(inputs).forEach(([key, value]) => fixture.componentRef.setInput(key, value));
      fixture.detectChanges();
    };

    it('should show the unselected text for an empty selection', () => {
      render({ mode: 'multiple', field: 'tags', model: { tags: [] }, items: [] });

      expect(select().textContent.trim()).toBe('-- Válassz --');
      expect(tags().length).toBe(0);
    });

    it('should show one selected item', () => {
      render({ mode: 'multiple', field: 'tags', model: { tags: [mockTag1] }, items: [mockTag1] });

      expect(select().textContent.trim()).toBe('1 elem kiválasztva');
      expect(tags().length).toBe(1);
    });

    it('should show very many selected items', () => {
      const many = Array.from({ length: 500 }, (_, i) => ({ id: i, name: `Tag ${i}` }));

      render({ mode: 'multiple', field: 'tags', model: { tags: [...many] }, items: many });

      expect(select().textContent.trim()).toBe('500 elem kiválasztva');
      expect(tags().length).toBe(500);
    });

    it('should clear the multiple selection item by item', () => {
      const model = { tags: [mockTag1, mockTag2] };
      const settings: DialogContentWithOptionsInterface = {
        listOptions: { selectedElements: [mockTag1, mockTag2] }
      };

      render({ mode: 'multiple', field: 'tags', model, dialogSettings: settings });

      tags()[0].dispatchEvent(new CustomEvent('delete'));
      fixture.detectChanges();
      tags()[0].dispatchEvent(new CustomEvent('delete'));
      fixture.componentRef.setInput('model', { ...model });
      fixture.detectChanges();

      expect(model.tags).toEqual([]);
      expect(settings.listOptions.selectedElements).toEqual([]);
      expect(select().textContent.trim()).toBe('-- Válassz --');
      expect(tags().length).toBe(0);
    });

    it.each([null, undefined, 'not an array'])(
      'should not fail to delete from a %j selection',
      (value) => {
        component.model = { tags: value } as unknown as MockModel;
        component.field = 'tags';

        expect(() =>
          component.deleteFromMultipleSelectedList(mockTag1 as unknown as MockModel)
        ).not.toThrow();
        expect(component.model['tags']).toBe(value);
      }
    );

    it('should show an empty name for a selected value that is not in the items', () => {
      component.mode = 'single';
      component.field = 'category';
      component.items = [{ id: 1, name: 'First' }];
      component.model = { category: 999 } as unknown as MockModel;

      expect(component.selectedModelName).toBe('');
    });

    it('should show an empty name when there are no items', () => {
      component.mode = 'single';
      component.field = 'category';
      component.items = null;
      component.model = { category: 1 } as unknown as MockModel;

      expect(component.selectedModelName).toBe('');
    });

    it('should render the name of the selected single item', () => {
      render({
        mode: 'single',
        field: 'category',
        items: [{ id: 2, name: 'Second' }],
        model: { category: 2 }
      });

      expect(select().textContent.trim()).toBe('Second');
    });

    it('should fall back to the id when the value field is missing on single select', () => {
      component.mode = 'single';
      component.field = 'tag_id';
      component.valueField = 'code';
      component.model = { tag_id: 0, tag: null } as unknown as MockModel;

      component.selectModelEmit({ id: 7, name: 'Seventh' });

      expect(component.model['tag_id']).toBe(7);
      expect(component.model['tag']).toEqual({ id: 7, name: 'Seventh', is_selected: true });
    });

    it('should use the value field on single select', () => {
      component.mode = 'single';
      component.field = 'tag_id';
      component.valueField = 'code';
      component.model = { tag_id: 0, tag: null } as unknown as MockModel;

      component.selectModelEmit({ id: 7, code: 'SEVEN' });

      expect(component.model['tag_id']).toBe('SEVEN');
    });

    it('should not open the dialog when disabled', () => {
      render({ mode: 'multiple', field: 'tags', model: { tags: [] }, disabled: true });

      select().click();

      expect(component.isModalVisible).toBe(false);
      expect(select().getAttribute('tabindex')).toBe('-1');
    });
  });

  describe('form field skeleton', () => {
    const FIELD = 'tags';
    const withMessages = (options: {
      errors: Array<string>;
      help?: string;
      message?: string;
    }): MockModel =>
      ({
        ...mockModel,
        validationErrors: options.errors,
        fields: { tags: { label: 'Címkék', title: 'Címkék', help: options.help } },
        getFieldErrorMessage: options.message ? () => options.message : undefined
      }) as unknown as MockModel;
    const query = (selector: string): HTMLElement => fixture.nativeElement.querySelector(selector);
    const render = (extra: Record<string, unknown> = {}): void => {
      fixture.componentRef.setInput('model', withMessages({ errors: [] }));
      Object.entries(extra).forEach(([key, value]) => fixture.componentRef.setInput(key, value));
      fixture.detectChanges();
    };
    const describedBy = (): Array<string> =>
      (query('.multiple-select').getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);

    it('should render the label above the .dd-control without a colon', () => {
      render({ showLabel: true, labelText: 'Címke', isRequired: true });

      expect(query('.dd-field > .dd-field-label-row > label.form-label')).not.toBeNull();
      expect(query('label').textContent.replace(/\s+/g, ' ').trim()).toBe('Címke *');
      expect(query('.dd-required').getAttribute('aria-hidden')).toBe('true');
      expect(query('.dd-field-control .dd-control .multiple-select')).not.toBeNull();
      expect(query('.multiple-select').getAttribute('aria-required')).toBe('true');
    });

    it('should render the chevron as an aria-hidden icon', () => {
      render({});

      expect(query('.dd-control .dd-control-chevron').getAttribute('aria-hidden')).toBe('true');
    });

    it('should not render the label row without a label', () => {
      render({ showLabel: false });

      expect(query('label')).toBeNull();
      expect(query('.dd-field-label-row')).toBeNull();
    });

    it('should render the help text and reference it', () => {
      render({ helpText: 'Súgó' });

      expect(query('.form-text').textContent.trim()).toBe('Súgó');
      expect(describedBy()).toEqual([query('.form-text').id]);
    });

    it('should render the help of the model', () => {
      render({ model: withMessages({ errors: [], help: 'Súgó a modellből' }) });

      expect(query('.form-text').textContent.trim()).toBe('Súgó a modellből');
    });

    it('should render the error message with the suggestion, the icon and aria attributes', () => {
      render({
        model: withMessages({ errors: [FIELD], message: 'Kötelező mező.' }),
        errorSuggestion: 'Válassz egyet.'
      });
      const error = query('.invalid-feedback.d-flex');

      expect(error.querySelector('span').textContent).toBe('Kötelező mező. Válassz egyet.');
      expect(error.querySelector('fa-icon').getAttribute('aria-hidden')).toBe('true');
      expect(query('.dd-control').classList).toContain('is-invalid');
      expect(query('.multiple-select').getAttribute('aria-invalid')).toBe('true');
      expect(describedBy()).toEqual([error.id]);

      fixture.componentRef.setInput('errorText', 'Saját üzenet');
      fixture.detectChanges();

      expect(query('.invalid-feedback span').textContent).toBe('Saját üzenet Válassz egyet.');
    });

    it('should only mark the border when the model has no message', () => {
      render({ model: withMessages({ errors: [FIELD] }) });

      expect(query('.invalid-feedback')).toBeNull();
      expect(query('.dd-control').classList).toContain('is-invalid');
      expect(query('.multiple-select').getAttribute('aria-invalid')).toBe('true');
    });

    it('should not render a message or aria-invalid for a valid field', () => {
      render({ errorText: 'Nem látszhat' });

      expect(query('.invalid-feedback')).toBeNull();
      expect(query('.multiple-select').hasAttribute('aria-invalid')).toBe(false);
      expect(query('.multiple-select').hasAttribute('aria-describedby')).toBe(false);
    });

    it('should render the size, the layout and the disabled state', () => {
      render({ size: 'sm', layout: 'inline', disabled: true });

      expect(query('.dd-control').classList).toContain('dd-control-sm');
      expect(query('.dd-control').classList).toContain('is-disabled');
      expect(query('.dd-field').classList).toContain('dd-field-inline');
    });

    it('should render the prepend and the append inside the control', () => {
      render({ prepend: 'Ft', append: 'db' });

      expect(
        Array.from(fixture.nativeElement.querySelectorAll('.dd-control > .dd-control-affix')).map(
          (affix) => (affix as HTMLElement).textContent.trim()
        )
      ).toEqual(['Ft', 'db']);
    });

    it('should use a custom chevron icon', () => {
      render({ chevronIcon: faSort });

      expect(query('.dd-control-chevron svg').getAttribute('data-icon')).toBe('sort');
    });

    it('should keep the help and the error in the label column of the inline layout', () => {
      render({
        layout: 'inline',
        helpText: 'Súgó',
        model: withMessages({ errors: [FIELD], message: 'Kötelező mező.' })
      });

      expect(
        query('.dd-field-inline > .dd-field-label-col > .dd-field-label-row > label')
      ).not.toBeNull();
      expect(query('.dd-field-label-col > .form-text').textContent.trim()).toBe('Súgó');
      expect(query('.dd-field-label-col > .invalid-feedback')).not.toBeNull();
      expect(query('.dd-field-inline > .form-text')).toBeNull();
      expect(query('.dd-field-inline > .dd-field-block .multiple-select')).not.toBeNull();
    });

    it('should render the help and the error after the control in the stacked layout', () => {
      render({ helpText: 'Súgó', model: withMessages({ errors: [FIELD], message: 'Hiba.' }) });

      expect(query('.dd-field-label-col')).toBeNull();
      // the selected items stand between the control and the messages
      expect(query('.dd-field > .dd-field-block ~ .form-text + .invalid-feedback')).not.toBeNull();
    });
  });

  describe('accessible combobox trigger', () => {
    const query = (selector: string): HTMLElement => fixture.nativeElement.querySelector(selector);
    const trigger = (): HTMLElement => query('.multiple-select[role="combobox"]');
    const render = (extra: Record<string, unknown> = {}): void => {
      fixture.componentRef.setInput('model', { ...mockModel, tags: [] });
      fixture.componentRef.setInput('field', 'tags');
      Object.entries(extra).forEach(([key, value]) => fixture.componentRef.setInput(key, value));
      fixture.detectChanges();
    };
    const press = (key: string): KeyboardEvent => {
      const event = new KeyboardEvent('keydown', { key, cancelable: true });

      trigger().dispatchEvent(event);

      return event;
    };

    it('should take its accessible name from the label through aria-labelledby', () => {
      render({ labelText: 'Címkék', isRequired: true });
      const label = query('label');

      expect(label.id).toBe(component.labelId);
      expect(label.id).not.toBe('');
      expect(trigger().getAttribute('aria-labelledby')).toBe(label.id);
      expect(trigger().hasAttribute('aria-label')).toBe(false);
      // the asterisk is aria-hidden, so it is not part of the name
      expect(label.querySelector('.dd-required').getAttribute('aria-hidden')).toBe('true');
    });

    it('should use aria-label instead when the label is hidden', () => {
      render({ labelText: 'Címkék', showLabel: false });

      expect(query('label')).toBeNull();
      expect(trigger().hasAttribute('aria-labelledby')).toBe(false);
      expect(trigger().getAttribute('aria-label')).toBe('Címkék');
    });

    it('should be focusable and announce the dialog popup', () => {
      render();

      expect(trigger().getAttribute('tabindex')).toBe('0');
      expect(trigger().getAttribute('aria-haspopup')).toBe('dialog');
      expect(trigger().getAttribute('aria-expanded')).toBe('false');
    });

    it.each(['Enter', ' '])('should open the dialog with the %j key like a click', (key) => {
      render();
      const showModal = vi.spyOn(component, 'showModal').mockImplementation(() => undefined);
      const event = press(key);

      expect(showModal).toHaveBeenCalledTimes(1);
      expect(event.defaultPrevented).toBe(true);
    });

    it('should ignore other keys', () => {
      render();
      const showModal = vi.spyOn(component, 'showModal').mockImplementation(() => undefined);
      const event = press('a');

      expect(showModal).not.toHaveBeenCalled();
      expect(event.defaultPrevented).toBe(false);
    });

    it('should not open the dialog from the keyboard when disabled', () => {
      render({ disabled: true });
      const showModal = vi.spyOn(component, 'showModal').mockImplementation(() => undefined);

      press('Enter');

      expect(showModal).not.toHaveBeenCalled();
      expect(trigger().getAttribute('tabindex')).toBe('-1');
      expect(trigger().getAttribute('aria-disabled')).toBe('true');
    });

    it('should report the expanded state while the dialog is open', () => {
      render({ dialogSettings: { listOptions: { selectedElements: [] } } });

      press('Enter');

      expect(component.isModalVisible).toBe(true);
      expect(trigger().getAttribute('aria-expanded')).toBe('true');
    });
  });

  describe('selected elements block', () => {
    it('should default the extra class to a flex row without grid columns', () => {
      expect(component.selectedElementsBlockExtraClass).toBe('d-flex flex-wrap');
    });

    it('should apply the extra class to the selected items when the label is shown', () => {
      fixture.componentRef.setInput('model', { ...mockModel, tags: [{ id: 1, name: 'Egy' }] });
      fixture.componentRef.setInput('field', 'tags');
      fixture.detectChanges();
      const block = fixture.nativeElement.querySelector('dd-tag').parentElement as HTMLElement;

      expect(block.className).not.toContain('col-md-9');
      expect(block.classList).toContain('d-flex');
      expect(block.classList).toContain('flex-wrap');
    });
  });
});
