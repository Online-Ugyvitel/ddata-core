// @ts-nocheck -- generated spec uses loosely typed mock models, events and private members
import { ChangeDetectorRef, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting
} from '@angular/platform-browser-dynamic/testing';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faSave } from '@fortawesome/free-solid-svg-icons';
import { DdataUiConfirmDialogComponent } from './confirm-dialog.component';
import { DialogType } from '../../models/dialog/dialog.interface';
import { DdataUiDialogModule } from '../../ddata-ui-dialog.module';
import { DdataUiModalDialogComponent } from '../modal-dialog/modal-dialog.component';

describe('DdataUiConfirmDialogComponent', () => {
  let component: DdataUiConfirmDialogComponent;
  let fixture: ComponentFixture<DdataUiConfirmDialogComponent>;
  let debugElement;
  let element;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DdataUiConfirmDialogComponent],
      imports: [FontAwesomeModule]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DdataUiConfirmDialogComponent);
    component = fixture.componentInstance;
    debugElement = fixture.debugElement;
    element = debugElement.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => {
    if (element && element.parentNode) {
      element.parentNode.removeChild(element);
    }
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Component Initialization', () => {
    it('should have default input values', () => {
      expect(component.title).toBe('');
      expect(component.content).toBe('');
      expect(component.type).toBe('message');
      expect(component.showDialog).toBe(false);
      expect(component.overlayClickCloseDialog).toBe(true);
      expect(component.successButtonText).toBe('OK');
      expect(component.cancelButtonText).toBe('Mégse');
      expect(component.closeButtonText).toBe('Bezárás');
      expect(component.closeButtonClass).toBe('btn dd-btn-neutral close');
      expect(component.size).toBe('md');
      expect(component.titleIcon).toBeNull();
      expect(component.subtitle).toBe('');
      expect(component.initialFocus).toBe('cancel');
      expect(component.alternativeButtonText).toBe('');
    });

    it('should render the close button with the colour-mode-aware class and its aria-label', () => {
      fixture.componentRef.setInput('closeButtonText', 'Bezárás');
      fixture.componentRef.setInput('showDialog', true);
      fixture.detectChanges();
      const close: HTMLButtonElement = element.querySelector('.modal-header button');

      expect(Array.from(close.classList).sort()).toEqual(['btn', 'close', 'dd-btn-neutral']);
      expect(close.getAttribute('aria-label')).toBe('Bezárás');
      expect(close.querySelector('fa-icon')).toBeTruthy();
    });

    it('should render the close button with the given closeButtonClass', () => {
      fixture.componentRef.setInput('closeButtonClass', 'btn btn-close');
      fixture.componentRef.setInput('showDialog', true);
      fixture.detectChanges();
      const close: HTMLButtonElement = element.querySelector('.modal-header button');

      expect(Array.from(close.classList).sort()).toEqual(['btn', 'btn-close']);
      expect(close.getAttribute('aria-label')).toBe('Bezárás');
    });

    it('should have confirmed property set to false', () => {
      expect(component.confirmed).toBe(false);
    });

    it('should have icon object with expected FontAwesome icons', () => {
      expect(component.icon).toBeDefined();
      expect(component.icon.close).toBeDefined();
      expect(component.icon.info).toBeDefined();
      expect(component.icon.alert).toBeDefined();
      expect(component.icon.delete).toBeDefined();
    });
  });

  describe('Input Properties', () => {
    it('should accept title input', () => {
      const testTitle = 'Test Dialog Title';

      component.title = testTitle;

      expect(component.title).toBe(testTitle);
    });

    it('should accept content input', () => {
      const testContent = 'Test dialog content message';

      component.content = testContent;

      expect(component.content).toBe(testContent);
    });

    it('should accept type input', () => {
      const testType: DialogType = 'delete';

      component.type = testType;

      expect(component.type).toBe(testType);
    });

    it('should accept showDialog input', () => {
      component.showDialog = true;

      expect(component.showDialog).toBe(true);
    });

    it('should accept overlayClickCloseDialog input', () => {
      component.overlayClickCloseDialog = false;

      expect(component.overlayClickCloseDialog).toBe(false);
    });

    it('should accept successButtonText input', () => {
      const testText = 'Confirm';

      component.successButtonText = testText;

      expect(component.successButtonText).toBe(testText);
    });

    it('should accept cancelButtonText input', () => {
      const testText = 'Decline';

      component.cancelButtonText = testText;

      expect(component.cancelButtonText).toBe(testText);
    });

    it('should accept closeButtonText input', () => {
      const testText = 'Exit';

      component.closeButtonText = testText;

      expect(component.closeButtonText).toBe(testText);
    });
  });

  describe('cancel method', () => {
    it('should set showDialog to false', () => {
      component.showDialog = true;
      component.cancel();

      expect(component.showDialog).toBe(false);
    });

    it('should emit pressed event with false', () => {
      vi.spyOn(component.pressed, 'emit').mockReturnValue(undefined);
      component.cancel();

      expect(component.pressed.emit).toHaveBeenCalledWith(false);
    });

    it('should set showDialog to false and emit pressed with false in one call', () => {
      component.showDialog = true;
      vi.spyOn(component.pressed, 'emit').mockReturnValue(undefined);

      component.cancel();

      expect(component.showDialog).toBe(false);
      expect(component.pressed.emit).toHaveBeenCalledWith(false);
    });
  });

  describe('confirmModal method', () => {
    it('should emit pressed event with true', () => {
      component.showDialog = true;
      vi.spyOn(component.pressed, 'emit').mockReturnValue(undefined);
      component.confirmModal();

      expect(component.pressed.emit).toHaveBeenCalledWith(true);
    });

    it('should set showDialog to false', () => {
      component.showDialog = true;
      component.confirmModal();

      expect(component.showDialog).toBe(false);
    });

    it('should emit confirm event', () => {
      component.showDialog = true;
      vi.spyOn(component.confirm, 'emit').mockReturnValue(undefined);
      component.confirmModal();

      expect(component.confirm.emit).toHaveBeenCalled();
    });

    it('should emit pressed, set showDialog false, and emit confirm in one call', () => {
      component.showDialog = true;
      vi.spyOn(component.pressed, 'emit').mockReturnValue(undefined);
      vi.spyOn(component.confirm, 'emit').mockReturnValue(undefined);

      component.confirmModal();

      expect(component.pressed.emit).toHaveBeenCalledWith(true);
      expect(component.showDialog).toBe(false);
      expect(component.confirm.emit).toHaveBeenCalled();
    });
  });

  describe('clickOnOverlay method', () => {
    it('should call cancel when overlayClickCloseDialog is true', () => {
      component.overlayClickCloseDialog = true;
      vi.spyOn(component, 'cancel').mockReturnValue(undefined);

      component.clickOnOverlay();

      expect(component.cancel).toHaveBeenCalled();
    });

    it('should not call cancel when overlayClickCloseDialog is false', () => {
      component.overlayClickCloseDialog = false;
      vi.spyOn(component, 'cancel').mockReturnValue(undefined);

      component.clickOnOverlay();

      expect(component.cancel).not.toHaveBeenCalled();
    });

    it('should emit pressed with false when overlayClickCloseDialog is true', () => {
      component.overlayClickCloseDialog = true;
      vi.spyOn(component.pressed, 'emit').mockReturnValue(undefined);

      component.clickOnOverlay();

      expect(component.pressed.emit).toHaveBeenCalledWith(false);
    });

    it('should not emit any events when overlayClickCloseDialog is false', () => {
      component.overlayClickCloseDialog = false;
      vi.spyOn(component.pressed, 'emit').mockReturnValue(undefined);
      vi.spyOn(component.confirm, 'emit').mockReturnValue(undefined);

      component.clickOnOverlay();

      expect(component.pressed.emit).not.toHaveBeenCalled();
      expect(component.confirm.emit).not.toHaveBeenCalled();
    });
  });

  describe('Event Emitters', () => {
    it('should have confirm output EventEmitter', () => {
      expect(component.confirm).toBeDefined();
      expect(component.confirm.emit).toEqual(expect.any(Function));
    });

    it('should have pressed output EventEmitter', () => {
      expect(component.pressed).toBeDefined();
      expect(component.pressed.emit).toEqual(expect.any(Function));
    });
  });

  describe('Integration scenarios', () => {
    it('should handle full dialog confirmation flow', () => {
      vi.spyOn(component.pressed, 'emit').mockReturnValue(undefined);
      vi.spyOn(component.confirm, 'emit').mockReturnValue(undefined);

      // Setup dialog
      component.showDialog = true;
      component.title = 'Confirm Action';
      component.content = 'Are you sure?';

      // User confirms
      component.confirmModal();

      expect(component.showDialog).toBe(false);
      expect(component.pressed.emit).toHaveBeenCalledWith(true);
      expect(component.confirm.emit).toHaveBeenCalled();
    });

    it('should handle dialog cancellation flow', () => {
      vi.spyOn(component.pressed, 'emit').mockReturnValue(undefined);
      vi.spyOn(component.confirm, 'emit').mockReturnValue(undefined);

      // Setup dialog
      component.showDialog = true;
      component.title = 'Confirm Action';
      component.content = 'Are you sure?';

      // User cancels
      component.cancel();

      expect(component.showDialog).toBe(false);
      expect(component.pressed.emit).toHaveBeenCalledWith(false);
      expect(component.confirm.emit).not.toHaveBeenCalled();
    });

    it('should handle overlay click when enabled', () => {
      vi.spyOn(component.pressed, 'emit').mockReturnValue(undefined);

      // Setup dialog with overlay click enabled
      component.showDialog = true;
      component.overlayClickCloseDialog = true;

      // User clicks overlay
      component.clickOnOverlay();

      expect(component.showDialog).toBe(false);
      expect(component.pressed.emit).toHaveBeenCalledWith(false);
    });

    it('should ignore overlay click when disabled', () => {
      vi.spyOn(component.pressed, 'emit').mockReturnValue(undefined);

      // Setup dialog with overlay click disabled
      component.showDialog = true;
      component.overlayClickCloseDialog = false;

      // User clicks overlay
      component.clickOnOverlay();

      expect(component.showDialog).toBe(true);
      expect(component.pressed.emit).not.toHaveBeenCalled();
    });
  });

  describe('rendered dialog', () => {
    const open = (inputs: Record<string, unknown> = {}): void => {
      // showDialog last: the dialog reads its other inputs when it opens
      Object.entries({ ...inputs, showDialog: true }).forEach(([key, value]) =>
        fixture.componentRef.setInput(key, value)
      );
      fixture.detectChanges();
    };
    const query = (selector: string): HTMLElement | null => element.querySelector(selector);
    const footerButtons = (): Array<HTMLButtonElement> =>
      Array.from(element.querySelectorAll('.modal-footer button'));
    // the primary button is the last element of the footer
    const confirmButton = (): HTMLButtonElement => footerButtons()[footerButtons().length - 1];
    const titleIcon = (): HTMLElement | null => query('.modal-header fa-icon.dd-modal-title-icon');
    const overlay = (): HTMLElement => query('.modal-overlay');

    it('should not render the dialog and keep the overlay inactive while hidden', () => {
      expect(query('.modal')).toBeNull();
      expect(overlay().classList.contains('active')).toBe(false);
    });

    it('should render title, content and activate the overlay when shown', () => {
      open({ title: 'Delete item', content: 'Are you sure?' });

      expect(query('.modal-title').textContent.trim()).toBe('Delete item');
      expect(query('.content-container p').textContent.trim()).toBe('Are you sure?');
      expect(overlay().classList.contains('active')).toBe(true);
    });

    it('should render custom button labels', () => {
      open({ successButtonText: 'Yes', cancelButtonText: 'No', closeButtonText: 'Dismiss' });
      const [cancelButton, confirmButton] = footerButtons();

      expect(confirmButton.textContent.trim()).toBe('Yes');
      expect(cancelButton.textContent.trim()).toBe('No');
      expect(query('.modal-header button').getAttribute('aria-label')).toBe('Dismiss');
    });

    describe('type', () => {
      it.each([
        ['message', 'dialog', 'btn-primary', 'info'],
        ['warning', 'alertdialog', 'btn-primary', 'alert'],
        ['delete', 'alertdialog', 'btn-danger', 'delete']
      ])(
        'should render a "%s" dialog as %s with a %s primary button and the %s title icon',
        (type, role, buttonClass, icon) => {
          open({ type });
          const [cancelButton, primaryButton] = footerButtons();

          expect(query('.modal').getAttribute('role')).toBe(role);
          expect(primaryButton.classList.contains(buttonClass)).toBe(true);
          expect(cancelButton.textContent.trim()).toBe('Mégse');
          expect(cancelButton.classList.contains('dd-btn-neutral')).toBe(true);
          expect(titleIcon().querySelector('svg').getAttribute('data-icon')).toBe(
            component.icon[icon].iconName
          );
          expect(titleIcon().classList.contains(`dd-modal-title-icon-${type}`)).toBe(true);
        }
      );

      it('should no longer render an icon in the body', () => {
        open({ type: 'delete' });

        expect(query('.modal-body fa-icon')).toBeNull();
        expect(query('.icon-container')).toBeNull();
      });

      it('should render only the confirm button without styling or icon for an unknown type', () => {
        open({ type: 'custom' });
        const buttons = footerButtons();

        expect(buttons.length).toBe(1);
        expect(buttons[0].className.trim()).toBe('btn');
        expect(titleIcon()).toBeNull();
        expect(query('.modal').getAttribute('role')).toBe('dialog');
      });

      it('should use the given titleIcon instead of the default of the type', () => {
        open({ type: 'delete', titleIcon: faSave });

        expect(titleIcon().querySelector('svg').getAttribute('data-icon')).toBe(faSave.iconName);
      });

      it('should fall back to the default icon of the type for an empty titleIcon', () => {
        open({ type: 'warning', titleIcon: null });

        expect(component.headerIcon).toBe(component.icon.alert);
        expect(titleIcon()).not.toBeNull();
      });
    });

    describe('footer', () => {
      it('should put the primary button last, after the cancel button', () => {
        open({ type: 'delete', successButtonText: 'Törlés' });
        const footer = query('.modal-footer');

        expect(footer.lastElementChild).toBe(confirmButton());
        expect(confirmButton().textContent.trim()).toBe('Törlés');
        expect(footerButtons().map((button) => button.textContent.trim())).toEqual([
          'Mégse',
          'Törlés'
        ]);
      });

      it('should not render the alternative button without its text', () => {
        open();

        expect(query('.dd-modal-alternative')).toBeNull();
      });

      it('should render the alternative button first and emit alternative once on click', () => {
        const alternativeSpy = vi.fn();
        const pressedSpy = vi.fn();
        const confirmSpy = vi.fn();
        const changeSpy = vi.fn();

        component.alternative.subscribe(alternativeSpy);
        component.pressed.subscribe(pressedSpy);
        component.confirm.subscribe(confirmSpy);
        component.showDialogChange.subscribe(changeSpy);
        open({ alternativeButtonText: 'Mentés nélkül kilépés', successButtonText: 'Mentés' });
        const alternative = footerButtons()[0];

        expect(alternative.classList.contains('dd-modal-alternative')).toBe(true);
        expect(alternative.textContent.trim()).toBe('Mentés nélkül kilépés');
        expect(footerButtons().map((button) => button.textContent.trim())).toEqual([
          'Mentés nélkül kilépés',
          'Mégse',
          'Mentés'
        ]);

        // a fast double click
        alternative.click();
        alternative.click();
        fixture.detectChanges();

        expect(alternativeSpy).toHaveBeenCalledTimes(1);
        expect(changeSpy).toHaveBeenCalledExactlyOnceWith(false);
        expect(pressedSpy).not.toHaveBeenCalled();
        expect(confirmSpy).not.toHaveBeenCalled();
        expect(query('.modal')).toBeNull();
      });
    });

    describe('header', () => {
      it('should render the subtitle only when it is given', () => {
        open();

        expect(query('.dd-modal-subtitle')).toBeNull();

        fixture.componentRef.setInput('subtitle', 'A művelet nem vonható vissza.');
        fixture.detectChanges();

        expect(query('.dd-modal-subtitle').textContent.trim()).toBe(
          'A művelet nem vonható vissza.'
        );
      });

      it.each(['sm', 'md', 'lg', 'xl'])('should size the dialog with the "%s" class', (size) => {
        open({ size });
        const dialog = query('.modal-dialog');

        expect(dialog.classList.contains(`dd-modal-${size}`)).toBe(true);
        expect(dialog.classList.contains('modal-md')).toBe(false);
        expect(dialog.classList.contains('modal-lg')).toBe(false);
      });

      it('should use the md size by default', () => {
        open();

        expect(query('.modal-dialog').classList.contains('dd-modal-md')).toBe(true);
      });
    });

    describe('initial focus', () => {
      it('should focus the cancel button by default', () => {
        open({ type: 'delete' });

        expect(document.activeElement).toBe(footerButtons()[0]);
        expect(document.activeElement.textContent.trim()).toBe('Mégse');
      });

      it('should focus the primary button with initialFocus="confirm"', () => {
        open({ type: 'delete', initialFocus: 'confirm' });

        expect(document.activeElement).toBe(confirmButton());
      });

      it('should focus the first focusable element (the close button) with initialFocus="first"', () => {
        open({ type: 'delete', initialFocus: 'first' });

        expect(document.activeElement).toBe(query('.modal-header button'));
      });

      it('should fall back to the first focusable element without a cancel button', () => {
        open({ type: 'custom' });

        expect(document.activeElement).toBe(query('.modal-header button'));
      });
    });

    it('should emit confirm once and close when the confirm button is clicked', () => {
      const confirmSpy = vi.fn();
      const pressedSpy = vi.fn();

      component.confirm.subscribe(confirmSpy);
      component.pressed.subscribe(pressedSpy);
      open();

      confirmButton().click();
      fixture.detectChanges();

      expect(confirmSpy).toHaveBeenCalledTimes(1);
      expect(pressedSpy).toHaveBeenCalledExactlyOnceWith(true);
      expect(query('.modal')).toBeNull();
    });

    it('should emit confirm only once on a fast double click', () => {
      const confirmSpy = vi.fn();
      const pressedSpy = vi.fn();

      component.confirm.subscribe(confirmSpy);
      component.pressed.subscribe(pressedSpy);
      open();
      const primary = confirmButton();

      // both clicks land before change detection removes the button
      primary.click();
      primary.click();
      fixture.detectChanges();

      expect(confirmSpy).toHaveBeenCalledTimes(1);
      expect(pressedSpy).toHaveBeenCalledExactlyOnceWith(true);
    });

    it('should not emit confirm when confirmModal is called on a closed dialog', () => {
      const confirmSpy = vi.fn();
      const pressedSpy = vi.fn();

      component.confirm.subscribe(confirmSpy);
      component.pressed.subscribe(pressedSpy);

      component.confirmModal();

      expect(confirmSpy).not.toHaveBeenCalled();
      expect(pressedSpy).not.toHaveBeenCalled();
    });

    it('should confirm again after the dialog is reopened', () => {
      const confirmSpy = vi.fn();

      component.confirm.subscribe(confirmSpy);
      open();
      confirmButton().click();
      fixture.detectChanges();

      // the parent resets its one-way binding (e.g. on `pressed`) and opens the dialog again
      fixture.componentRef.setInput('showDialog', false);
      open();
      confirmButton().click();
      fixture.detectChanges();

      expect(confirmSpy).toHaveBeenCalledTimes(2);
    });

    it.each([
      ['cancel button', '.modal-footer .dd-btn-neutral'],
      ['header close button', '.modal-header button']
    ])('should emit pressed(false) without confirm and close on the %s', (_name, selector) => {
      const confirmSpy = vi.fn();
      const pressedSpy = vi.fn();

      component.confirm.subscribe(confirmSpy);
      component.pressed.subscribe(pressedSpy);
      open();

      query(selector).click();
      fixture.detectChanges();

      expect(pressedSpy).toHaveBeenCalledExactlyOnceWith(false);
      expect(confirmSpy).not.toHaveBeenCalled();
      expect(query('.modal')).toBeNull();
      expect(overlay().classList.contains('active')).toBe(false);
    });

    it('should close on overlay click when overlayClickCloseDialog is on', () => {
      const pressedSpy = vi.fn();

      component.pressed.subscribe(pressedSpy);
      open({ overlayClickCloseDialog: true });

      overlay().click();
      fixture.detectChanges();

      expect(pressedSpy).toHaveBeenCalledExactlyOnceWith(false);
      expect(query('.modal')).toBeNull();
    });

    it('should stay open on overlay click when overlayClickCloseDialog is off', () => {
      const pressedSpy = vi.fn();

      component.pressed.subscribe(pressedSpy);
      open({ overlayClickCloseDialog: false });

      overlay().click();
      fixture.detectChanges();

      expect(pressedSpy).not.toHaveBeenCalled();
      expect(query('.modal')).not.toBeNull();
    });

    describe('accessibility', () => {
      it('should expose the dialog as a modal labelled by its title', () => {
        open({ title: 'Confirm action' });
        const dialog = query('[role="dialog"]');
        const labelId = dialog.getAttribute('aria-labelledby');

        expect(dialog.getAttribute('aria-modal')).toBe('true');
        expect(labelId).toBe(component.titleId);
        expect(element.querySelector(`#${labelId}`).textContent.trim()).toBe('Confirm action');
        expect(dialog.hasAttribute('aria-describedby')).toBe(false);
      });

      it.each(['delete', 'warning'])(
        'should expose a "%s" dialog as an alertdialog described by its content',
        (type) => {
          open({ type, title: 'Törlés', content: 'Biztosan törlöd?' });
          const dialog = query('[role="alertdialog"]');
          const descriptionId = dialog.getAttribute('aria-describedby');

          expect(dialog.getAttribute('aria-modal')).toBe('true');
          expect(descriptionId).toBe(component.contentId);
          expect(element.querySelector(`#${descriptionId}`).textContent.trim()).toBe(
            'Biztosan törlöd?'
          );
          expect(query('[role="dialog"]')).toBeNull();
        }
      );

      it('should keep the decorative title icon out of the accessible name', () => {
        open({ type: 'delete', title: 'Fájl törlése' });
        const dialog = query('[role="alertdialog"]');
        const label = element.querySelector(`#${dialog.getAttribute('aria-labelledby')}`);

        expect(titleIcon().getAttribute('aria-hidden')).toBe('true');
        expect(label.contains(titleIcon())).toBe(false);
        expect(label.textContent.trim()).toBe('Fájl törlése');
      });

      it('should give the content of every dialog instance a unique id', () => {
        const other = TestBed.createComponent(DdataUiConfirmDialogComponent).componentInstance;

        expect(other.contentId).not.toBe(component.contentId);
      });

      it('should give every dialog instance a unique title id', () => {
        const other = TestBed.createComponent(DdataUiConfirmDialogComponent).componentInstance;

        expect(other.titleId).not.toBe(component.titleId);
      });

      it('should label the icon-only close button', () => {
        open();

        expect(query('.modal-header button').getAttribute('aria-label')).toBe('Bezárás');
      });
    });

    describe('styles', () => {
      const styles = (): string =>
        (
          DdataUiConfirmDialogComponent as unknown as { ɵcmp: { styles: Array<string> } }
        ).ɵcmp.styles
          .join('\n')
          // the placeholder of the CSS variable namespace of the application
          .replace(/%NS%/g, '');

      it('should use the --dcms-scrim token for the overlay instead of the fixed dark colour', () => {
        expect(styles()).toMatch(/\.modal-overlay[^{]*\{[^}]*background:\s*var\(--dcms-scrim,/);
        expect(styles()).toMatch(/var\(--dcms-scrim,\s*rgba\(0,\s*0,\s*0,\s*0?\.5\)\)/);
        expect(styles()).not.toMatch(/rgba\(0,\s*0,\s*0,\s*0?\.85\)/);
        expect(styles()).not.toMatch(/max-width:\s*1000px/);
      });

      it('should turn the opening animation off for reduced motion', () => {
        expect(styles()).toMatch(
          /@media \(prefers-reduced-motion: ?reduce\)\s*\{[^}]*animation:\s*none/
        );
      });

      it('should read the z-index values and the sizes from CSS variables', () => {
        expect(styles()).toMatch(/var\(--dd-modal-z-index,\s*9901\)/);
        expect(styles()).toMatch(/var\(--dd-modal-overlay-z-index,\s*9900\)/);
        expect(styles()).toMatch(/\.dd-modal-md[^{]*\{[^}]*--bs-modal-width:\s*32\.5rem/);
        expect(styles()).toMatch(/\.dd-modal-lg[^{]*\{[^}]*--bs-modal-width:\s*47\.5rem/);
      });

      it('should colour the delete icon and the danger button from the tokens', () => {
        expect(styles()).toContain('var(--dcms-destructive-color');
        expect(styles()).toContain('var(--dcms-danger-fill');
        expect(styles()).toContain('var(--dcms-on-danger');
      });
    });
  });
});

@Component({
  selector: 'dd-test-confirm-host',
  imports: [DdataUiDialogModule],
  template: `<button type="button" class="opener">Delete</button>
    <dd-modal-dialog title="Parent" [showDialog]="showModal"></dd-modal-dialog>
    <dd-confirm-dialog
      title="Sure?"
      [(showDialog)]="show"
      [overlayClickCloseDialog]="overlayClose"
      (pressed)="pressed.push($event)"
      (confirm)="confirms = confirms + 1"
    ></dd-confirm-dialog>`
})
class TestConfirmHostComponent {
  show = false;
  showModal = false;
  overlayClose = true;
  pressed: Array<boolean> = [];
  confirms = 0;
}

describe('DdataUiConfirmDialogComponent rendered in a host', () => {
  let fixture: ComponentFixture<TestConfirmHostComponent>;
  let host: TestConfirmHostComponent;
  let element: HTMLElement;
  const render = (changes: Partial<TestConfirmHostComponent> = {}): void => {
    Object.assign(host, changes);
    fixture.debugElement.injector.get(ChangeDetectorRef).markForCheck();
    fixture.detectChanges();
  };
  const confirmElement = (): HTMLElement =>
    fixture.debugElement.query(By.directive(DdataUiConfirmDialogComponent)).nativeElement;
  const modalElement = (): HTMLElement =>
    fixture.debugElement.query(By.directive(DdataUiModalDialogComponent)).nativeElement;
  const confirmModal = (): HTMLElement | null => confirmElement().querySelector('.modal');
  const keydown = (key: string, shiftKey = false): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true });

    document.activeElement.dispatchEvent(event);
    fixture.detectChanges();

    return event;
  };
  const buttons = (): Array<HTMLElement> =>
    Array.from(confirmElement().querySelectorAll<HTMLElement>('.modal button'));

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TestConfirmHostComponent] });
    fixture = TestBed.createComponent(TestConfirmHostComponent);
    host = fixture.componentInstance;
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('should close on Escape like the cancel button', () => {
    render({ show: true });
    const event = keydown('Escape');

    expect(event.defaultPrevented).toBe(true);
    expect(confirmModal()).toBeNull();
    expect(host.pressed).toEqual([false]);
    expect(host.confirms).toBe(0);
    expect(host.show).toBe(false);
  });

  it('should ignore Escape while closed', () => {
    const event = keydown('Escape');

    expect(event.defaultPrevented).toBe(false);
    expect(host.pressed).toEqual([]);
  });

  it('should close only the topmost dialog on Escape', () => {
    render({ showModal: true });
    render({ show: true });

    keydown('Escape');

    expect(confirmModal()).toBeNull();
    expect(modalElement().querySelector('.modal')).not.toBeNull();

    keydown('Escape');

    expect(modalElement().querySelector('.modal')).toBeNull();
    expect(host.pressed).toEqual([false]);
  });

  it.each([
    ['confirm', 2, true],
    ['cancel', 1, false]
  ])(
    'should reopen with [(showDialog)] after %s',
    (_name: string, buttonIndex: number, result: boolean) => {
      render({ show: true });
      buttons()[buttonIndex].click();
      fixture.detectChanges();

      expect(host.show).toBe(false);
      expect(confirmModal()).toBeNull();

      render({ show: true });

      expect(confirmModal()).not.toBeNull();
      expect(host.pressed).toEqual([result]);
    }
  );

  it('should keep the focus where it is when it is opened again while open', () => {
    const dialog = fixture.debugElement.query(
      By.directive(DdataUiConfirmDialogComponent)
    ).componentInstance;

    render({ show: true });
    buttons()[2].focus();

    dialog.showDialog = true;

    expect(document.activeElement).toBe(buttons()[2]);
    expect(confirmElement().querySelectorAll('.modal').length).toBe(1);
  });

  it('should not emit showDialogChange when the parent closes the dialog', () => {
    const dialog = fixture.debugElement.query(
      By.directive(DdataUiConfirmDialogComponent)
    ).componentInstance;
    const changes = vi.fn();

    dialog.showDialogChange.subscribe(changes);
    render({ show: true });
    render({ show: false });

    expect(confirmModal()).toBeNull();
    expect(changes).not.toHaveBeenCalled();
    expect(host.pressed).toEqual([]);
  });

  it('should move the focus into the dialog on open and restore it on close', () => {
    const opener = element.querySelector<HTMLElement>('.opener');

    opener.focus();
    render({ show: true });

    // the safe cancel button, not the close button
    expect(document.activeElement).toBe(buttons()[1]);

    buttons()[1].click();
    fixture.detectChanges();

    expect(document.activeElement).toBe(opener);
  });

  it('should cancel with Enter on the focused cancel button and confirm after a Tab', () => {
    const opener = element.querySelector<HTMLElement>('.opener');

    opener.focus();
    render({ show: true });
    const cancel = document.activeElement as HTMLElement;

    expect(cancel.textContent.trim()).toBe('Mégse');

    // Enter on a focused button is a click
    cancel.click();
    fixture.detectChanges();

    expect(host.pressed).toEqual([false]);
    expect(host.confirms).toBe(0);
    expect(document.activeElement).toBe(opener);

    render({ show: true });
    const [, cancelAgain, primary] = buttons();

    expect(document.activeElement).toBe(cancelAgain);
    // Tab on the cancel button is left to the browser, which moves to the next button: the primary
    expect(keydown('Tab').defaultPrevented).toBe(false);
    expect(cancelAgain.nextElementSibling).toBe(primary);

    primary.focus();
    primary.click();
    fixture.detectChanges();

    expect(host.pressed).toEqual([false, true]);
    expect(host.confirms).toBe(1);
  });

  it('should lock the scrolling of the page while it is open', () => {
    document.body.style.overflow = 'auto';
    render({ show: true });

    expect(document.body.style.overflow).toBe('hidden');

    keydown('Escape');

    expect(document.body.style.overflow).toBe('auto');
    document.body.style.overflow = '';
  });

  it('should keep Tab and Shift+Tab inside the dialog', () => {
    render({ show: true });
    const [first, middle, last] = buttons();

    last.focus();
    expect(keydown('Tab').defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(first);

    expect(keydown('Tab', true).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(last);

    middle.focus();
    expect(keydown('Tab').defaultPrevented).toBe(false);
  });

  it('should close on a click on the backdrop area but not inside the dialog box', () => {
    render({ show: true });

    confirmElement().querySelector<HTMLElement>('.modal-content').click();
    fixture.detectChanges();

    expect(confirmModal()).not.toBeNull();

    confirmModal().click();
    fixture.detectChanges();

    expect(confirmModal()).toBeNull();
    expect(host.pressed).toEqual([false]);
    expect(host.show).toBe(false);
  });

  it('should stay open on a backdrop click when overlayClickCloseDialog is off', () => {
    render({ show: true, overlayClose: false });

    confirmModal().click();
    fixture.detectChanges();

    expect(confirmModal()).not.toBeNull();
    expect(host.pressed).toEqual([]);
  });

  it('should give the focus back when it is destroyed while open', () => {
    const outside = document.createElement('button');

    document.body.appendChild(outside);
    outside.focus();
    render({ show: true });
    fixture.destroy();

    expect(document.activeElement).toBe(outside);
    expect(document.body.style.overflow).toBe('');
    outside.remove();
  });
});

@Component({
  selector: 'dd-test-removable-confirm-host',
  imports: [DdataUiDialogModule],
  template: `<button type="button" class="opener">Delete</button>
    @if (present) {
      <dd-confirm-dialog title="Sure?" [(showDialog)]="show"></dd-confirm-dialog>
    }`
})
class TestRemovableConfirmHostComponent {
  present = true;
  show = false;
}

describe('DdataUiConfirmDialogComponent removed by its parent', () => {
  it('should leave no overlay and give the focus back when it is removed while open', () => {
    TestBed.configureTestingModule({ imports: [TestRemovableConfirmHostComponent] });
    const fixture = TestBed.createComponent(TestRemovableConfirmHostComponent);
    const element: HTMLElement = fixture.nativeElement;
    const opener = element.querySelector<HTMLElement>('.opener');
    const render = (changes: Partial<TestRemovableConfirmHostComponent>): void => {
      Object.assign(fixture.componentInstance, changes);
      fixture.debugElement.injector.get(ChangeDetectorRef).markForCheck();
      fixture.detectChanges();
    };

    fixture.detectChanges();
    opener.focus();
    render({ show: true });

    expect(element.querySelector('.modal-overlay.active')).not.toBeNull();
    expect(document.activeElement.textContent.trim()).toBe('Mégse');

    render({ present: false });

    expect(document.activeElement).toBe(opener);
    expect(element.querySelector('dd-confirm-dialog')).toBeNull();
    expect(element.querySelector('.modal-overlay')).toBeNull();
    expect(document.body.style.overflow).toBe('');
  });
});
