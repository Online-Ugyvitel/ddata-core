import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { DialogContentItem } from '@netdjw/ddata-ui-dialog';
import { DdataUiModule } from '../../../ddata-ui.module';
import { ListDropdownComponent } from './list-dropdown.component';

@Component({ template: '', standalone: true })
class DummyDialogComponent {}
const KEY_CODES: Record<string, number> = {
  Tab: 9,
  Enter: 13,
  Escape: 27,
  ' ': 32,
  End: 35,
  Home: 36,
  ArrowUp: 38,
  ArrowDown: 40
};

describe('ListDropdownComponent', () => {
  let component: ListDropdownComponent;
  let fixture: ComponentFixture<ListDropdownComponent>;
  let router: Router;
  /** The opener button, found the way a screen reader names it. */
  const trigger = (): HTMLButtonElement =>
    fixture.nativeElement.querySelector('button[aria-label="Lista menü"]');
  /** The open menu panel; it is rendered into the CDK overlay, outside the component. */
  const menu = (): HTMLElement | null => document.querySelector('[role="menu"]');
  const menuItems = (): Array<HTMLElement> =>
    Array.from(document.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitem"]'));
  const menuItem = (name: string): HTMLElement | undefined =>
    menuItems().find((item) => item.textContent.trim() === name);
  const press = (target: EventTarget, key: string): void => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });

    Object.defineProperty(event, 'keyCode', { get: () => KEY_CODES[key] });
    target.dispatchEvent(event);
    fixture.detectChanges();
  };
  const render = (inputs: Partial<ListDropdownComponent> = {}): void => {
    Object.entries(inputs).forEach(([name, value]) => fixture.componentRef.setInput(name, value));
    fixture.detectChanges();
  };
  const open = (): void => {
    trigger().click();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DdataUiModule],
      providers: [provideRouter([])]
    }).compileComponents();
    fixture = TestBed.createComponent(ListDropdownComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('should create', () => {
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('trigger', () => {
    it('should be a named button what opens a menu', () => {
      render();

      expect(trigger()).toBeTruthy();
      expect(trigger().getAttribute('type')).toBe('button');
      expect(trigger().getAttribute('title')).toBe('Lista menü');
      expect(trigger().getAttribute('aria-haspopup')).toBe('menu');
      expect(trigger().getAttribute('aria-expanded')).toBe('false');
      expect(trigger().classList).toContain('dd-btn-neutral');
      expect(menu()).toBeNull();
    });

    it('should open the menu with menu items on click', () => {
      render();
      open();

      expect(menu()).toBeTruthy();
      expect(menu().getAttribute('aria-label')).toBe('Lista menü');
      expect(menu().classList).toContain('dd-menu');
      expect(menuItem('Törlés')).toBeTruthy();
      expect(trigger().getAttribute('aria-expanded')).toBe('true');
    });

    it('should close the opened menu on a second click', () => {
      render();
      open();
      open();

      expect(menu()).toBeNull();
    });

    it.each(['Enter', ' ', 'ArrowDown'])('should open the menu with the "%s" key', (key) => {
      render({ editLink: '/edit/1' });
      trigger().focus();

      press(trigger(), key);

      expect(menu()).toBeTruthy();
      expect(document.activeElement).toBe(menuItem('Szerkesztés'));
    });
  });

  describe('keyboard navigation', () => {
    beforeEach(() => {
      render({
        editLink: '/edit/1',
        customDropdownItems: [{ name: 'Másolás', eventMsg: 'copy' }]
      });
      trigger().focus();
      press(trigger(), 'ArrowDown');
    });

    it('should step with the arrow keys', () => {
      expect(document.activeElement).toBe(menuItem('Szerkesztés'));

      press(document.activeElement, 'ArrowDown');

      expect(document.activeElement).toBe(menuItem('Törlés'));

      press(document.activeElement, 'ArrowUp');

      expect(document.activeElement).toBe(menuItem('Szerkesztés'));
    });

    it('should jump to the last and the first item with End and Home', () => {
      press(document.activeElement, 'End');

      expect(document.activeElement).toBe(menuItem('Másolás'));

      press(document.activeElement, 'Home');

      expect(document.activeElement).toBe(menuItem('Szerkesztés'));
    });

    it('should close with Escape and return the focus to the trigger', () => {
      press(document.activeElement, 'Escape');

      expect(menu()).toBeNull();
      expect(document.activeElement).toBe(trigger());
    });

    it('should close with Tab', () => {
      press(document.activeElement, 'Tab');

      expect(menu()).toBeNull();
    });
  });

  describe('menu items', () => {
    it('should show only the delete item by default', () => {
      render();
      open();

      expect(menuItems().map((item) => item.textContent.trim())).toEqual(['Törlés']);
    });

    it('should emit "delete" and close the menu when the delete item is clicked', () => {
      const spy = vi.spyOn(component.customDropdownEvent, 'emit');

      render();
      open();
      menuItem('Törlés').click();
      fixture.detectChanges();

      expect(spy).toHaveBeenCalledWith('delete');
      expect(menu()).toBeNull();
    });

    it('should mark the delete item as destructive', () => {
      render();
      open();

      expect(menuItem('Törlés').classList).toContain('dd-menu-item-destructive');
      expect(menuItem('Törlés').getAttribute('title')).toBe('Törlés');
    });

    it('should not show the delete item when showDelete is false', () => {
      render({ showDelete: false, editLink: '/edit/1' });
      open();

      expect(menuItem('Törlés')).toBeUndefined();
      expect(menuItem('Szerkesztés')).toBeTruthy();
    });

    it('should not show the edit item without editLink', () => {
      render({ editLink: '' });
      open();

      expect(menuItem('Szerkesztés')).toBeUndefined();
    });

    it('should navigate to the editLink with the edit item', () => {
      render({ editLink: '/edit/1' });
      open();

      expect(menuItem('Szerkesztés').getAttribute('title')).toBe('Módosítás');

      menuItem('Szerkesztés').click();
      fixture.detectChanges();

      expect(router.navigateByUrl).toHaveBeenCalled();
      expect(router.serializeUrl(vi.mocked(router.navigateByUrl).mock.calls[0][0] as never)).toBe(
        '/edit/1'
      );
      expect(menu()).toBeNull();
    });

    it('should navigate with a custom link item and emit with a custom event item', () => {
      const spy = vi.spyOn(component.customDropdownEvent, 'emit');

      render({
        customDropdownItems: [
          { name: 'Részletek', link: '/details/1' },
          { name: 'Másolás', eventMsg: 'copy' }
        ]
      });
      open();
      menuItem('Részletek').click();
      fixture.detectChanges();

      expect(router.serializeUrl(vi.mocked(router.navigateByUrl).mock.calls[0][0] as never)).toBe(
        '/details/1'
      );
      expect(spy).not.toHaveBeenCalled();

      open();
      menuItem('Másolás').click();
      fixture.detectChanges();

      expect(spy).toHaveBeenCalledWith('copy');
    });

    it('should render an item for both the link and the event of a custom item', () => {
      render({
        showDelete: false,
        customDropdownItems: [{ name: 'Mindkettő', link: '/both', eventMsg: 'both' }]
      });
      open();

      expect(menuItems()).toHaveLength(2);
    });

    it('should not render a custom item without link and event', () => {
      render({ showDelete: false, customDropdownItems: [{ name: 'Semmi' }] });
      open();

      expect(menuItems()).toHaveLength(0);
    });

    it('should show the href link only when showHref is true', () => {
      render({ href: 'https://example.com/file.pdf', hrefText: 'Letöltés' });
      open();

      expect(menuItem('Letöltés')).toBeUndefined();

      open();
      render({ showHref: true });
      open();
      const link = menuItem('Letöltés');

      expect(link.tagName).toBe('A');
      expect(link.getAttribute('href')).toBe('https://example.com/file.pdf');
    });

    it('should not show the hidden dialog items and open the dialog of the visible ones', () => {
      const content = new DialogContentItem(DummyDialogComponent, { id: 1 });
      const spy = vi.spyOn(component.showModal, 'emit');

      render({
        dialogItems: [
          { name: 'Új partner', createDialogContent: () => content },
          { name: 'Rejtett', visible: false, createDialogContent: () => content }
        ]
      });
      open();

      expect(menuItem('Rejtett')).toBeUndefined();

      menuItem('Új partner').click();
      fixture.detectChanges();

      expect(spy).toHaveBeenCalledWith(content);
      expect(menu()).toBeNull();
    });

    it('should not emit showModal when the dialog item creates no content', () => {
      const spy = vi.spyOn(component.showModal, 'emit');

      render({ dialogItems: [{ name: 'Üres', createDialogContent: () => null }] });
      open();
      menuItem('Üres').click();

      expect(spy).not.toHaveBeenCalled();
    });

    it('should handle empty custom and dialog item lists', () => {
      render({ customDropdownItems: [], dialogItems: [] });
      open();

      expect(menuItems()).toHaveLength(1);
    });
  });

  it('should close the menu and leave no overlay behind when it is destroyed', () => {
    render();
    open();

    expect(menu()).toBeTruthy();

    fixture.destroy();

    expect(menu()).toBeNull();
    expect(document.querySelector('.cdk-overlay-pane')).toBeNull();
  });

  describe('styles', () => {
    /** The component styles without the encapsulation placeholders of the compiler. */
    const styles = (): string =>
      (ListDropdownComponent as unknown as { ɵcmp: { styles: Array<string> } }).ɵcmp.styles
        .join('\n')
        .replace(/%NS%/g, '')
        .replace(/\[_ngcontent-%COMP%\]/g, '');
    /** The declarations of the rule with exactly this selector. */
    const rule = (selector: string): Array<string> => {
      const block = Array.from(styles().matchAll(/([^{}]+)\{([^}]*)\}/g)).find(([, selectors]) =>
        selectors.split(',').some((item) => item.trim() === selector)
      );

      return (block?.[2] ?? '')
        .split(';')
        .map((declaration) => declaration.trim())
        .filter((declaration) => !!declaration);
    };

    it('should style the panel', () => {
      render();
      open();
      const panel = getComputedStyle(menu());

      expect(panel.borderRadius).toBe('0.625rem'); // 10 px
      expect(panel.minWidth).toBe('200px'); // 12.5rem
      expect(rule('.dd-menu')).toEqual(
        expect.arrayContaining([
          'border: 1px solid var(--bs-border-color)',
          'border-radius: 0.625rem',
          'box-shadow: var(--dcms-elevation, var(--bs-box-shadow))',
          'background-color: var(--bs-body-bg)',
          'padding: var(--dcms-space-0-375, 0.375rem)'
        ])
      );
    });

    it('should style the rows', () => {
      render();
      open();
      const row = getComputedStyle(menuItem('Törlés'));

      expect(row.fontSize).toBe('13px');
      expect(row.cursor).toBe('pointer');
      expect(row.borderRadius).toBe('0.4375rem'); // 7 px
      expect(rule('.dd-menu-item')).toEqual(
        expect.arrayContaining([
          'font-size: 13px',
          'color: var(--bs-body-color)',
          'padding: var(--dcms-space-0-5, 0.5rem) var(--dcms-space-0-625, 0.625rem)',
          'border-radius: 0.4375rem',
          'cursor: pointer'
        ])
      );
      expect(rule('.dd-menu-item:hover')).toContain('background-color: var(--bs-secondary-bg)');
      expect(rule('.dd-menu-item:focus-visible')).toEqual([
        'outline: 2px solid var(--dcms-focus-ring, var(--bs-primary-text-emphasis))',
        'outline-offset: 2px'
      ]);
      expect(rule('.dd-menu-item[aria-disabled=true]')).toContain(
        'color: var(--bs-tertiary-color)'
      );
    });

    it('should colour the destructive row with the destructive token', () => {
      render();
      open();

      expect(menuItem('Törlés').matches('.dd-menu-item-destructive')).toBe(true);
      expect(rule('.dd-menu-item-destructive')).toEqual([
        'color: var(--dcms-destructive-color, var(--bs-danger-text-emphasis))'
      ]);
    });

    it('should give the trigger a focus ring', () => {
      expect(rule('.dd-btn-neutral:focus-visible')).toContain(
        'outline: 2px solid var(--dcms-focus-ring, var(--bs-primary-text-emphasis))'
      );
    });

    it('should use no fixed hex colour', () => {
      expect(styles()).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    });
  });

  it('isVisible() should hide only the explicitly hidden dialog items', () => {
    const createDialogContent = (): DialogContentItem => null;

    expect(component.isVisible({ name: 'Default', createDialogContent })).toBe(true);
    expect(component.isVisible({ name: 'Visible', visible: true, createDialogContent })).toBe(true);
    expect(component.isVisible({ name: 'Hidden', visible: false, createDialogContent })).toBe(
      false
    );
  });

  it('openDialog() should emit the content created by the item', () => {
    const content = new DialogContentItem(DummyDialogComponent, { id: 1 });
    const spy = vi.spyOn(component.showModal, 'emit');

    component.openDialog({ name: 'Create', createDialogContent: () => content });

    expect(spy).toHaveBeenCalledWith(content);
  });

  it('openDialog() should not emit when the item creates no content', () => {
    const spy = vi.spyOn(component.showModal, 'emit');

    component.openDialog({ name: 'Create', createDialogContent: () => null });

    expect(spy).not.toHaveBeenCalled();
  });
});
