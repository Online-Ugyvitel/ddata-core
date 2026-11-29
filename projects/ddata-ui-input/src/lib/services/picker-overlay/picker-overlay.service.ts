import { ConnectedPosition, Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal, Portal, TemplatePortal } from '@angular/cdk/portal';
import { ComponentRef, inject, Injectable, TemplateRef } from '@angular/core';
import { PickerOverlayConfigInterface } from './picker-overlay-config.interface';
import { PickerOverlayRef } from './picker-overlay-ref';
// 4px = --dcms-space-0-25; below-start, below-end, then above-start when there is no room below
const offset = 4;
const positions: Array<ConnectedPosition> = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: offset },
  { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: offset },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -offset }
];

/**
 * Opens the picker panels of the fields (calendar, time, ...) in a CDK overlay below the field.
 * The overlay lives under `body` (or in the top layer, where the browser supports popovers), so a
 * dialog or a scroll container never clips it; it follows the field on scroll and resize. The
 * package sets no global z-index: an application that needs the panel above a Bootstrap modal sets
 * it on `.cdk-overlay-container`.
 */
@Injectable({ providedIn: 'root' })
export class PickerOverlayService {
  private readonly overlay = inject(Overlay);

  open<T = unknown>(config: PickerOverlayConfigInterface): PickerOverlayRef<T> {
    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(config.origin)
      .withPositions(positions)
      .withPush(false);
    const overlayRef = this.overlay.create({
      positionStrategy,
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
      hasBackdrop: false,
      panelClass: ['dd-picker-panel', ...(config.panelClass ? [config.panelClass] : [])],
      width: config.width,
      minWidth: config.minWidth
    });

    this.decoratePane(overlayRef, config);
    const result = overlayRef.attach(this.createPortal(config));

    return new PickerOverlayRef<T>(
      overlayRef,
      config.origin,
      config.returnFocusTo ?? null,
      result instanceof ComponentRef ? (result as ComponentRef<T>) : null
    );
  }

  private createPortal(config: PickerOverlayConfigInterface): Portal<unknown> {
    if (config.template instanceof TemplateRef) {
      if (!config.viewContainerRef) {
        throw new Error('PickerOverlayService: a template panel needs a viewContainerRef.');
      }

      return new TemplatePortal(config.template, config.viewContainerRef);
    }

    return new ComponentPortal(config.template, config.viewContainerRef ?? null);
  }

  private decoratePane(overlayRef: OverlayRef, config: PickerOverlayConfigInterface): void {
    const pane = overlayRef.overlayElement;
    // the overlay is outside of the field's local [data-bs-theme] boundary, so it is copied
    const theme = config.origin.nativeElement.closest('[data-bs-theme]');

    if (config.role !== 'none') {
      pane.setAttribute('role', config.role);
      pane.setAttribute('aria-label', config.ariaLabel);
    }

    if (config.role === 'dialog') {
      pane.setAttribute('aria-modal', 'false');
    }

    if (config.id) {
      pane.id = config.id;
    }

    if (theme) {
      pane.setAttribute('data-bs-theme', theme.getAttribute('data-bs-theme'));
    }
  }
}
