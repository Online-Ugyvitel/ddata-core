import { ComponentType } from '@angular/cdk/portal';
import { ElementRef, TemplateRef, ViewContainerRef } from '@angular/core';

export interface PickerOverlayConfigInterface {
  /** The element the panel is attached to, normally the `.dd-control` box of the field. */
  origin: ElementRef<HTMLElement>;
  /** The content of the panel: a template (needs `viewContainerRef`) or a component. */
  template: TemplateRef<unknown> | ComponentType<unknown>;
  /** The accessible name of the panel, e.g. "Dátum választása: Megjelenés". */
  ariaLabel: string;
  role: 'dialog' | 'listbox';
  /** Extra class of the overlay pane besides `dd-picker-panel`. */
  panelClass?: string;
  /** Where a template is rendered; its change detection follows this container. */
  viewContainerRef?: ViewContainerRef;
  /** The id of the overlay pane, for the `aria-controls` of the field. */
  id?: string;
  /** The width of the overlay pane (a number is px), e.g. the width of the field. */
  width?: number | string;
  /** The minimum width of the overlay pane (a number is px), e.g. `'14rem'`. */
  minWidth?: number | string;
  /** Gets the focus back after closing; the first input or button of the origin by default. */
  returnFocusTo?: HTMLElement | null;
}

export type PickerOverlayConfig = PickerOverlayConfigInterface;
