// @ts-nocheck -- the spec uses loosely typed mock models and reads DOM nodes without null checks
import { HttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseModel, DdataCoreModule, ValidatorService } from '@netdjw/ddata-core';
import { DdataUiInputModule } from '../../ddata-ui-input.module';
import { InputHelperService } from '../../services/input/helper/input-helper.service';
import { DdataInputDateRangeComponent } from './date-range-input.component';

class FilterModel extends BaseModel {
  date_from = '';
  date_to = '';
  time_from = '';
  time_to = '';

  constructor() {
    super();
    this.fields = {
      date_from: { title: 'Időszak', label: 'Időszak', placeholder: 'Válassz időszakot' }
    };
    this.validationRules = { date_from: ['iso_date'], date_to: ['iso_date'] };
  }
}

describe('DdataInputDateRangeComponent', () => {
  let fixture: ComponentFixture<DdataInputDateRangeComponent>;
  let component: DdataInputDateRangeComponent;
  let model: FilterModel;
  let changed: ReturnType<typeof vi.fn>;
  let helper: Record<string, ReturnType<typeof vi.fn>>;
  const input = (): HTMLInputElement => fixture.nativeElement.querySelector('input');
  const iconButton = (): HTMLButtonElement =>
    fixture.nativeElement.querySelector('button.dd-control-icon');
  const pane = (): HTMLElement | null => document.querySelector('.cdk-overlay-pane');
  const day = (iso: string): HTMLElement =>
    document.querySelector(`.dd-calendar-day[data-date="${iso}"]`);
  const fields = (): Array<HTMLInputElement> =>
    Array.from(document.querySelectorAll('.dd-picker-fields input'));
  const button = (selector: string, label: string): HTMLButtonElement =>
    Array.from(document.querySelectorAll<HTMLButtonElement>(selector)).find(
      (element) => element.textContent.trim() === label
    );
  const render = (inputs: Record<string, unknown> = {}): void => {
    Object.entries({ field: 'date_from', endField: 'date_to', model, ...inputs }).forEach(
      ([key, value]) => fixture.componentRef.setInput(key, value)
    );
    fixture.detectChanges();
  };
  const click = (element: Element): void => {
    (element as HTMLElement).click();
    fixture.detectChanges();
  };
  const open = (): void => click(input());
  const typeIn = (field: HTMLInputElement, value: string): void => {
    field.value = value;
    field.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const key = (target: Element, eventKey: string, init: KeyboardEventInit = {}): KeyboardEvent => {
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

  beforeEach(async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    // Monday, 9 November 2026
    vi.setSystemTime(new Date(2026, 10, 9, 10, 30));
    helper = {
      getTitle: vi.fn((m, field) => m.fields[field]?.title ?? ''),
      getLabel: vi.fn((m, field) => m.fields[field]?.label ?? ''),
      getPlaceholder: vi.fn((m, field) => m.fields[field]?.placeholder ?? ''),
      getPrepend: vi.fn().mockReturnValue(''),
      getAppend: vi.fn().mockReturnValue(''),
      isRequired: vi.fn().mockReturnValue(false),
      validateField: vi.fn().mockReturnValue(true),
      getErrorText: InputHelperService.prototype.getErrorText,
      buildDescribedBy: InputHelperService.prototype.buildDescribedBy,
      randChars: vi.fn().mockReturnValue('rnd')
    };

    await TestBed.configureTestingModule({
      imports: [DdataUiInputModule, DdataCoreModule],
      providers: [
        { provide: InputHelperService, useValue: helper },
        {
          provide: ValidatorService,
          useValue: { validate: vi.fn(), firstFailedRule: vi.fn().mockReturnValue(null) }
        },
        { provide: 'env', useValue: { get: vi.fn() } },
        { provide: HttpClient, useValue: { get: vi.fn() } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DdataInputDateRangeComponent);
    component = fixture.componentInstance;
    component.helperService = helper;
    model = new FilterModel();
    changed = vi.fn();
    component.changed.subscribe(changed);
    document.body.appendChild(fixture.nativeElement);
  });

  afterEach(() => {
    fixture.destroy();
    fixture.nativeElement.remove();
    vi.useRealTimers();
  });

  describe('field', () => {
    it('should render the form field skeleton with a combobox', () => {
      render();

      expect(
        fixture.nativeElement.querySelector('.dd-field > .dd-field-label-row label').textContent
      ).toContain('Időszak');
      expect(input().id).toBe('date_from_rnd');
      expect(input().readOnly).toBe(true);
      expect(input().placeholder).toBe('Válassz időszakot');
      expect(input().getAttribute('role')).toBe('combobox');
      expect(input().getAttribute('aria-haspopup')).toBe('dialog');
      expect(input().getAttribute('aria-expanded')).toBe('false');
      expect(iconButton().getAttribute('aria-label')).toBe('Naptár megnyitása');
      expect(iconButton().classList).toContain('dd-control-button');
    });

    it('should show the range with the separator, or the one date', () => {
      model.date_from = '2026-11-01';
      model.date_to = '2026-11-07';
      render();

      expect(input().value).toBe('2026-11-01 – 2026-11-07');

      model.date_to = '';
      fixture.componentRef.setInput('separator', ' / ');
      fixture.detectChanges();

      expect(input().value).toBe('2026-11-01');

      model.date_from = null;
      model.date_to = '2026-11-07';
      fixture.componentRef.setInput('labelText', 'Szűrő');
      fixture.detectChanges();

      expect(input().value).toBe('2026-11-07');
      expect(component._label).toBe('Szűrő');
    });

    it('should show the times in withTime mode', () => {
      Object.assign(model, {
        date_from: '2026-11-01',
        date_to: '2026-11-07',
        time_from: '08:00',
        time_to: '16:00'
      });
      render({ withTime: true, timeField: 'time_from', endTimeField: 'time_to' });

      expect(input().value).toBe('2026-11-01 08:00 – 2026-11-07 16:00');
    });

    it('should render view only, disabled, the affixes, the help and the errors', () => {
      model.date_from = '2026-11-01';
      model.date_to = '2026-11-02';
      render({ isViewOnly: true });

      expect(input()).toBeNull();
      expect(fixture.nativeElement.querySelector('.bg-body-tertiary').textContent.trim()).toBe(
        '2026-11-01 – 2026-11-02'
      );

      render({
        isViewOnly: false,
        disabled: true,
        prepend: 'Ft',
        append: 'undefined',
        helpText: 'Súgó',
        errorText: 'Hibás időszak'
      });
      model.validationErrors = ['date_to'];
      fixture.componentRef.setInput('size', 'sm');
      fixture.detectChanges();

      expect(input().disabled).toBe(true);
      expect(iconButton()).toBeNull();
      expect(fixture.nativeElement.querySelector('.dd-control-affix').textContent).toBe('Ft');
      expect(fixture.nativeElement.querySelector('.dd-control').classList).toContain('is-invalid');
      expect(fixture.nativeElement.querySelector('.dd-control').classList).toContain(
        'dd-control-sm'
      );
      expect(input().getAttribute('aria-invalid')).toBe('true');
      expect(fixture.nativeElement.querySelector('.form-text').textContent.trim()).toBe('Súgó');
      expect(input().getAttribute('aria-describedby')).toBe('date_from_rnd_help');
      component.open();

      expect(pane()).toBeNull();
    });

    it('should show the error text of the end field', () => {
      model.getFieldErrorMessage = (field: string) => (field === 'date_to' ? 'A vég hibás.' : '');
      model.validationErrors = ['date_to'];
      render({ layout: 'inline', prepend: 'undefined' });

      expect(fixture.nativeElement.querySelector('.invalid-feedback span').textContent).toBe(
        'A vég hibás.'
      );
      expect(input().getAttribute('aria-describedby')).toBe('date_from_rnd_error');
      expect(fixture.nativeElement.querySelector('.dd-field').classList).toContain(
        'dd-field-inline'
      );
    });

    it('should keep the label, the help and the error in the label column of the inline layout', () => {
      model.getFieldErrorMessage = () => 'Hibás időszak.';
      model.validationErrors = ['date_from'];
      render({ layout: 'inline', helpText: 'Súgó' });
      const wrapper: HTMLElement = fixture.nativeElement.querySelector('.dd-field-inline');
      const column = wrapper.querySelector(':scope > .dd-field-label-col');

      expect(wrapper.children.length).toBe(2);
      expect(wrapper.children[0]).toBe(column);
      expect(wrapper.children[1].classList).toContain('dd-field-block');
      expect(Array.from(column.children).map((child) => child.classList[0])).toEqual([
        'dd-field-label-row',
        'form-text',
        'invalid-feedback'
      ]);
    });

    it('should render the help and the error after the control in the stacked layout', () => {
      model.getFieldErrorMessage = () => 'Hibás időszak.';
      model.validationErrors = ['date_from'];
      render({ helpText: 'Súgó' });
      const wrapper: HTMLElement = fixture.nativeElement.querySelector('.dd-field');

      expect(wrapper.querySelector('.dd-field-label-col')).toBeNull();
      expect(
        Array.from(wrapper.children).map((child) =>
          ['dd-field-label-row', 'dd-field-block', 'form-text', 'invalid-feedback'].find((name) =>
            child.classList.contains(name)
          )
        )
      ).toEqual(['dd-field-label-row', 'dd-field-block', 'form-text', 'invalid-feedback']);
    });

    it('should not throw without model and fields', () => {
      fixture.componentRef.setInput('model', null);
      fixture.componentRef.setInput('field', 'undefined');
      fixture.detectChanges();

      expect(component._field).toBe('isValid');
      expect(component.isInvalid).toBe(false);
      expect(() => {
        open();
        click(button('.dd-picker-footer button', 'Törlés'));
      }).not.toThrow();
      expect(pane()).toBeNull();
    });

    it('should mark a required field', () => {
      helper.isRequired.mockReturnValue(true);
      render();

      expect(component._isRequired).toBe(true);
      expect(fixture.nativeElement.querySelector('.dd-required')).not.toBeNull();
      expect(input().getAttribute('aria-required')).toBe('true');
    });

    it('should keep the model and handle the affix and label setters', () => {
      render({ append: 'nap', labelText: 'undefined' });

      expect(component.model).toBe(model);
      expect(fixture.nativeElement.querySelector('.dd-control-affix').textContent).toBe('nap');
      expect(component._label).toBe('');
    });

    it('should not fail with autoFocus in view only mode', () => {
      fixture.componentRef.setInput('autoFocus', true);

      expect(() => render({ isViewOnly: true })).not.toThrow();
    });

    it('should focus the field with autoFocus', () => {
      fixture.componentRef.setInput('autoFocus', true);
      render();

      expect(document.activeElement).toBe(input());
    });
  });

  describe('panel', () => {
    beforeEach(() => render({ labelText: 'Létrehozva' }));

    it('should open on click, Enter, Alt+ArrowDown and the icon button', () => {
      open();

      expect(pane().getAttribute('aria-label')).toBe('Időszak választása: Létrehozva');
      expect(input().getAttribute('aria-expanded')).toBe('true');
      expect(input().getAttribute('aria-controls')).toBe(pane().id);
      expect(fixture.nativeElement.querySelector('.dd-control').classList).toContain('is-open');

      click(iconButton());

      expect(pane()).toBeNull();

      key(input(), 'Enter');

      expect(pane()).not.toBeNull();

      component.close();
      key(input(), 'ArrowDown');

      expect(pane()).toBeNull();

      key(input(), 'ArrowDown', { altKey: true });

      expect(pane()).not.toBeNull();

      click(iconButton());
      click(iconButton());

      expect(pane()).not.toBeNull();
    });

    it('should name the panel without a label', () => {
      render({ labelText: '' });
      open();

      expect(pane().getAttribute('aria-label')).toBe('Időszak választása');
    });

    it('should close only the panel on Escape in the field', () => {
      expect(key(input(), 'Escape').defaultPrevented).toBe(false);

      open();
      input().focus();
      const event = key(input(), 'Escape');

      expect(event.defaultPrevented).toBe(true);
      expect(pane()).toBeNull();
      expect(document.activeElement).toBe(input());
    });

    it('should select a range with two clicks and preview it with the pointer', () => {
      open();

      expect(
        Array.from(document.querySelectorAll('.dd-picker-chip')).map((chip) =>
          chip.textContent.trim()
        )
      ).toEqual(['Ma', 'Elmúlt 7 nap', 'Elmúlt 30 nap', 'Ez a hónap']);

      click(day('2026-11-10'));

      expect(fields().map((field) => field.value)).toEqual(['2026-11-10', '']);

      day('2026-11-13').dispatchEvent(new MouseEvent('mouseenter'));
      fixture.detectChanges();

      expect(day('2026-11-12').classList).toContain('is-in-range');
      expect(day('2026-11-13').classList).toContain('is-range-end');

      click(day('2026-11-14'));

      expect(fields().map((field) => field.value)).toEqual(['2026-11-10', '2026-11-14']);
      expect(day('2026-11-13').classList).toContain('is-in-range');

      click(button('.dd-picker-footer button', 'Alkalmaz'));

      expect(model.date_from).toBe('2026-11-10');
      expect(model.date_to).toBe('2026-11-14');
      expect(changed).toHaveBeenCalledExactlyOnceWith(model);
      expect(helper.validateField).toHaveBeenCalledWith(model, 'date_from');
      expect(helper.validateField).toHaveBeenCalledWith(model, 'date_to');
      expect(pane()).toBeNull();
      expect(input().value).toBe('2026-11-10 – 2026-11-14');
    });

    it('should swap a range picked backwards and start a new range after a full one', () => {
      open();
      click(day('2026-11-20'));
      click(day('2026-11-12'));

      expect(fields().map((field) => field.value)).toEqual(['2026-11-12', '2026-11-20']);

      click(day('2026-11-25'));

      expect(fields().map((field) => field.value)).toEqual(['2026-11-25', '']);
    });

    it('should swap a typed reversed range on apply', () => {
      open();
      typeIn(fields()[0], '2026-11-20');
      typeIn(fields()[1], '2026-11-02');
      key(fields()[1], 'Enter');

      expect(model.date_from).toBe('2026-11-02');
      expect(model.date_to).toBe('2026-11-20');
    });

    it('should use the start as the end without an end', () => {
      open();
      click(day('2026-11-18'));
      key(fields()[0], 'a');
      click(button('.dd-picker-footer button', 'Alkalmaz'));

      expect(model.date_from).toBe('2026-11-18');
      expect(model.date_to).toBe('2026-11-18');
    });

    it('should empty both fields with "Törlés"', () => {
      model.date_from = '2026-11-01';
      model.date_to = '2026-11-07';
      render();
      open();

      expect(fields().map((field) => field.value)).toEqual(['2026-11-01', '2026-11-07']);

      click(button('.dd-picker-footer button', 'Törlés'));

      expect(model.date_from).toBe('');
      expect(model.date_to).toBe('');
      expect(changed).toHaveBeenCalledTimes(1);
      expect(pane()).toBeNull();
    });

    it.each([
      ['Ma', '2026-11-09', '2026-11-09'],
      ['Elmúlt 7 nap', '2026-11-03', '2026-11-09'],
      ['Elmúlt 30 nap', '2026-10-11', '2026-11-09'],
      ['Ez a hónap', '2026-11-01', '2026-11-30']
    ])('should fill the range of the %s quick pick', (label, start, end) => {
      open();
      click(button('.dd-picker-chip', label));

      expect(button('.dd-picker-chip', label).getAttribute('aria-pressed')).toBe('true');
      expect(fields().map((field) => field.value)).toEqual([start, end]);

      click(button('.dd-picker-footer button', 'Alkalmaz'));

      expect([model.date_from, model.date_to]).toEqual([start, end]);
    });

    it('should use the given quick picks or none', () => {
      render({ quickPicks: [{ label: 'Q1', start: '2026-01-01', end: '2026-03-31' }] });
      open();
      click(button('.dd-picker-chip', 'Q1'));
      typeIn(fields()[1], '2026-03-30');

      expect(button('.dd-picker-chip', 'Q1').getAttribute('aria-pressed')).toBe('false');

      component.close();
      render({ quickPicks: [] });
      open();

      expect(document.querySelector('.dd-picker-chips')).toBeNull();
    });

    it('should not apply invalid or out of range dates', () => {
      render({ min: '2026-11-05', max: new Date(2026, 10, 25) });
      open();
      typeIn(fields()[0], '2026-11-01');
      typeIn(fields()[1], 'abc');
      click(button('.dd-picker-footer button', 'Alkalmaz'));

      expect(fields()[0].getAttribute('aria-invalid')).toBe('true');
      expect(fields()[1].getAttribute('aria-invalid')).toBe('true');
      expect(pane()).not.toBeNull();

      typeIn(fields()[0], '');
      typeIn(fields()[1], '');
      click(button('.dd-picker-footer button', 'Alkalmaz'));

      expect(fields()[0].getAttribute('aria-invalid')).toBe('true');
      expect(changed).not.toHaveBeenCalled();
    });

    it('should not emit when a validated field is invalid', () => {
      helper.validateField.mockImplementation((m, field) => field !== 'date_to');
      open();
      click(day('2026-11-10'));
      click(button('.dd-picker-footer button', 'Alkalmaz'));

      expect(model.date_from).toBe('2026-11-10');
      expect(changed).not.toHaveBeenCalled();
    });

    it('should not validate the fields without rules', () => {
      model.validationRules = {};
      open();
      click(day('2026-11-10'));
      click(button('.dd-picker-footer button', 'Alkalmaz'));

      expect(helper.validateField).not.toHaveBeenCalled();
      expect(changed).toHaveBeenCalledTimes(1);
    });

    it('should remove the overlay on destroy', () => {
      open();
      fixture.destroy();

      expect(pane()).toBeNull();
    });
  });

  describe('withTime', () => {
    beforeEach(() => {
      Object.assign(model, {
        date_from: '2026-11-01',
        date_to: '2026-11-07',
        time_from: '08:00',
        time_to: '16:00'
      });
      render({ withTime: true, timeField: 'time_from', endTimeField: 'time_to' });
      open();
    });

    it('should render the time fields and write the times', () => {
      expect(fields().map((field) => field.value)).toEqual([
        '2026-11-01',
        '2026-11-07',
        '08:00',
        '16:00'
      ]);

      typeIn(fields()[2], '09:15');
      typeIn(fields()[3], '17:45');
      click(button('.dd-picker-footer button', 'Alkalmaz'));

      expect([model.time_from, model.time_to]).toEqual(['09:15', '17:45']);
    });

    it('should swap the times with a reversed range', () => {
      typeIn(fields()[0], '2026-11-10');
      typeIn(fields()[1], '2026-11-05');
      click(button('.dd-picker-footer button', 'Alkalmaz'));

      expect([model.date_from, model.date_to]).toEqual(['2026-11-05', '2026-11-10']);
      expect([model.time_from, model.time_to]).toEqual(['16:00', '08:00']);
    });

    it('should not apply an invalid time', () => {
      typeIn(fields()[2], '8');
      typeIn(fields()[3], '');
      click(button('.dd-picker-footer button', 'Alkalmaz'));

      expect(fields()[2].getAttribute('aria-invalid')).toBe('true');
      expect(fields()[3].hasAttribute('aria-invalid')).toBe(false);
      expect(pane()).not.toBeNull();
    });

    it('should empty the times with "Törlés"', () => {
      click(button('.dd-picker-footer button', 'Törlés'));

      expect([model.date_from, model.date_to, model.time_from, model.time_to]).toEqual([
        '',
        '',
        '',
        ''
      ]);
    });
  });

  it('should skip the time fields without names', () => {
    model.date_from = '2026-11-01';
    render({ withTime: true });

    expect(component.startTimeValue).toBe('');

    open();
    click(button('.dd-picker-footer button', 'Alkalmaz'));

    expect(model['']).toBeUndefined();
  });
});
