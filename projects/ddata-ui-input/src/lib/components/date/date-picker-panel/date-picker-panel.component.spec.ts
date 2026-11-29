// @ts-nocheck -- the spec uses loosely typed mock models and reads DOM nodes without null checks
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseModel, DdataCoreModule, ValidatorService } from '@netdjw/ddata-core';
import { DdataUiInputModule } from '../../../ddata-ui-input.module';
import { InputHelperService } from '../../../services/input/helper/input-helper.service';
import { DdataDatePickerPanelComponent } from './date-picker-panel.component';

@Component({
  selector: 'dd-test-date-host',
  template: `
    <dd-input-date [model]="model" field="date" [withTime]="withTime" timeField="time">
      <p ddPickerInfo>A bejegyzés az Időzített csoportba kerül.</p>
    </dd-input-date>
  `,
  imports: [DdataUiInputModule],
  changeDetection: ChangeDetectionStrategy.OnPush
})
class TestDateHostComponent {
  model = Object.assign(new BaseModel(), { date: '2026-11-10', time: '09:00' });
  withTime = true;
}

describe('DdataDatePickerPanelComponent', () => {
  const helper = {
    getTitle: vi.fn().mockReturnValue('Megjelenés'),
    getLabel: vi.fn().mockReturnValue('Megjelenés'),
    getPlaceholder: vi.fn().mockReturnValue(''),
    getPrepend: vi.fn().mockReturnValue(''),
    getAppend: vi.fn().mockReturnValue(''),
    isRequired: vi.fn().mockReturnValue(false),
    validateField: vi.fn().mockReturnValue(true),
    getErrorText: InputHelperService.prototype.getErrorText,
    buildDescribedBy: InputHelperService.prototype.buildDescribedBy,
    randChars: vi.fn().mockReturnValue('rnd')
  };

  beforeEach(async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date(2026, 10, 9, 10, 30));

    await TestBed.configureTestingModule({
      imports: [DdataUiInputModule, DdataCoreModule, TestDateHostComponent],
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
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('in dd-input-date', () => {
    let fixture: ComponentFixture<TestDateHostComponent>;
    const open = (): void => {
      fixture.nativeElement.querySelector('input').click();
      fixture.detectChanges();
    };

    beforeEach(() => {
      fixture = TestBed.createComponent(TestDateHostComponent);
      document.body.appendChild(fixture.nativeElement);
      fixture.detectChanges();
    });

    afterEach(() => {
      fixture.destroy();
      fixture.nativeElement.remove();
    });

    it('should project the [ddPickerInfo] content into the panel', () => {
      expect(fixture.nativeElement.querySelector('[ddPickerInfo]')).toBeNull();

      open();
      const info = document.querySelector('.cdk-overlay-pane .dd-picker-info');

      expect(info.getAttribute('aria-live')).toBe('polite');
      expect(info.querySelector('[ddPickerInfo]').textContent).toBe(
        'A bejegyzés az Időzített csoportba kerül.'
      );
    });

    it('should project the info again after reopening', () => {
      open();
      document.activeElement.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
      );
      fixture.detectChanges();

      expect(document.querySelector('.cdk-overlay-pane')).toBeNull();

      open();

      expect(document.querySelector('.cdk-overlay-pane [ddPickerInfo]')).not.toBeNull();
    });

    it('should render only the calendar without withTime', () => {
      fixture.componentInstance.withTime = false;
      fixture.componentRef.changeDetectorRef.markForCheck();
      fixture.detectChanges();
      open();

      expect(document.querySelector('.cdk-overlay-pane dd-calendar-panel')).not.toBeNull();
      expect(document.querySelector('.dd-picker-chips')).toBeNull();
      expect(document.querySelector('.dd-picker-footer')).toBeNull();
      expect(document.querySelector('[ddPickerInfo]')).toBeNull();
    });
  });

  describe('alone', () => {
    let fixture: ComponentFixture<DdataDatePickerPanelComponent>;
    let component: DdataDatePickerPanelComponent;

    beforeEach(() => {
      fixture = TestBed.createComponent(DdataDatePickerPanelComponent);
      component = fixture.componentInstance;
    });

    it('should emit the picked day without withTime', () => {
      const selected = vi.fn();

      component.dateSelected.subscribe(selected);
      fixture.detectChanges();
      component.onCalendarValue('2026-11-12');

      expect(selected).toHaveBeenCalledExactlyOnceWith('2026-11-12');
    });

    it('should start empty for a missing time and an invalid date', () => {
      fixture.componentRef.setInput('value', 'abc');
      fixture.componentRef.setInput('time', null);
      fixture.componentRef.setInput('withTime', true);
      fixture.detectChanges();

      expect(component.draftDate).toBeNull();
      expect(component.dateText).toBe('');
      expect(component.timeText).toBe('');
    });

    it('should keep the draft for an invalid typed date and fall back to the default picks', () => {
      fixture.componentRef.setInput('value', '2026-11-10');
      fixture.componentRef.setInput('quickPicks', null);
      fixture.componentRef.setInput('withTime', true);
      fixture.detectChanges();
      component.onDateText({ target: { value: '2026-1' } } as unknown as Event);

      expect(component.dateText).toBe('2026-1');
      expect(component.draftDate).toBe('2026-11-10');
      expect(component.picks.map((pick) => pick.label)).toContain('Egyéni');
    });

    it('should keep an unparsable quick pick date as text', () => {
      fixture.componentRef.setInput('withTime', true);
      fixture.detectChanges();
      component.pickQuick({ label: 'Rossz', date: 'holnap' });

      expect(component.draftDate).toBeNull();
      expect(component.dateText).toBe('holnap');
    });

    it('should not fail on "Egyéni" before the fields are rendered', () => {
      expect(() => component.pickQuick({ label: 'Egyéni', date: '' })).not.toThrow();
    });

    it('should apply without a time', () => {
      const applied = vi.fn();

      component.applied.subscribe(applied);
      fixture.componentRef.setInput('value', '2026-11-10');
      fixture.componentRef.setInput('withTime', true);
      fixture.detectChanges();
      component.onTimeText({ target: { value: ' ' } } as unknown as Event);
      component.apply();

      expect(applied).toHaveBeenCalledExactlyOnceWith({ date: '2026-11-10', time: '' });
    });

    it('should leave other keys of the fields alone', () => {
      const event = new KeyboardEvent('keydown', { key: 'a', cancelable: true });

      component.onFieldKeydown(event);

      expect(event.defaultPrevented).toBe(false);
    });
  });
});
