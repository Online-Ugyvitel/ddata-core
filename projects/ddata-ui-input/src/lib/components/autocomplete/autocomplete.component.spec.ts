// @ts-nocheck -- the spec uses loosely typed mock models, sources, events and private members
import {
  ChangeDetectionStrategy,
  Component,
  NgModule,
  TemplateRef,
  ViewChild
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseModel, DdataCoreModule } from '@netdjw/ddata-core';
import { of, Subject, throwError } from 'rxjs';
import { DdataUiInputModule } from '../../ddata-ui-input.module';
import { InputHelperService } from '../../services/input/helper/input-helper.service';
import { DdataAutocompleteComponent } from './autocomplete.component';

@Component({
  selector: 'dd-test-autocomplete-host',
  template: `
    <div data-bs-theme="dark">
      <dd-autocomplete [model]="m" field="partner_id" [search]="s" [itemTemplate]="t" />
    </div>
    <ng-template #t let-label="label"
      ><span class="own-item">{{ label }}</span></ng-template
    >
  `,
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
class TestAutocompleteHostComponent {
  @ViewChild(DdataAutocompleteComponent) autocomplete: DdataAutocompleteComponent;
  @ViewChild('t') ownItem: TemplateRef<unknown>;
  m = Object.assign(new BaseModel(), {
    fields: { partner_id: { label: 'Partner' } },
    partner_id: null
  });

  s = vi.fn(() => of([{ id: 1, name: 'Kovács Kft.' }]));
}

// the host is compiled ahead of time, so it needs a module that knows dd-autocomplete
@NgModule({
  declarations: [TestAutocompleteHostComponent],
  imports: [DdataUiInputModule]
})
class TestAutocompleteHostModule {}

describe('DdataAutocompleteComponent', () => {
  let component: DdataAutocompleteComponent;
  let fixture: ComponentFixture<DdataAutocompleteComponent>;
  let element: HTMLElement;
  let helperServiceSpy: any;
  let model: BaseModel;
  let search: ReturnType<typeof vi.fn>;
  const partners = [
    { id: 1, name: 'Kovács Kft.', email: 'info@kovacs.hu' },
    { id: 2, name: 'Kovách és Társa', email: 'iroda@kovach.hu' },
    { id: 3, name: 'Kovacsics Bt.', disabled: true, disabledReason: 'Inaktív partner' }
  ];
  const recentItems = [
    { id: 7, name: 'Nagy Bt.' },
    { id: 8, name: 'Kiss Zrt.' }
  ];
  const input = (): HTMLInputElement => element.querySelector('input');
  const control = (): HTMLElement => element.querySelector('.dd-control');
  const pane = (): HTMLElement | null => document.querySelector('.cdk-overlay-pane');
  const listbox = (): HTMLElement | null => document.querySelector('[role="listbox"]');
  const options = (): Array<HTMLElement> =>
    Array.from(document.querySelectorAll<HTMLElement>('[role="option"]'));
  const option = (name: string): HTMLElement | undefined =>
    options().find((item) => item.getAttribute('title') === name);
  const status = (): string => element.querySelector('[role="status"]').textContent.trim();
  const message = (): string =>
    document.querySelector('.dd-autocomplete-message')?.textContent.trim() ?? '';
  const panelButton = (selector: string): HTMLButtonElement => document.querySelector(selector);
  const render = (inputs: Record<string, unknown> = {}): void => {
    Object.entries({ field: 'partner_id', model, search, ...inputs }).forEach(([key, value]) =>
      fixture.componentRef.setInput(key, value)
    );
    fixture.detectChanges();
  };
  const focus = (): void => {
    input().focus();
    fixture.detectChanges();
  };
  const type = (value: string): void => {
    input().value = value;
    input().dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  };
  const tick = (ms = 300): void => {
    vi.advanceTimersByTime(ms);
    fixture.detectChanges();
  };
  const key = (eventKey: string, init: KeyboardEventInit = {}): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', {
      key: eventKey,
      bubbles: true,
      cancelable: true,
      ...init
    });

    input().dispatchEvent(event);
    fixture.detectChanges();

    return event;
  };
  const mousedown = (target: Element): MouseEvent => {
    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true });

    target.dispatchEvent(event);
    fixture.detectChanges();

    return event;
  };
  const click = (target: HTMLElement): void => {
    target.click();
    fixture.detectChanges();
  };
  const typeAndWait = (value: string): void => {
    type(value);
    tick();
  };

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
      imports: [DdataUiInputModule, TestAutocompleteHostModule],
      providers: [{ provide: InputHelperService, useValue: spy }]
    }).compileComponents();

    helperServiceSpy = TestBed.inject(InputHelperService) as any;
    DdataCoreModule.InjectorInstance = {
      get: (token: never) => TestBed.inject(token)
    };
    helperServiceSpy.randChars.mockReturnValue('random123');
    helperServiceSpy.getTitle.mockReturnValue('Partner címe');
    helperServiceSpy.getLabel.mockReturnValue('Partner');
    helperServiceSpy.getPlaceholder.mockReturnValue('Keress partnert');
    helperServiceSpy.getPrepend.mockReturnValue('');
    helperServiceSpy.getAppend.mockReturnValue('');
    helperServiceSpy.isRequired.mockReturnValue(false);
    helperServiceSpy.validateField.mockReturnValue(true);

    vi.useFakeTimers();
    model = new BaseModel();
    model.fields = { partner_id: { title: 'Partner', label: 'Partner' } };
    model['partner_id'] = null;
    search = vi.fn((query: string) =>
      of(partners.filter((partner) => partner.name.toLowerCase().includes(query.toLowerCase())))
    );
    fixture = TestBed.createComponent(DdataAutocompleteComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    document.body.appendChild(element);
  });

  afterEach(() => {
    fixture.destroy();
    element.remove();
    vi.useRealTimers();
  });

  describe('field skeleton', () => {
    it('should have the documented defaults', () => {
      expect(component.text).toBe('name');
      expect(component.valueField).toBe('id');
      expect(component.descriptionField).toBeNull();
      expect(component.recent).toBeNull();
      expect(component.resolve).toBeNull();
      expect(component.createNew).toBeNull();
      expect(component.itemTemplate).toBeNull();
      expect(component.minLength).toBe(0);
      expect(component.debounce).toBe(300);
      expect(component.maxResults).toBe(8);
      expect(component.emptyText).toBe('Nincs találat');
      expect(component.loadingText).toBe('Betöltés…');
      expect(component.searchErrorText).toBe('A keresés nem sikerült');
      expect(component.recentHeading).toBe('Legutóbbiak');
      expect(component.wrapperClass).toBe('dd-field');
      expect(component.labelClass).toBe('form-label');
      expect(component.inputBlockClass).toBe('dd-field-control');
      expect(component.inputBlockExtraClass).toBe('');
      expect(component.inputClass).toBe('form-control');
      expect(component.size).toBe('md');
      expect(component.random).toBe('random123');
    });

    it('should log a missing model, fields or field', () => {
      const error = vi.spyOn(console, 'error').mockReturnValue(undefined);
      const noFields = new BaseModel();

      component.model = null;
      expect(error).toHaveBeenCalledWith('The input-box component get undefined model');

      noFields.fields = null;
      component.model = noFields;
      expect(error).toHaveBeenCalledWith(`Your ${noFields.model_name}'s 'fields' field is`, null);

      component.field = 'missing';
      component.model = new BaseModel();
      expect(error).toHaveBeenCalledWith(
        `The ${new BaseModel().model_name}'s missing field is `,
        undefined
      );
    });

    it('should read the metadata of the field', () => {
      model.fields.partner_id.help = 'A számla partnere';
      model.validationRules = { partner_id: ['required'] };
      helperServiceSpy.isRequired.mockReturnValue(true);
      helperServiceSpy.getPrepend.mockReturnValue('P');
      helperServiceSpy.getAppend.mockReturnValue('A');
      render();

      expect(component._label).toBe('Partner');
      expect(component._title).toBe('Partner címe');
      expect(component._help).toBe('A számla partnere');
      expect(component._isRequired).toBe(true);
      expect(element.querySelector('label').getAttribute('for')).toBe('partner_id_random123');
      expect(element.querySelector('.dd-required')).not.toBeNull();
      expect(input().getAttribute('aria-required')).toBe('true');
      expect(input().placeholder).toBe('Keress partnert');
      expect(
        Array.from(element.querySelectorAll('.dd-control-affix')).map((affix) => affix.textContent)
      ).toEqual(['P', 'A']);
      expect(element.querySelector('.form-text').textContent).toBe('A számla partnere');
      expect(input().getAttribute('aria-describedby')).toBe('partner_id_random123_help');
    });

    it('should not be required without validation rules', () => {
      render();

      expect(component.model).toBe(model);
      expect(component._isRequired).toBe(false);
      expect(helperServiceSpy.isRequired).not.toHaveBeenCalled();
      expect(input().hasAttribute('aria-required')).toBe(false);
      expect(input().hasAttribute('aria-describedby')).toBe(false);
    });

    it('should accept the label, prefix and suffix texts, "undefined" as empty', () => {
      component.field = 'undefined';
      component.labelText = 'Vevő';
      component.prepend = '#';
      component.append = 'ID';

      expect(component._field).toBe('isValid');
      expect(component._label).toBe('Vevő');
      expect(component._prepend).toBe('#');
      expect(component._append).toBe('ID');

      component.labelText = 'undefined';
      component.prepend = 'undefined';
      component.append = 'undefined';

      expect(component._label).toBe('');
      expect(component._prepend).toBe('');
      expect(component._append).toBe('');
    });

    it('should use the placeholder input before the model placeholder', () => {
      render({ placeholder: 'Név vagy adószám' });

      expect(input().placeholder).toBe('Név vagy adószám');
    });

    it('should hide the label and use the small size', () => {
      render({ showLabel: false, size: 'sm' });

      expect(element.querySelector('label')).toBeNull();
      expect(control().classList).toContain('dd-control-sm');
    });

    it('should keep the label, help and error in the label column of an inline field', () => {
      model.validationErrors = ['partner_id'];
      render({ layout: 'inline', helpText: 'Segítség', errorText: 'Válassz partnert' });
      const column = element.querySelector('.dd-field-inline > .dd-field-label-col');

      expect(column.querySelector('label')).not.toBeNull();
      expect(column.querySelector('.form-text').textContent).toBe('Segítség');
      expect(column.querySelector('.invalid-feedback')).not.toBeNull();
    });

    it('should be invalid with the error message in aria-describedby (validation)', () => {
      model.validationRules = { partner_id: ['required'] };
      model.validationErrors = ['partner_id'];
      render({ errorText: 'Válassz partnert' });
      const error = element.querySelector('.invalid-feedback');

      expect(control().classList).toContain('is-invalid');
      expect(input().getAttribute('aria-invalid')).toBe('true');
      expect(error.id).toBe('partner_id_random123_error');
      expect(error.textContent).toContain('Válassz partnert');
      expect(input().getAttribute('aria-describedby')).toContain(error.id);
    });

    it('should validate a required field without a selection on blur', () => {
      model.validationRules = { partner_id: ['required'] };
      helperServiceSpy.validateField.mockImplementation((target, field) => {
        target.validationErrors.push(field);

        return false;
      });
      const changed = vi.fn();

      render({ errorText: 'Válassz partnert' });
      component.changed.subscribe(changed);
      focus();
      input().blur();
      fixture.detectChanges();

      expect(helperServiceSpy.validateField).toHaveBeenCalledWith(model, 'partner_id');
      expect(input().getAttribute('aria-invalid')).toBe('true');
      expect(changed).not.toHaveBeenCalled();
    });

    it('should show the selected text only in view only mode', () => {
      helperServiceSpy.getPrepend.mockReturnValue('P');
      helperServiceSpy.getAppend.mockReturnValue('A');
      model['partner_id'] = 1;
      render({ isViewOnly: true, resolve: () => of(partners[0]) });
      const view = element.querySelector('.dd-field-block > div');

      expect(input()).toBeNull();
      expect(view.textContent.trim()).toBe('Kovács Kft.');
      expect(view.id).toBe('partner_id_random123');
      expect(element.querySelectorAll('.dd-control-affix')).toHaveLength(2);

      component.open();
      tick();

      expect(pane()).toBeNull();
    });

    it('should focus the input with autoFocus', () => {
      fixture.componentRef.setInput('autoFocus', true);
      render();
      component.ngAfterViewInit();

      expect(document.activeElement).toBe(input());
    });
  });

  describe('combobox', () => {
    it('should be a combobox with list autocomplete, closed at first', () => {
      render();

      expect(input().getAttribute('role')).toBe('combobox');
      expect(input().getAttribute('aria-autocomplete')).toBe('list');
      expect(input().getAttribute('aria-haspopup')).toBe('listbox');
      expect(input().getAttribute('aria-expanded')).toBe('false');
      expect(input().getAttribute('autocomplete')).toBe('off');
      expect(input().hasAttribute('aria-controls')).toBe(false);
      expect(input().hasAttribute('aria-activedescendant')).toBe(false);
      expect(input().hasAttribute('aria-busy')).toBe(false);
      expect(element.querySelector('.dd-autocomplete-toggle fa-icon')).not.toBeNull();
      expect(pane()).toBeNull();
      expect(status()).toBe('');
    });

    it('should search "kov" once after 300 ms and select the option with Enter (success)', () => {
      const selected = vi.fn();
      const changed = vi.fn();
      const queryChange = vi.fn();

      render();
      component.selected.subscribe(selected);
      component.changed.subscribe(changed);
      component.queryChange.subscribe(queryChange);
      focus();
      type('k');
      tick(100);
      type('ko');
      tick(100);
      type('kov');
      tick(299);

      expect(search).not.toHaveBeenCalled();

      tick(1);

      expect(search).toHaveBeenCalledTimes(1);
      expect(search).toHaveBeenCalledWith('kov');
      expect(queryChange.mock.calls.map(([value]) => value)).toEqual(['k', 'ko', 'kov']);
      expect(input().getAttribute('aria-expanded')).toBe('true');
      expect(input().getAttribute('aria-controls')).toBe(listbox().id);
      expect(options()).toHaveLength(3);
      expect(status()).toBe('3 találat');

      key('ArrowDown');

      expect(input().getAttribute('aria-activedescendant')).toBe(options()[0].id);
      expect(options()[0].classList).toContain('active');
      expect(document.activeElement).toBe(input());
      const enter = key('Enter');

      expect(enter.defaultPrevented).toBe(true);
      expect(model['partner_id']).toBe(1);
      expect(input().value).toBe('Kovács Kft.');
      expect(selected).toHaveBeenCalledWith(partners[0]);
      expect(changed).toHaveBeenCalledWith(model);
      expect(pane()).toBeNull();
      expect(input().getAttribute('aria-expanded')).toBe('false');
      expect(status()).toBe('');
    });

    it('should show the options with highlight, a long text with ellipsis and title', () => {
      render({ descriptionField: 'email' });
      focus();
      typeAndWait('kov');
      const first = option('Kovács Kft.');

      expect(first.querySelector('mark').textContent).toBe('Kov');
      expect(first.querySelector('.dd-autocomplete-option-text')).not.toBeNull();
      expect(first.querySelector('.dd-autocomplete-option-description').textContent).toBe(
        'info@kovacs.hu'
      );
    });

    it('should show only the result of the last request (switchMap)', () => {
      const first = new Subject();
      const second = new Subject();

      search.mockReturnValueOnce(first).mockReturnValueOnce(second);
      render();
      focus();
      typeAndWait('ko');
      typeAndWait('kov');

      expect(first.observed).toBe(false);

      first.next([{ id: 9, name: 'Régi' }]);
      second.next([partners[0]]);
      fixture.detectChanges();

      expect(options().map((item) => item.title)).toEqual(['Kovács Kft.']);
    });

    it('should not search the same trimmed text again (distinctUntilChanged)', () => {
      render();
      focus();
      typeAndWait('kov');
      typeAndWait('kov ');

      expect(search).toHaveBeenCalledTimes(1);
    });

    it('should not search under minLength', () => {
      render({ minLength: 2 });
      focus();
      typeAndWait('k');

      expect(search).not.toHaveBeenCalled();
      expect(pane()).toBeNull();

      typeAndWait('ko');

      expect(search).toHaveBeenCalledWith('ko');
      expect(pane()).not.toBeNull();

      typeAndWait('k');

      expect(pane()).toBeNull();
    });

    it('should be busy with a spinner while loading', () => {
      const pending = new Subject();

      search.mockReturnValue(pending);
      render({ createNew: { label: 'Új partner', run: vi.fn() } });
      focus();
      typeAndWait('kov');

      expect(input().getAttribute('aria-busy')).toBe('true');
      expect(listbox().getAttribute('aria-busy')).toBe('true');
      expect(element.querySelector('.dd-autocomplete-toggle fa-icon[animation="spin"]')).not.toBe(
        null
      );
      expect(message()).toBe('Betöltés…');
      expect(status()).toBe('Betöltés…');
      // no create footer while loading
      expect(document.querySelector('.dd-autocomplete-footer')).toBeNull();

      key('ArrowDown');

      expect(input().hasAttribute('aria-activedescendant')).toBe(false);

      pending.next(partners);
      fixture.detectChanges();

      expect(input().hasAttribute('aria-busy')).toBe(false);
      expect(status()).toBe('3 találat');
    });

    it('should tell when nothing is found', () => {
      render();
      focus();
      typeAndWait('xyz');

      expect(message()).toBe('Nincs találat a(z) „xyz” kifejezésre.');
      expect(status()).toBe('Nincs találat');
      expect(options()).toHaveLength(0);
    });

    it('should show maxResults options and the narrow search row', () => {
      const many = Array.from({ length: 10 }, (_, index) => ({ id: index, name: `Kov ${index}` }));

      search.mockReturnValue(of(many));
      render({ maxResults: 8 });
      focus();
      typeAndWait('kov');

      expect(options()).toHaveLength(8);
      expect(document.querySelector('.dd-autocomplete-more').textContent.trim()).toBe(
        'Szűkítsd a keresést'
      );
      expect(status()).toBe('8+ találat. Szűkítsd a keresést.');
    });

    it('should show a search error with "Újra", apart from the validation (error)', () => {
      search.mockReturnValueOnce(throwError(() => new Error('network')));
      render();
      focus();
      typeAndWait('kov');
      const row = document.querySelector('.dd-autocomplete-error');

      expect(row.textContent).toContain('A keresés nem sikerült');
      expect(row.querySelector('fa-icon')).not.toBeNull();
      expect(status()).toBe('A keresés nem sikerült');
      expect(control().classList).not.toContain('is-invalid');
      expect(input().hasAttribute('aria-invalid')).toBe(false);
      const retry = panelButton('.dd-autocomplete-retry');

      expect(retry.textContent.trim()).toBe('Újra');
      expect(mousedown(retry).defaultPrevented).toBe(true);
      click(retry);

      expect(search).toHaveBeenCalledTimes(2);
      expect(search).toHaveBeenLastCalledWith('kov');
      expect(options()).toHaveLength(3);
    });

    it('should copy the theme to a role-less pane as wide as the field, at least 340px', () => {
      const wrapper = document.createElement('div');

      wrapper.setAttribute('data-bs-theme', 'dark');
      document.body.appendChild(wrapper);
      wrapper.appendChild(element);
      render();
      focus();
      typeAndWait('kov');

      expect(pane().getAttribute('data-bs-theme')).toBe('dark');
      expect(pane().classList).toContain('dd-picker-panel');
      expect(pane().classList).toContain('dd-autocomplete-pane');
      expect(pane().id).toBe('partner_id_random123_panel');
      expect(pane().hasAttribute('role')).toBe(false);
      expect(pane().style.minWidth).toBe('21.25rem');
      expect(listbox().getAttribute('aria-label')).toBe('Találatok: Partner');
      expect(control().classList).toContain('is-open');
      wrapper.remove();
    });

    it('should name the listbox without a field label', () => {
      helperServiceSpy.getLabel.mockReturnValue('');
      render();
      focus();
      typeAndWait('kov');

      expect(listbox().getAttribute('aria-label')).toBe('Találatok');
    });

    it('should give the listbox, the options and the combobox to role queries (a11y)', () => {
      render();
      focus();
      typeAndWait('kov');
      const byRole = (role: string, name?: string): Array<Element> =>
        Array.from(document.querySelectorAll(`[role="${role}"]`)).filter(
          (node) => !name || (node.getAttribute('aria-label') ?? node.textContent).includes(name)
        );

      expect(byRole('combobox')).toEqual([input()]);
      expect(byRole('listbox')).toHaveLength(1);
      expect(byRole('option', 'Kovách és Társa')).toHaveLength(1);
      expect(status()).toBe('3 találat');
    });
  });

  describe('recent items', () => {
    let recent: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      recent = vi.fn(() => of(recentItems));
    });

    it('should show the recent items under "Legutóbbiak" on focus of an empty field', () => {
      render({ recent });
      focus();

      expect(recent).toHaveBeenCalledTimes(1);
      expect(search).not.toHaveBeenCalled();
      expect(
        document.querySelector('[role="group"] .dd-autocomplete-heading').textContent
      ).toContain('Legutóbbiak');
      expect(options().map((item) => item.title)).toEqual(['Nagy Bt.', 'Kiss Zrt.']);
      expect(status()).toBe('Legutóbbiak: 2 elem');
    });

    it('should show no panel for an empty field without recent', () => {
      render();
      focus();
      click(input());
      key('ArrowDown');

      expect(pane()).toBeNull();
      expect(search).not.toHaveBeenCalled();
    });

    it('should show no panel for an empty recent list', () => {
      render({ recent: () => of([]) });
      focus();

      expect(pane()).toBeNull();
    });

    it('should not load the recent items on focus of a filled field', () => {
      render({ recent });
      input().value = 'kov';
      component.query = 'kov';
      focus();

      expect(recent).not.toHaveBeenCalled();
    });

    it('should go back to the recent items when the text is deleted', () => {
      render({ recent });
      focus();
      typeAndWait('kov');

      expect(options()).toHaveLength(3);

      typeAndWait('');

      expect(recent).toHaveBeenCalledTimes(2);
      expect(options().map((item) => item.title)).toEqual(['Nagy Bt.', 'Kiss Zrt.']);
    });

    it('should retry failing recent items', () => {
      recent.mockReturnValueOnce(throwError(() => new Error('network')));
      render({ recent });
      focus();

      expect(document.querySelector('.dd-autocomplete-error')).not.toBeNull();

      click(panelButton('.dd-autocomplete-retry'));

      expect(recent).toHaveBeenCalledTimes(2);
      expect(options()).toHaveLength(2);
    });
  });

  describe('keyboard', () => {
    const openWithResults = (inputs: Record<string, unknown> = {}): void => {
      render(inputs);
      focus();
      typeAndWait('kov');
    };

    it('should move with ↓ / ↑, wrap, and go back to the input above the first option', () => {
      openWithResults();

      key('ArrowDown');
      key('ArrowDown');
      key('ArrowDown');

      expect(component.activeIndex).toBe(2);

      key('ArrowDown');

      expect(component.activeIndex).toBe(0);
      const up = key('ArrowUp');

      expect(up.defaultPrevented).toBe(true);
      expect(component.activeIndex).toBe(-1);
      expect(input().hasAttribute('aria-activedescendant')).toBe(false);

      key('ArrowUp');

      expect(component.activeIndex).toBe(2);
      expect(input().getAttribute('aria-activedescendant')).toBe('partner_id_random123_option_2');
    });

    it('should open with ↓ on the first and with ↑ on the last option', () => {
      openWithResults();
      key('Escape');

      expect(pane()).toBeNull();

      key('ArrowDown');

      expect(pane()).not.toBeNull();
      expect(component.activeIndex).toBe(0);

      key('Escape');
      key('ArrowUp');

      expect(component.activeIndex).toBe(2);
    });

    it('should load the text of the field when it opens without loaded items', () => {
      render();
      focus();
      input().value = 'kov';
      component.query = 'kov';
      key('ArrowDown');

      expect(search).toHaveBeenCalledWith('kov');
      expect(component.activeIndex).toBe(0);
    });

    it('should activate the first option when the items arrive after ↓', () => {
      const pending = new Subject();

      search.mockReturnValue(pending);
      render();
      focus();
      component.query = 'kov';
      key('ArrowDown');

      expect(component.activeIndex).toBe(-1);

      pending.next(partners);
      fixture.detectChanges();

      expect(component.activeIndex).toBe(0);
    });

    it('should open with Alt+↓ without an active option', () => {
      openWithResults();
      key('Escape');
      const event = key('ArrowDown', { altKey: true });

      expect(event.defaultPrevented).toBe(true);
      expect(pane()).not.toBeNull();
      expect(component.activeIndex).toBe(-1);
    });

    it('should close with Escape, and clear the text and the selection with a second one', () => {
      const selected = vi.fn();
      const outer = vi.fn();

      openWithResults();
      key('ArrowDown');
      key('Enter');
      component.selected.subscribe(selected);
      key('ArrowDown');
      document.addEventListener('keydown', outer);

      expect(pane()).not.toBeNull();
      const first = key('Escape');

      expect(first.defaultPrevented).toBe(true);
      expect(outer).not.toHaveBeenCalled();
      expect(pane()).toBeNull();
      expect(input().value).toBe('Kovács Kft.');
      const second = key('Escape');

      expect(second.defaultPrevented).toBe(true);
      expect(input().value).toBe('');
      expect(model['partner_id']).toBeNull();
      expect(selected).toHaveBeenCalledWith(null);
      const third = key('Escape');

      expect(third.defaultPrevented).toBe(false);
      expect(outer).toHaveBeenCalledTimes(1);
      document.removeEventListener('keydown', outer);
    });

    it('should close with Tab and move on without selecting (a11y)', () => {
      const selected = vi.fn();

      openWithResults();
      component.selected.subscribe(selected);
      key('ArrowDown');
      const tab = key('Tab');

      expect(tab.defaultPrevented).toBe(false);
      expect(pane()).toBeNull();
      expect(selected).not.toHaveBeenCalled();
      expect(model['partner_id']).toBeNull();
    });

    it('should leave Enter alone when nothing is active and nothing can be created', () => {
      render();
      focus();

      expect(key('Enter').defaultPrevented).toBe(false);

      typeAndWait('kov');

      expect(key('Enter').defaultPrevented).toBe(false);
      expect(pane()).not.toBeNull();
    });

    it('should not select a disabled option', () => {
      const selected = vi.fn();

      openWithResults();
      component.selected.subscribe(selected);
      key('ArrowUp');
      const option3 = option('Kovacsics Bt.');

      expect(option3.getAttribute('aria-disabled')).toBe('true');
      expect(option3.textContent).toContain('Inaktív partner');
      expect(key('Enter').defaultPrevented).toBe(true);
      expect(selected).not.toHaveBeenCalled();

      click(option3);

      expect(selected).not.toHaveBeenCalled();
      expect(pane()).not.toBeNull();
    });

    it('should ignore other keys', () => {
      openWithResults();
      const event = key('a');

      expect(event.defaultPrevented).toBe(false);
      expect(pane()).not.toBeNull();
    });

    it('should open an empty result with ↓ without an active option', () => {
      render();
      focus();
      typeAndWait('xyz');
      key('Escape');
      key('ArrowDown');

      expect(pane()).not.toBeNull();
      expect(component.activeIndex).toBe(-1);
    });

    it('should not open for a result that arrives without focus or open()', () => {
      render();
      component.retry();
      fixture.detectChanges();

      expect(search).not.toHaveBeenCalled();

      component.state = { status: 'error', query: 'kov', isRecent: false, items: [] };
      component.retry();
      fixture.detectChanges();

      expect(search).toHaveBeenCalledWith('kov');
      expect(pane()).toBeNull();
    });

    it('should not move without options', () => {
      render({ createNew: { label: 'Új partner', run: vi.fn() } });
      focus();
      typeAndWait('xyz');
      key('ArrowDown');

      expect(component.activeIndex).toBe(-1);
    });
  });

  describe('mouse', () => {
    it('should select a clicked option, the focus stays in the input', () => {
      const selected = vi.fn();

      render();
      component.selected.subscribe(selected);
      focus();
      typeAndWait('kov');
      const target = option('Kovách és Társa');

      expect(mousedown(target).defaultPrevented).toBe(true);
      click(target);

      expect(selected).toHaveBeenCalledWith(partners[1]);
      expect(model['partner_id']).toBe(2);
      expect(document.activeElement).toBe(input());
      expect(pane()).toBeNull();
    });

    it('should open on a click of the input', () => {
      render({ recent: () => of(recentItems) });
      focus();
      key('Escape');

      expect(pane()).toBeNull();

      click(input());

      expect(pane()).not.toBeNull();

      click(input());

      expect(pane()).not.toBeNull();
    });

    it('should toggle the panel with the chevron, the focus goes to the input', () => {
      render({ recent: () => of(recentItems) });
      const toggle = element.querySelector('.dd-autocomplete-toggle');

      expect(toggle.getAttribute('aria-hidden')).toBe('true');
      expect(mousedown(toggle).defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(input());
      expect(pane()).not.toBeNull();

      mousedown(toggle);

      expect(pane()).toBeNull();
    });

    it('should close on an outside click without taking the focus back', () => {
      const outside = document.createElement('button');

      document.body.appendChild(outside);
      render();
      focus();
      typeAndWait('kov');
      outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      outside.focus();
      outside.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      fixture.detectChanges();

      expect(pane()).toBeNull();
      expect(document.activeElement).toBe(outside);
      outside.remove();
    });

    it('should open a programmatic open() when the items arrive, even without focus', () => {
      render();
      component.query = 'kov';
      component.open();
      fixture.detectChanges();

      expect(pane()).not.toBeNull();

      // an outside click closes it
      document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      fixture.detectChanges();

      expect(pane()).toBeNull();
    });
  });

  describe('blur', () => {
    it('should close without giving the focus back and without a later search', () => {
      render();
      focus();
      typeAndWait('kov');
      type('kova');
      input().blur();
      fixture.detectChanges();
      tick();

      expect(pane()).toBeNull();
      expect(search).toHaveBeenCalledTimes(1);
      expect(document.activeElement).not.toBe(input());
    });

    it('should give a changed text the selected text back', () => {
      render();
      focus();
      typeAndWait('kov');
      key('ArrowDown');
      key('Enter');
      type('Kovács Kft. x');
      input().blur();
      fixture.detectChanges();

      expect(input().value).toBe('Kovács Kft.');
      expect(model['partner_id']).toBe(1);
      expect(helperServiceSpy.validateField).not.toHaveBeenCalled();
    });

    it('should keep a typed text without a selection', () => {
      render();
      focus();
      type('kov');
      input().blur();
      fixture.detectChanges();

      expect(input().value).toBe('kov');
      expect(model['partner_id']).toBeNull();
    });
  });

  describe('selection', () => {
    const selectFirst = (): void => {
      focus();
      typeAndWait('kov');
      key('ArrowDown');
      key('Enter');
    };

    it('should mark the selected option when it opens again', () => {
      render();
      selectFirst();
      key('ArrowDown');
      const first = option('Kovács Kft.');

      expect(first.getAttribute('aria-selected')).toBe('true');
      expect(first.classList).toContain('is-selected');
      expect(first.querySelector('.dd-autocomplete-check')).not.toBeNull();
      expect(option('Kovách és Társa').getAttribute('aria-selected')).toBe('false');
    });

    it('should clear the selection with the "Kijelölés törlése" button', () => {
      const selected = vi.fn();
      const queryChange = vi.fn();

      render();
      selectFirst();
      component.selected.subscribe(selected);
      component.queryChange.subscribe(queryChange);
      const clear = element.querySelector<HTMLButtonElement>('.dd-autocomplete-clear');

      expect(clear.getAttribute('aria-label')).toBe('Kijelölés törlése');
      expect(clear.getAttribute('tabindex')).toBe('-1');
      expect(mousedown(clear).defaultPrevented).toBe(true);
      click(clear);

      expect(model['partner_id']).toBeNull();
      expect(selected).toHaveBeenCalledWith(null);
      expect(queryChange).toHaveBeenCalledWith('');
      expect(input().value).toBe('');
      expect(document.activeElement).toBe(input());
      expect(element.querySelector('.dd-autocomplete-clear')).toBeNull();
    });

    it('should clear the selection when the text is deleted', () => {
      const selected = vi.fn();

      render();
      selectFirst();
      component.selected.subscribe(selected);
      type('');

      expect(selected).toHaveBeenCalledWith(null);
      expect(model['partner_id']).toBeNull();
    });

    it('should clear a model value that has no selected item', () => {
      const selected = vi.fn();

      model['partner_id'] = 5;
      render();
      component.selected.subscribe(selected);
      component.clear();

      expect(model['partner_id']).toBeNull();
      expect(selected).toHaveBeenCalledWith(null);
    });

    it('should clear nothing when the field is empty', () => {
      const selected = vi.fn();

      render();
      component.selected.subscribe(selected);
      component.clear();

      expect(selected).not.toHaveBeenCalled();
    });

    it('should emit changed only when the validated field is valid', () => {
      const changed = vi.fn();

      model.validationRules = { partner_id: ['required'] };
      helperServiceSpy.validateField.mockReturnValueOnce(false);
      render();
      component.changed.subscribe(changed);
      selectFirst();

      expect(helperServiceSpy.validateField).toHaveBeenCalledWith(model, 'partner_id');
      expect(changed).not.toHaveBeenCalled();

      component.selectItem(partners[1]);

      expect(changed).toHaveBeenCalledWith(model);
    });

    it('should write null for an item without a value', () => {
      render();
      component.selectItem({ name: 'Nincs ID' });

      expect(model['partner_id']).toBeNull();
      expect(component.query).toBe('Nincs ID');
    });

    it('should read the text and the value from own fields', () => {
      search.mockReturnValue(of([{ code: 'P1', label: 'Péter' }]));
      render({ text: 'label', valueField: 'code' });
      selectFirst();

      expect(model['partner_id']).toBe('P1');
      expect(input().value).toBe('Péter');
    });
  });

  describe('createNew', () => {
    const created = { id: 99, name: 'Új cég' };
    let run: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      run = vi.fn(() => of(created));
    });

    it('should create and select the new item with Enter without an active option', () => {
      const createdSpy = vi.fn();
      const selected = vi.fn();

      render({ createNew: { label: 'Új partner', run } });
      component.created.subscribe(createdSpy);
      component.selected.subscribe(selected);
      focus();
      typeAndWait(' Új cég ');

      expect(message()).toBe('Nincs találat a(z) „Új cég” kifejezésre.');
      expect(document.querySelector('.dd-autocomplete-hint').textContent.trim()).toBe(
        'Enter: új partner'
      );
      expect(panelButton('.dd-autocomplete-create').textContent.trim()).toBe(
        '+ Új partner: „Új cég”'
      );
      const enter = key('Enter');

      expect(enter.defaultPrevented).toBe(true);
      expect(run).toHaveBeenCalledWith('Új cég');
      expect(selected).toHaveBeenCalledWith(created);
      expect(createdSpy).toHaveBeenCalledWith(created);
      expect(model['partner_id']).toBe(99);
      expect(input().value).toBe('Új cég');
      expect(pane()).toBeNull();
    });

    it('should create with the footer button', () => {
      render({ createNew: { label: 'Új partner', run } });
      focus();
      typeAndWait('kov');
      click(panelButton('.dd-autocomplete-create'));

      expect(run).toHaveBeenCalledWith('kov');
      expect(model['partner_id']).toBe(99);
    });

    it('should select the active option with Enter, not create', () => {
      render({ createNew: { label: 'Új partner', run } });
      focus();
      typeAndWait('kov');
      key('ArrowDown');
      key('Enter');

      expect(run).not.toHaveBeenCalled();
      expect(model['partner_id']).toBe(1);
    });

    it('should only close for a create action without a result', () => {
      const createdSpy = vi.fn();

      run.mockReturnValue(undefined);
      render({ createNew: { label: 'Új partner', run } });
      component.created.subscribe(createdSpy);
      focus();
      typeAndWait('Új cég');
      key('Enter');

      expect(run).toHaveBeenCalledTimes(1);
      expect(pane()).toBeNull();
      expect(createdSpy).not.toHaveBeenCalled();
      expect(model['partner_id']).toBeNull();
    });

    it('should show a failed create with "Újra" that runs it again', () => {
      run.mockReturnValueOnce(throwError(() => new Error('network')));
      render({ createNew: { label: 'Új partner', run } });
      focus();
      typeAndWait('Új cég');
      key('Enter');

      expect(document.querySelector('.dd-autocomplete-error')).not.toBeNull();

      click(panelButton('.dd-autocomplete-retry'));

      expect(run).toHaveBeenCalledTimes(2);
      expect(model['partner_id']).toBe(99);
    });

    it('should create nothing without a text or an action', () => {
      render({ createNew: { label: 'Új partner', run } });
      component.runCreate();
      fixture.componentRef.setInput('createNew', null);
      component.query = 'kov';
      component.runCreate();

      expect(run).not.toHaveBeenCalled();
      expect(component.createLabel).toBe('');
    });
  });

  describe('resolve', () => {
    it('should resolve the text of an ID in the model', () => {
      const resolve = vi.fn(() => of(partners[0]));

      model['partner_id'] = 1;
      render({ resolve });

      expect(resolve).toHaveBeenCalledWith(1);
      expect(input().value).toBe('Kovács Kft.');
      expect(element.querySelector('.dd-autocomplete-clear')).not.toBeNull();
    });

    it('should keep the field empty for an unknown ID', () => {
      model['partner_id'] = 1;
      render({ resolve: () => of(null) });

      expect(input().value).toBe('');
    });

    it('should log a failed resolve', () => {
      const error = vi.spyOn(console, 'error').mockReturnValue(undefined);
      const failure = new Error('network');

      model['partner_id'] = 1;
      render({ resolve: () => throwError(() => failure) });

      expect(error).toHaveBeenCalledWith('dd-autocomplete: resolve failed', failure);
    });

    it('should ignore a late resolve after the value changed', () => {
      const pending = new Subject();

      model['partner_id'] = 1;
      render({ resolve: () => pending });
      model['partner_id'] = 2;
      pending.next(partners[0]);
      fixture.detectChanges();

      expect(input().value).toBe('');
    });

    it('should not resolve an empty value or without resolve', () => {
      const resolve = vi.fn(() => of(partners[0]));

      render({ resolve });

      expect(resolve).not.toHaveBeenCalled();
      const other = new BaseModel();

      other.fields = model.fields;
      other['partner_id'] = 1;
      fixture.componentRef.setInput('resolve', null);
      render({ model: other });

      expect(input().value).toBe('');
    });

    it('should keep the selected item for a new model with the same value', () => {
      const resolve = vi.fn(() => of(partners[0]));
      const other = new BaseModel();

      model['partner_id'] = 1;
      render({ resolve });
      other.fields = model.fields;
      other['partner_id'] = '1';
      render({ model: other });

      expect(resolve).toHaveBeenCalledTimes(1);
      expect(input().value).toBe('Kovács Kft.');
    });

    it('should follow a new field', () => {
      const resolve = vi.fn(() => of(partners[1]));

      model.fields.customer_id = { label: 'Vevő' };
      model['customer_id'] = 2;
      render({ resolve });
      render({ field: 'customer_id' });

      expect(resolve).toHaveBeenCalledWith(2);
      expect(input().value).toBe('Kovách és Társa');
    });
  });

  describe('disabled', () => {
    it('should not open and have no clear button', () => {
      const recent = vi.fn(() => of(recentItems));

      model['partner_id'] = 1;
      render({ disabled: true, recent, resolve: () => of(partners[0]) });

      expect(input().disabled).toBe(true);
      expect(control().classList).toContain('is-disabled');
      expect(element.querySelector('.dd-autocomplete-clear')).toBeNull();

      component.open();
      mousedown(element.querySelector('.dd-autocomplete-toggle'));
      component.onKeydown(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      fixture.detectChanges();

      expect(pane()).toBeNull();
      expect(recent).not.toHaveBeenCalled();
    });
  });

  describe('destroy', () => {
    it('should close the panel and end the subscriptions', () => {
      const pending = new Subject();
      const resolving = new Subject();
      const creating = new Subject();

      model['partner_id'] = 1;
      render({ resolve: () => resolving, createNew: { label: 'Új', run: () => creating } });
      focus();
      typeAndWait('kov');
      component.runCreate();
      search.mockReturnValue(pending);
      component.retry();

      expect(resolving.observed).toBe(true);
      expect(creating.observed).toBe(true);

      fixture.destroy();

      expect(pane()).toBeNull();
      expect(pending.observed).toBe(false);
      expect(resolving.observed).toBe(false);
      expect(creating.observed).toBe(false);
    });

    it('should be destroyed without any subscription', () => {
      render();

      expect(() => fixture.destroy()).not.toThrow();
    });
  });

  describe('in a host', () => {
    it('should render an own item template and do no request of its own', () => {
      const hostFixture = TestBed.createComponent(TestAutocompleteHostComponent);
      const host = hostFixture.componentInstance;

      document.body.appendChild(hostFixture.nativeElement);
      hostFixture.detectChanges();
      const field = hostFixture.nativeElement.querySelector('input');

      field.focus();
      field.value = 'kov';
      field.dispatchEvent(new Event('input', { bubbles: true }));
      vi.advanceTimersByTime(300);
      hostFixture.detectChanges();

      expect(host.s).toHaveBeenCalledWith('kov');
      expect(document.querySelector('.own-item').textContent).toBe('Kovács Kft.');
      expect(pane().getAttribute('data-bs-theme')).toBe('dark');

      host.autocomplete.selectItem({ id: 1, name: 'Kovács Kft.' });
      expect(host.m.partner_id).toBe(1);
      hostFixture.destroy();
      hostFixture.nativeElement.remove();
    });
  });
});
