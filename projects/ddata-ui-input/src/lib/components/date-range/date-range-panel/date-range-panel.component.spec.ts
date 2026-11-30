import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DdataUiInputModule } from '../../../ddata-ui-input.module';
import { DdataDateRangePanelComponent } from './date-range-panel.component';

describe('DdataDateRangePanelComponent', () => {
  let fixture: ComponentFixture<DdataDateRangePanelComponent>;
  let component: DdataDateRangePanelComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DdataUiInputModule] }).compileComponents();
    fixture = TestBed.createComponent(DdataDateRangePanelComponent);
    component = fixture.componentInstance;
  });

  it('should reset the drafts when the range changes, and keep the quick picks', () => {
    fixture.componentRef.setInput('start', '2026-11-01');
    fixture.componentRef.setInput('end', '2026-11-07');
    fixture.detectChanges();
    const picks = component.picks;

    component.onDay('2026-11-20');
    fixture.componentRef.setInput('end', '2026-11-08');
    fixture.detectChanges();

    expect(component.picks).toBe(picks);
    expect([component.draftStart, component.draftEnd]).toEqual(['2026-11-01', '2026-11-08']);
  });

  it('should keep the drafts when only the quick picks change', () => {
    fixture.componentRef.setInput('start', '2026-11-01');
    fixture.detectChanges();
    component.onDay('2026-11-03');
    fixture.componentRef.setInput('quickPicks', [{ label: 'Q', start: '2026-01-01', end: '' }]);
    fixture.detectChanges();

    expect(component.picks.map((pick) => pick.label)).toEqual(['Q']);
    expect([component.draftStart, component.draftEnd]).toEqual(['2026-11-01', '2026-11-03']);
  });

  it('should preview the end only after a start', () => {
    component.hover = '2026-11-05';

    expect(component.previewEnd).toBeNull();

    component.onDay('2026-11-02');
    component.hover = '2026-11-05';

    expect(component.previewEnd).toBe('2026-11-05');
  });

  it('should keep the drafts for unparsable typed dates', () => {
    component.onDay('2026-11-02');
    component.onDay('2026-11-04');
    component.onText('start', { target: { value: '2026-1' } } as unknown as Event);
    component.onText('end', { target: { value: 'x' } } as unknown as Event);

    expect([component.draftStart, component.draftEnd]).toEqual(['2026-11-02', '2026-11-04']);
    expect([component.startText, component.endText]).toEqual(['2026-1', 'x']);
  });
});
