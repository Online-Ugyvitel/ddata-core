// @ts-nocheck -- the spec reads DOM nodes without null checks
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DdataUiInputModule } from '../../ddata-ui-input.module';
import { DdataTimePanelComponent } from './time-panel.component';

describe('DdataTimePanelComponent', () => {
  let fixture: ComponentFixture<DdataTimePanelComponent>;
  let component: DdataTimePanelComponent;
  let valueChange: ReturnType<typeof vi.fn>;
  let cancelled: ReturnType<typeof vi.fn>;
  const query = (selector: string): HTMLElement => fixture.nativeElement.querySelector(selector);
  const queryAll = (selector: string): Array<HTMLElement> =>
    Array.from(fixture.nativeElement.querySelectorAll(selector));
  const chips = (): Array<HTMLButtonElement> => queryAll('.dd-picker-chips .dd-picker-chip');
  const chip = (label: string): HTMLButtonElement =>
    chips().find((element) => element.textContent.trim() === label);
  const hour = (): HTMLInputElement => query(`#${component.id}_hour`);
  const minute = (): HTMLInputElement => query(`#${component.id}_minute`);
  const radios = (): Array<HTMLButtonElement> => queryAll('[role="radio"]');
  const button = (label: string): HTMLButtonElement =>
    queryAll('.dd-picker-footer button').find((element) => element.textContent.trim() === label);
  const render = (inputs: Record<string, unknown> = {}): void => {
    Object.entries(inputs).forEach(([key, value]) => fixture.componentRef.setInput(key, value));
    fixture.detectChanges();
  };
  const key = (target: Element, eventKey: string): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', { key: eventKey, bubbles: true, cancelable: true });

    target.dispatchEvent(event);
    fixture.detectChanges();

    return event;
  };
  const typeIn = (field: HTMLInputElement, value: string): void => {
    field.value = value;
    field.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const click = (element: HTMLElement): void => {
    element.click();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    vi.useFakeTimers();
    await TestBed.configureTestingModule({ imports: [DdataUiInputModule] }).compileComponents();

    fixture = TestBed.createComponent(DdataTimePanelComponent);
    component = fixture.componentInstance;
    valueChange = vi.fn();
    cancelled = vi.fn();
    component.valueChange.subscribe(valueChange);
    component.cancelled.subscribe(cancelled);
    document.body.appendChild(fixture.nativeElement);
  });

  afterEach(() => {
    fixture.destroy();
    fixture.nativeElement.remove();
    vi.useRealTimers();
  });

  describe('structure', () => {
    it('should render the title, the chips, the hour and minute fields and the footer', () => {
      render({ value: '09:00' });

      expect(query('.dd-time-panel-title').textContent.trim()).toBe('Idő választása');
      expect(query('.dd-picker-chips').getAttribute('role')).toBe('group');
      expect(query('.dd-picker-chips').getAttribute('aria-label')).toBe('Gyorsválasztás');
      expect(chips().map((element) => element.textContent.trim())).toEqual([
        '08:00',
        '09:00',
        '12:00',
        '15:00',
        '18:00'
      ]);
      expect(chips().every((element) => element.type === 'button')).toBe(true);
      expect(query(`label[for="${component.id}_hour"]`).textContent).toBe('Óra');
      expect(query(`label[for="${component.id}_minute"]`).textContent).toBe('Perc');
      expect(hour().getAttribute('inputmode')).toBe('numeric');
      expect(minute().getAttribute('inputmode')).toBe('numeric');
      expect(hour().value).toBe('09');
      expect(minute().value).toBe('00');
      expect(query('[role="radiogroup"]')).toBeNull();
      expect(button('Mégse')).toBeDefined();
      expect(button('Alkalmaz')).toBeDefined();
    });

    it('should keep the tab order: chips, hour, minute, period, buttons', () => {
      render({ value: '09:00', format: 12 });
      const focusable = queryAll('button, input').filter(
        (element) => element.getAttribute('tabindex') !== '-1'
      );

      expect(focusable.map((element) => element.id || element.textContent.trim())).toEqual([
        '8:00 AM',
        '9:00 AM',
        '12:00 PM',
        '3:00 PM',
        '6:00 PM',
        `${component.id}_hour`,
        `${component.id}_minute`,
        'AM',
        'Mégse',
        'Alkalmaz'
      ]);
    });

    it('should drop the invalid quick picks and render no chips without any', () => {
      render({ quickPicks: ['7:30', 'dél', '25:00'] });

      expect(chips().map((element) => element.textContent.trim())).toEqual(['07:30']);

      render({ quickPicks: null });

      expect(query('.dd-picker-chips')).toBeNull();
    });

    it('should use the labels', () => {
      render({
        title: 'Kezdés',
        hourLabel: 'H',
        minuteLabel: 'M',
        applyLabel: 'OK',
        cancelLabel: 'Vissza',
        quickPicksLabel: 'Gyors'
      });

      expect(query('.dd-time-panel-title').textContent.trim()).toBe('Kezdés');
      expect(query('.dd-picker-chips').getAttribute('aria-label')).toBe('Gyors');
      expect(button('OK')).toBeDefined();
      expect(button('Vissza')).toBeDefined();
    });

    it('should focus the hour field with autoFocus', () => {
      render({ value: '10:15', autoFocus: true });

      expect(document.activeElement).toBe(hour());
    });

    it('should leave the focus alone without autoFocus', () => {
      render({ value: '10:15' });

      expect(document.activeElement).not.toBe(hour());
    });

    it('should show empty fields for a null or an invalid value', () => {
      render({ value: null });

      expect(hour().value).toBe('');
      expect(minute().value).toBe('');
      expect(component.draftValue).toBeNull();

      render({ value: '25:61' });

      expect(hour().value).toBe('');
    });
  });

  describe('quick picks', () => {
    it('should apply a chip at once and follow the selection with aria-pressed', () => {
      render({ value: '08:00' });

      expect(chip('08:00').getAttribute('aria-pressed')).toBe('true');
      expect(chip('09:00').getAttribute('aria-pressed')).toBe('false');

      click(chip('09:00'));

      expect(valueChange).toHaveBeenCalledExactlyOnceWith('09:00');
      expect(chip('09:00').getAttribute('aria-pressed')).toBe('true');
      expect(chip('08:00').getAttribute('aria-pressed')).toBe('false');
      expect(hour().value).toBe('09');
      expect(minute().value).toBe('00');
    });

    it('should press no chip for a time that is not a quick pick', () => {
      render({ value: '08:07' });

      expect(chips().some((element) => element.getAttribute('aria-pressed') === 'true')).toBe(
        false
      );
    });

    it('should disable and not apply the chips outside of min and max', () => {
      render({ min: '08:30', max: '16:00' });

      expect(chip('08:00').getAttribute('aria-disabled')).toBe('true');
      expect(chip('08:00').classList).toContain('is-disabled');
      expect(chip('18:00').getAttribute('aria-disabled')).toBe('true');
      expect(chip('12:00').hasAttribute('aria-disabled')).toBe(false);

      click(chip('08:00'));

      expect(valueChange).not.toHaveBeenCalled();
      expect(chip('08:00').getAttribute('aria-pressed')).toBe('false');
    });
  });

  describe('hour and minute fields', () => {
    it('should apply typed hour and minute with the button', () => {
      render({ value: null });
      typeIn(hour(), '8');
      typeIn(minute(), '07');
      click(button('Alkalmaz'));

      expect(valueChange).toHaveBeenCalledExactlyOnceWith('08:07');
    });

    it('should apply with Enter in the fields', () => {
      render({ value: '10:00' });
      const event = key(minute(), 'Enter');

      expect(event.defaultPrevented).toBe(true);
      expect(valueChange).toHaveBeenCalledExactlyOnceWith('10:00');

      key(hour(), 'Enter');

      expect(valueChange).toHaveBeenCalledTimes(2);
    });

    it('should not apply an invalid or an empty hour or minute', () => {
      render({ value: '10:00' });
      typeIn(hour(), '25');
      typeIn(minute(), '61');
      click(button('Alkalmaz'));

      expect(valueChange).not.toHaveBeenCalled();
      expect(hour().getAttribute('aria-invalid')).toBe('true');
      expect(minute().getAttribute('aria-invalid')).toBe('true');
      expect(hour().closest('.dd-control').classList).toContain('is-invalid');

      typeIn(hour(), '');

      expect(hour().hasAttribute('aria-invalid')).toBe(false);

      typeIn(minute(), 'ab');
      click(button('Alkalmaz'));

      expect(valueChange).not.toHaveBeenCalled();
      expect(hour().getAttribute('aria-invalid')).toBe('true');
    });

    it('should accept the boundaries of the day', () => {
      render({ value: '00:00' });

      expect(hour().value).toBe('00');

      click(button('Alkalmaz'));
      render({ value: '23:59' });
      click(button('Alkalmaz'));

      expect(valueChange.mock.calls).toEqual([['00:00'], ['23:59']]);
    });

    it('should step the hour with the arrow keys around midnight', () => {
      render({ value: '23:30' });
      const event = key(hour(), 'ArrowUp');

      expect(event.defaultPrevented).toBe(true);
      expect(hour().value).toBe('00');
      expect(minute().value).toBe('30');

      key(hour(), 'ArrowDown');
      key(hour(), 'ArrowDown');

      expect(hour().value).toBe('22');
    });

    it('should start an empty hour at midnight or at 23', () => {
      render({ value: null });
      key(hour(), 'ArrowUp');

      expect(component.draftValue).toBe('00:00');

      render({ value: '10:00' });
      typeIn(hour(), '');
      key(hour(), 'ArrowDown');

      expect(component.draftValue).toBe('23:00');
    });

    it('should step the minute by step to the next multiple and roll the hour over', () => {
      render({ value: '08:07', step: 5 });
      key(minute(), 'ArrowUp');

      expect(component.draftValue).toBe('08:10');

      key(minute(), 'ArrowDown');
      key(minute(), 'ArrowDown');

      expect(component.draftValue).toBe('08:00');

      key(minute(), 'ArrowDown');

      expect(component.draftValue).toBe('07:55');

      render({ value: '08:59' });
      key(minute(), 'ArrowUp');

      expect(hour().value).toBe('09');
      expect(minute().value).toBe('00');

      render({ value: '23:59' });
      key(minute(), 'ArrowUp');

      expect(component.draftValue).toBe('00:00');

      key(minute(), 'ArrowDown');

      expect(component.draftValue).toBe('23:55');
    });

    it('should step 15 minutes by default', () => {
      render({ value: '10:00' });
      key(minute(), 'ArrowUp');

      expect(component.draftValue).toBe('10:15');
    });

    it('should start an empty minute at :00', () => {
      render({ value: null });
      key(minute(), 'ArrowUp');

      expect(component.draftValue).toBe('00:00');

      typeIn(hour(), '7');
      typeIn(minute(), '');
      key(minute(), 'ArrowDown');

      expect(component.draftValue).toBe('07:00');
    });

    it('should ignore the other keys', () => {
      render({ value: '10:00' });
      const event = key(minute(), 'a');

      key(hour(), 'Tab');

      expect(event.defaultPrevented).toBe(false);
      expect(component.draftValue).toBe('10:00');
      expect(valueChange).not.toHaveBeenCalled();
    });

    it('should not apply a time outside of min and max and show the allowed range', () => {
      render({ value: '07:30', min: '08:00', max: '18:00' });
      click(button('Alkalmaz'));

      expect(valueChange).not.toHaveBeenCalled();
      expect(hour().getAttribute('aria-invalid')).toBe('true');
      expect(query('.dd-time-panel-error').textContent.trim()).toBe('Választható: 08:00 – 18:00');
      expect(hour().getAttribute('aria-describedby')).toBe(component.rangeId);

      typeIn(hour(), '9');

      expect(query('.dd-time-panel-error')).toBeNull();

      click(button('Alkalmaz'));

      expect(valueChange).toHaveBeenCalledExactlyOnceWith('09:30');
    });

    it('should show the open ends of the range', () => {
      render({ value: '20:00', max: '18:00' });
      click(button('Alkalmaz'));

      expect(query('.dd-time-panel-error').textContent.trim()).toBe('Választható: 00:00 – 18:00');

      typeIn(minute(), '15');
      render({ max: null, min: '21:00' });
      click(button('Alkalmaz'));

      expect(query('.dd-time-panel-error').textContent.trim()).toBe('Választható: 21:00 – 23:59');
    });
  });

  describe('cancel', () => {
    it('should cancel with the button', () => {
      render({ value: '10:00' });
      click(button('Mégse'));

      expect(cancelled).toHaveBeenCalledTimes(1);
      expect(valueChange).not.toHaveBeenCalled();
    });

    it('should cancel with Escape and stop the event', () => {
      const outer = vi.fn();

      document.addEventListener('keydown', outer);
      render({ value: '10:00' });
      const event = key(hour(), 'Escape');

      expect(event.defaultPrevented).toBe(true);
      expect(outer).not.toHaveBeenCalled();
      expect(cancelled).toHaveBeenCalledTimes(1);
      document.removeEventListener('keydown', outer);
    });
  });

  describe('12 hour format', () => {
    it('should show AM / PM labels, a period radio group and keep the value 24 hour', () => {
      render({ value: '12:00', format: 12 });

      expect(chip('12:00 PM').getAttribute('aria-pressed')).toBe('true');
      expect(chip('8:00 AM')).toBeDefined();
      expect(chip('6:00 PM')).toBeDefined();
      expect(hour().value).toBe('12');
      expect(query('[role="radiogroup"]').getAttribute('aria-labelledby')).toBe(
        `${component.id}_period`
      );
      expect(query(`#${component.id}_period`).textContent).toBe('Napszak');
      expect(radios().map((radio) => radio.textContent.trim())).toEqual(['AM', 'PM']);
      expect(radios().map((radio) => radio.getAttribute('aria-checked'))).toEqual([
        'false',
        'true'
      ]);
      expect(radios().map((radio) => radio.getAttribute('tabindex'))).toEqual(['-1', '0']);

      click(chip('3:00 PM'));

      expect(valueChange).toHaveBeenCalledExactlyOnceWith('15:00');
    });

    it('should show midnight as 12 AM', () => {
      render({ value: '00:00', format: 12 });

      expect(hour().value).toBe('12');
      expect(radios()[0].getAttribute('aria-checked')).toBe('true');

      click(button('Alkalmaz'));

      expect(valueChange).toHaveBeenCalledExactlyOnceWith('00:00');
    });

    it('should switch the period with a click and apply a 24 hour time', () => {
      render({ value: '09:30', format: 12 });
      click(radios()[1]);

      expect(radios()[1].getAttribute('aria-checked')).toBe('true');

      click(button('Alkalmaz'));

      expect(valueChange).toHaveBeenCalledExactlyOnceWith('21:30');

      click(radios()[0]);
      click(button('Alkalmaz'));

      expect(valueChange).toHaveBeenLastCalledWith('09:30');
    });

    it('should switch the period with the arrow keys, move the focus and apply with Enter', () => {
      render({ value: '09:30', format: 12 });
      radios()[0].focus();
      const event = key(radios()[0], 'ArrowRight');

      expect(event.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(radios()[1]);
      expect(radios()[1].getAttribute('aria-checked')).toBe('true');

      key(radios()[1], 'ArrowDown');

      expect(document.activeElement).toBe(radios()[0]);

      key(radios()[0], 'ArrowUp');
      key(radios()[1], 'Enter');

      expect(valueChange).toHaveBeenCalledExactlyOnceWith('21:30');

      key(radios()[1], 'a');

      expect(valueChange).toHaveBeenCalledTimes(1);
    });

    it('should read a typed hour as 1-12 in the chosen period', () => {
      render({ value: null, format: 12 });
      click(radios()[1]);
      typeIn(hour(), '12');
      typeIn(minute(), '05');
      click(button('Alkalmaz'));

      expect(valueChange).toHaveBeenLastCalledWith('12:05');

      typeIn(hour(), '7');
      click(button('Alkalmaz'));

      expect(valueChange).toHaveBeenLastCalledWith('19:05');

      typeIn(hour(), '0');
      click(button('Alkalmaz'));

      expect(valueChange).toHaveBeenCalledTimes(2);
      expect(hour().getAttribute('aria-invalid')).toBe('true');

      typeIn(hour(), '13');
      click(button('Alkalmaz'));

      expect(valueChange).toHaveBeenCalledTimes(2);
    });

    it('should show the hour again when the format changes', () => {
      render({ value: '15:45', format: 24 });

      expect(hour().value).toBe('15');

      render({ format: 12 });

      expect(hour().value).toBe('03');
      expect(chip('3:00 PM')).toBeDefined();
    });
  });
});
