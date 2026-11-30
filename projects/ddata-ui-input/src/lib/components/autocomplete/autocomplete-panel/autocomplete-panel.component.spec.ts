// @ts-nocheck -- the spec reads DOM nodes without null checks
import { ChangeDetectionStrategy, Component, TemplateRef, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DdataUiInputModule } from '../../../ddata-ui-input.module';
import { DdataAutocompletePanelComponent } from './autocomplete-panel.component';

@Component({
  selector: 'dd-test-autocomplete-item',
  template: `<ng-template #item let-item let-label="label" let-active="active" let-query="query">
    <span class="own-item" [class.own-active]="active"
      >{{ label }} / {{ item.email }} / {{ query }}</span
    >
  </ng-template>`,
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
class TestItemTemplateComponent {
  @ViewChild('item', { static: true }) item: TemplateRef<unknown>;
}

describe('DdataAutocompletePanelComponent', () => {
  let fixture: ComponentFixture<DdataAutocompletePanelComponent>;
  let component: DdataAutocompletePanelComponent;
  let element: HTMLElement;
  const items = [
    { id: 1, name: 'Kovács Kft.', email: 'info@kovacs.hu' },
    { id: 2, name: 'Kovách és Társa', disabled: true, disabledReason: 'Inaktív partner' },
    { id: 3, name: 'Kovacsics Bt.', disabled: true, email: 'bt@kovacsics.hu' }
  ];
  const ready = (list = items, isRecent = false) => ({
    status: 'ready',
    query: isRecent ? '' : 'kov',
    isRecent,
    items: list
  });
  const render = (inputs: Record<string, unknown> = {}): void => {
    Object.entries({ state: ready(), query: 'kov', idPrefix: 'partner', ...inputs }).forEach(
      ([key, value]) => fixture.componentRef.setInput(key, value)
    );
    fixture.detectChanges();
  };
  const options = (): Array<HTMLElement> => Array.from(element.querySelectorAll('[role="option"]'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DdataUiInputModule],
      declarations: [TestItemTemplateComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(DdataAutocompletePanelComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
  });

  it('should render a named listbox with options, ids and the highlight', () => {
    render({ listboxLabel: 'Találatok: Partner', descriptionField: 'email' });
    const listbox = element.querySelector('[role="listbox"]');

    expect(listbox.id).toBe('partner_listbox');
    expect(listbox.getAttribute('aria-label')).toBe('Találatok: Partner');
    expect(listbox.hasAttribute('aria-busy')).toBe(false);
    expect(options().map((option) => option.id)).toEqual([
      'partner_option_0',
      'partner_option_1',
      'partner_option_2'
    ]);
    expect(options()[0].querySelector('mark').textContent).toBe('Kov');
    expect(options()[0].querySelector('.dd-autocomplete-option-text').textContent).toBe(
      'Kovács Kft.'
    );
    expect(options()[0].title).toBe('Kovács Kft.');
    expect(options()[0].querySelector('.dd-autocomplete-option-description').textContent).toBe(
      'info@kovacs.hu'
    );
  });

  it('should show the reason of a disabled option, or its description', () => {
    render({ descriptionField: 'email' });

    expect(options()[1].getAttribute('aria-disabled')).toBe('true');
    expect(options()[1].querySelector('.dd-autocomplete-option-description').textContent).toBe(
      'Inaktív partner'
    );
    expect(options()[2].querySelector('.dd-autocomplete-option-description').textContent).toBe(
      'bt@kovacsics.hu'
    );
    expect(options()[0].hasAttribute('aria-disabled')).toBe(false);
  });

  it('should show no secondary line without a description field', () => {
    render();

    expect(options()[0].querySelector('.dd-autocomplete-option-description')).toBeNull();
  });

  it('should mark the active and the selected option', () => {
    render({ activeIndex: 1, selectedItem: { id: '1', name: 'Kovács Kft.' } });

    expect(options()[1].classList).toContain('active');
    expect(options()[0].classList).toContain('is-selected');
    expect(options()[0].getAttribute('aria-selected')).toBe('true');
    expect(options()[0].querySelector('.dd-autocomplete-check')).not.toBeNull();
    expect(options()[1].getAttribute('aria-selected')).toBe('false');
  });

  it('should select nothing for a selected item without a value', () => {
    render({ selectedItem: { name: 'Nincs ID' } });

    expect(options().some((option) => option.classList.contains('is-selected'))).toBe(false);
  });

  it('should emit an enabled picked option only', () => {
    const picked = vi.fn();

    render();
    component.picked.subscribe(picked);
    options()[1].click();
    options()[0].click();

    expect(picked).toHaveBeenCalledTimes(1);
    expect(picked).toHaveBeenCalledWith(items[0]);
  });

  it('should group the recent items under a labelled heading', () => {
    render({ state: ready(items.slice(0, 1), true), query: '' });
    const group = element.querySelector('[role="group"]');
    const heading = element.querySelector('.dd-autocomplete-heading');

    expect(group.getAttribute('aria-labelledby')).toBe('partner_heading');
    expect(heading.id).toBe('partner_heading');
    expect(heading.getAttribute('role')).toBe('presentation');
    expect(heading.textContent.trim()).toBe('Legutóbbiak');
    expect(group.querySelectorAll('[role="option"]')).toHaveLength(1);
  });

  it('should show the loading row and a busy listbox', () => {
    render({ state: { status: 'loading', query: 'kov', isRecent: false, items: [] } });

    expect(element.querySelector('[role="listbox"]').getAttribute('aria-busy')).toBe('true');
    expect(element.querySelector('.dd-autocomplete-message').textContent.trim()).toBe('Betöltés…');
    expect(options()).toHaveLength(0);
  });

  it('should show the error row with a retry button', () => {
    const retried = vi.fn();

    render({ state: { status: 'error', query: 'kov', isRecent: false, items: [] } });
    component.retried.subscribe(retried);
    const row = element.querySelector('.dd-autocomplete-error');

    expect(row.textContent).toContain('A keresés nem sikerült');
    row.querySelector('button').click();

    expect(retried).toHaveBeenCalledTimes(1);
  });

  it('should show the empty message with the query', () => {
    render({ state: ready([]), query: 'kov' });

    expect(element.querySelector('.dd-autocomplete-message').textContent.trim()).toBe(
      'Nincs találat a(z) „kov” kifejezésre.'
    );
  });

  it('should show maxResults options and the narrow search row', () => {
    const many = Array.from({ length: 10 }, (_, index) => ({ id: index, name: `Kov ${index}` }));

    render({ state: ready(many), maxResults: 8 });

    expect(options()).toHaveLength(8);
    expect(element.querySelector('.dd-autocomplete-more').textContent.trim()).toBe(
      'Szűkítsd a keresést'
    );
  });

  it('should show the create footer with the hint', () => {
    const requested = vi.fn();

    render({ showCreate: true, createLabel: 'Új partner', query: ' Új cég ' });
    component.createRequested.subscribe(requested);
    const footer = element.querySelector('.dd-autocomplete-footer');
    const button = footer.querySelector('button');

    expect(footer.querySelector('.dd-autocomplete-hint').textContent.trim()).toBe(
      'Enter: új partner'
    );
    expect(button.textContent.trim()).toBe('+ Új partner: „Új cég”');
    expect(button.title).toBe('Új partner: „Új cég”');
    button.click();

    expect(requested).toHaveBeenCalledTimes(1);
  });

  it('should render an own item template with its context', () => {
    const host = TestBed.createComponent(TestItemTemplateComponent);

    host.detectChanges();
    render({
      itemTemplate: host.componentInstance.item,
      activeIndex: 0,
      descriptionField: 'email'
    });
    const own = element.querySelectorAll('.own-item');

    expect(own).toHaveLength(3);
    expect(own[0].textContent).toBe('Kovács Kft. / info@kovacs.hu / kov');
    expect(own[0].classList).toContain('own-active');
    expect(options()[0].querySelector('mark')).toBeNull();
    expect(component.contextOf(items[1], 1)).toEqual({
      $implicit: items[1],
      item: items[1],
      label: 'Kovách és Társa',
      query: 'kov',
      active: false,
      selected: false,
      disabled: true
    });
  });
});
