// @ts-nocheck -- the spec reads DOM nodes without null checks
import { OverlayContainer } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  TemplateRef,
  ViewChild,
  ViewContainerRef
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DdataUiInputModule } from '../../ddata-ui-input.module';
import { PickerOverlayRef } from './picker-overlay-ref';
import { PickerOverlayService } from './picker-overlay.service';

@Component({
  selector: 'dd-test-picker-host',
  template: `
    <div data-bs-theme="dark">
      <div class="dd-control" #origin>
        <input id="field" />
      </div>
    </div>
    <button id="outside" type="button">outside</button>
    <ng-template #panel><button id="inside" type="button">nap</button></ng-template>
  `,
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
class TestPickerHostComponent {
  @ViewChild('origin') origin: ElementRef<HTMLElement>;
  @ViewChild('panel') panel: TemplateRef<unknown>;

  constructor(readonly viewContainerRef: ViewContainerRef) {}
}

@Component({
  selector: 'dd-test-picker-content',
  template: `<button id="component-content" type="button">tartalom</button>`,
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush
})
class TestPickerContentComponent {}

describe('PickerOverlayService', () => {
  let fixture: ComponentFixture<TestPickerHostComponent>;
  let host: TestPickerHostComponent;
  let service: PickerOverlayService;
  let container: HTMLElement;
  const pane = (): HTMLElement | null => container.querySelector('.cdk-overlay-pane');
  const byId = (id: string): HTMLElement => document.getElementById(id);
  const openTemplate = (extra: Record<string, unknown> = {}): PickerOverlayRef =>
    service.open({
      origin: host.origin,
      template: host.panel,
      viewContainerRef: host.viewContainerRef,
      ariaLabel: 'Dátum választása: Megjelenés',
      role: 'dialog',
      ...extra
    });
  const keydown = (target: Element, key: string, init: KeyboardEventInit = {}): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });

    target.dispatchEvent(event);

    return event;
  };
  const clickOn = (target: Element): void => {
    target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DdataUiInputModule],
      declarations: [TestPickerHostComponent, TestPickerContentComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(TestPickerHostComponent);
    host = fixture.componentInstance;
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    service = TestBed.inject(PickerOverlayService);
    container = TestBed.inject(OverlayContainer).getContainerElement();
  });

  afterEach(() => {
    fixture.nativeElement.remove();
  });

  it('should open a template in a decorated .cdk-overlay-pane', () => {
    const ref = openTemplate({ panelClass: 'my-panel', id: 'my-panel-id' });

    expect(ref.isOpen).toBe(true);
    expect(pane().classList).toContain('dd-picker-panel');
    expect(pane().classList).toContain('my-panel');
    expect(pane().getAttribute('role')).toBe('dialog');
    expect(pane().getAttribute('aria-modal')).toBe('false');
    expect(pane().getAttribute('aria-label')).toBe('Dátum választása: Megjelenés');
    expect(pane().getAttribute('data-bs-theme')).toBe('dark');
    expect(pane().id).toBe('my-panel-id');
    expect(ref.id).toBe('my-panel-id');
    expect(ref.overlayElement).toBe(pane());
    expect(ref.componentRef).toBeNull();
    expect(pane().querySelector('#inside')).not.toBeNull();
  });

  it('should attach below the field with the fallback positions and the reposition strategy', () => {
    const ref = openTemplate();
    const config = ref.overlayRef.getConfig();
    const strategy = config.positionStrategy as unknown as {
      _preferredPositions: Array<Record<string, unknown>>;
    };

    expect(config.hasBackdrop).toBe(false);
    expect(config.scrollStrategy.constructor.name).toContain('RepositionScrollStrategy');
    expect(strategy._preferredPositions).toEqual([
      expect.objectContaining({ originY: 'bottom', overlayY: 'top', originX: 'start', offsetY: 4 }),
      expect.objectContaining({ originY: 'bottom', overlayY: 'top', originX: 'end', offsetY: 4 }),
      expect.objectContaining({ originY: 'top', overlayY: 'bottom', originX: 'start', offsetY: -4 })
    ]);
    expect(() => ref.updatePosition()).not.toThrow();
  });

  it('should size the pane with width and minWidth', () => {
    openTemplate({ width: 320, minWidth: '14rem' });

    expect(pane().style.width).toBe('320px');
    expect(pane().style.minWidth).toBe('14rem');
  });

  it('should leave the pane size to its content by default', () => {
    openTemplate();

    expect(pane().style.width).toBe('');
    expect(pane().style.minWidth).toBe('');
  });

  it('should set no aria-modal and no theme for a listbox outside of a theme boundary', () => {
    host.origin.nativeElement.parentElement.removeAttribute('data-bs-theme');
    openTemplate({ role: 'listbox' });

    expect(pane().getAttribute('role')).toBe('listbox');
    expect(pane().hasAttribute('aria-modal')).toBe(false);
    expect(pane().hasAttribute('data-bs-theme')).toBe(false);
    expect(pane().classList.length).toBeGreaterThan(0);
  });

  it('should leave the pane without a role and a name for role none', () => {
    openTemplate({ role: 'none', id: 'plain-pane' });

    expect(pane().hasAttribute('role')).toBe(false);
    expect(pane().hasAttribute('aria-label')).toBe(false);
    expect(pane().hasAttribute('aria-modal')).toBe(false);
    expect(pane().id).toBe('plain-pane');
    expect(pane().getAttribute('data-bs-theme')).toBe('dark');
  });

  it('should open a component', () => {
    const ref = service.open<TestPickerContentComponent>({
      origin: host.origin,
      template: TestPickerContentComponent,
      ariaLabel: 'Tartalom',
      role: 'dialog'
    });

    expect(ref.componentRef.instance).toBeInstanceOf(TestPickerContentComponent);
    expect(pane().querySelector('#component-content')).not.toBeNull();
    ref.close();
  });

  it('should need a view container for a template', () => {
    expect(() => openTemplate({ viewContainerRef: undefined })).toThrowError(/viewContainerRef/);
  });

  it('should close on Escape, stop the event and give the focus back to the field', () => {
    const ref = openTemplate();
    const closed = vi.fn();
    const outer = vi.fn();

    ref.closed.subscribe(closed);
    document.addEventListener('keydown', outer);
    byId('inside').focus();
    const event = keydown(byId('inside'), 'Escape');

    expect(event.defaultPrevented).toBe(true);
    expect(outer).not.toHaveBeenCalled();
    expect(closed).toHaveBeenCalledTimes(1);
    expect(ref.isOpen).toBe(false);
    expect(pane()).toBeNull();
    expect(document.activeElement).toBe(byId('field'));
    document.removeEventListener('keydown', outer);
  });

  it('should ignore other keys and Escape with a modifier', () => {
    const ref = openTemplate();

    keydown(byId('inside'), 'Enter');
    keydown(byId('inside'), 'Escape', { shiftKey: true });

    expect(ref.isOpen).toBe(true);
  });

  it('should give the focus to returnFocusTo', () => {
    const target = byId('outside');
    const ref = openTemplate({ returnFocusTo: target });

    ref.close();

    expect(document.activeElement).toBe(target);
  });

  it('should not move the focus when closed with restoreFocus = false', () => {
    const ref = openTemplate();

    byId('inside').focus();
    ref.close(false);

    expect(ref.isOpen).toBe(false);
    expect(document.activeElement).not.toBe(byId('field'));
  });

  it('should focus the origin itself without a focusable child', () => {
    byId('field').remove();
    host.origin.nativeElement.tabIndex = -1;
    const ref = openTemplate();

    ref.close();

    expect(document.activeElement).toBe(host.origin.nativeElement);
  });

  it('should close on an outside click and keep the focus on the clicked control', () => {
    const ref = openTemplate();

    byId('outside').focus();
    clickOn(byId('outside'));

    expect(ref.isOpen).toBe(false);
    expect(document.activeElement).toBe(byId('outside'));
  });

  it('should leave clicks on the field and in the panel alone', () => {
    const ref = openTemplate();

    clickOn(byId('field'));
    clickOn(byId('inside'));

    expect(ref.isOpen).toBe(true);
  });

  it('should close only once', () => {
    const ref = openTemplate();
    const closed = vi.fn();

    ref.closed.subscribe(closed);
    ref.close();
    ref.close();
    ref.updatePosition();

    expect(closed).toHaveBeenCalledTimes(1);
  });
});
