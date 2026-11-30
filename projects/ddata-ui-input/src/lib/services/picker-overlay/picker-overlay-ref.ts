import { hasModifierKey } from '@angular/cdk/keycodes';
import { OverlayRef } from '@angular/cdk/overlay';
import { ComponentRef, ElementRef } from '@angular/core';
import { Observable, Subject, Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

/**
 * An open picker panel. It closes on Escape and on a pointer event outside of the panel and of the
 * field; a click on the field itself is left to the field (it opens or toggles the panel).
 */
export class PickerOverlayRef<T = unknown> {
  private readonly closedSubject = new Subject<void>();
  private readonly subscriptions = new Subscription();
  private isClosedState = false;

  /** Emits once, when the panel is closed. */
  readonly closed: Observable<void>;

  constructor(
    readonly overlayRef: OverlayRef,
    private readonly origin: ElementRef<HTMLElement>,
    private readonly returnFocusTo: HTMLElement | null = null,
    readonly componentRef: ComponentRef<T> | null = null
  ) {
    this.closed = this.closedSubject.asObservable();

    this.subscriptions.add(
      overlayRef
        .outsidePointerEvents()
        .pipe(filter((event) => !this.isInsideOrigin(event)))
        .subscribe(() => this.close())
    );
    this.subscriptions.add(
      overlayRef
        .keydownEvents()
        .pipe(filter((event) => event.key === 'Escape' && !hasModifierKey(event)))
        .subscribe((event) => {
          // only the panel closes, not a dialog or form around the field
          event.preventDefault();
          event.stopPropagation();
          this.close();
        })
    );
  }

  get isOpen(): boolean {
    return !this.isClosedState;
  }

  /** The id of the overlay pane (its `role` element). */
  get id(): string {
    return this.overlayRef.overlayElement.id;
  }

  get overlayElement(): HTMLElement {
    return this.overlayRef.overlayElement;
  }

  updatePosition(): void {
    if (this.isOpen) {
      this.overlayRef.updatePosition();
    }
  }

  /**
   * Removes the panel from the DOM. The focus goes back to the field when it was in the panel (or
   * nowhere); a click on another control keeps the focus there. `restoreFocus = false` never moves
   * the focus, e.g. when the panel closes because the field lost the focus (during a `blur` event
   * the focus is nowhere yet).
   */
  close(restoreFocus = true): void {
    if (this.isClosedState) {
      return;
    }

    this.isClosedState = true;
    const pane = this.overlayRef.overlayElement;
    const doc = pane.ownerDocument;
    const active = doc.activeElement;
    const shouldRestoreFocus =
      restoreFocus && (!active || active === doc.body || pane.contains(active));

    this.subscriptions.unsubscribe();
    this.overlayRef.dispose();

    if (shouldRestoreFocus) {
      this.focusTarget()?.focus();
    }

    this.closedSubject.next();
    this.closedSubject.complete();
  }

  private focusTarget(): HTMLElement | null {
    return (
      this.returnFocusTo ??
      this.origin.nativeElement.querySelector<HTMLElement>('input, button, [tabindex]') ??
      this.origin.nativeElement
    );
  }

  private isInsideOrigin(event: MouseEvent): boolean {
    // the real target inside a shadow root, like the outside click dispatcher of the CDK
    const target = event.composedPath()[0] as Node | undefined;

    return !!target && this.origin.nativeElement.contains(target);
  }
}
