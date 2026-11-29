import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnDestroy,
  Output,
  ViewChild,
  inject
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faExclamationTriangle,
  faInfoCircle,
  faTimes,
  faTrash
} from '@fortawesome/free-solid-svg-icons';
import {
  ConfirmDialogInitialFocus,
  DialogSize,
  DialogType
} from '../../models/dialog/dialog.interface';
import { DialogFocusHandler } from '../../helpers/dialog-focus-handler';
let nextConfirmDialogId = 0;

@Component({
  selector: 'dd-confirm-dialog',
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class DdataUiConfirmDialogComponent implements OnDestroy {
  @Input() title = '';
  @Input() content = '';
  @Input() type: DialogType = 'message';
  @Input() overlayClickCloseDialog = true;
  /** Text of the primary button, the last one on the right. Name the action, e.g. "Törlés". */
  @Input() successButtonText = 'OK';
  @Input() cancelButtonText = 'Mégse';
  @Input() closeButtonText = 'Bezárás';
  @Input() closeButtonClass = 'btn dd-btn-neutral close';

  /** Width of the dialog. */
  @Input() size: DialogSize = 'md';

  /**
   * Icon before the title. Without it the type decides: a trash icon for `delete`, a warning
   * triangle for `warning` and an info icon for `message`.
   */
  @Input() titleIcon: IconDefinition | null = null;

  /** Optional second line under the title. */
  @Input() subtitle = '';

  /** The element that takes the focus when the dialog opens; the safe cancel button by default. */
  @Input() initialFocus: ConfirmDialogInitialFocus = 'cancel';

  /**
   * Text of an optional third button on the left of the footer (e.g. "Mentés nélkül kilépés").
   * Clicking it closes the dialog and emits `alternative`.
   */
  @Input() alternativeButtonText = '';

  /**
   * Opens (true) or closes (false) the dialog. The dialog emits `showDialogChange` with false
   * whenever it closes itself (confirm, cancel, alternative, close button, Escape, overlay
   * click), so with `[(showDialog)]` the parent's value follows the dialog and setting it to true
   * opens it again.
   */
  @Input() set showDialog(value: boolean) {
    if (!!value) {
      this.open();
    } else {
      this.hide();
    }
  }

  get showDialog(): boolean {
    return this.visible;
  }

  @Output() readonly confirm: EventEmitter<void> = new EventEmitter();
  @Output() readonly pressed: EventEmitter<boolean> = new EventEmitter();
  @Output() readonly showDialogChange: EventEmitter<boolean> = new EventEmitter();
  @Output() readonly alternative: EventEmitter<void> = new EventEmitter();

  @ViewChild('dialogElement') dialogElement?: ElementRef<HTMLElement>;
  @ViewChild('cancelButton') cancelButton?: ElementRef<HTMLElement>;
  @ViewChild('confirmButton') confirmButton?: ElementRef<HTMLElement>;

  private visible = false;
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly focusHandler = new DialogFocusHandler(inject(DOCUMENT));

  confirmed = false;

  readonly titleId = `dd-confirm-dialog-title-${nextConfirmDialogId}`;
  readonly contentId = `dd-confirm-dialog-content-${nextConfirmDialogId++}`;

  icon = {
    close: faTimes,
    info: faInfoCircle,
    alert: faExclamationTriangle,
    delete: faTrash
  };

  /** `delete` and `warning` interrupt the user with a question, so they are alert dialogs. */
  get isAlert(): boolean {
    return this.type === 'delete' || this.type === 'warning';
  }

  get hasCancelButton(): boolean {
    return this.isAlert || this.type === 'message';
  }

  /** The icon shown before the title: the given `titleIcon` or the default of the type. */
  get headerIcon(): IconDefinition | null {
    if (this.titleIcon) {
      return this.titleIcon;
    }

    switch (this.type) {
      case 'delete':
        return this.icon.delete;
      case 'warning':
        return this.icon.alert;
      case 'message':
        return this.icon.info;
      default:
        return null;
    }
  }

  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(event: KeyboardEvent): void {
    if (this.focusHandler.handleKeydown(event, this.dialogElement?.nativeElement)) {
      this.cancel();
    }
  }

  cancel(): void {
    this.closeByUser();
    this.pressed.emit(false);
  }

  confirmModal(): void {
    // A closed dialog cannot be confirmed: this ignores the second click of a fast double click,
    // which arrives before change detection has removed the button.
    if (!this.showDialog) {
      return;
    }

    this.pressed.emit(true);
    this.closeByUser();
    this.confirm.emit();
  }

  /** The optional alternative button: closes the dialog and emits `alternative` once. */
  alternativeAction(): void {
    if (!this.showDialog) {
      return;
    }

    this.closeByUser();
    this.alternative.emit();
  }

  clickOnOverlay(): void {
    if (this.overlayClickCloseDialog) {
      this.cancel();
    }
  }

  /** A click on the full-screen `.modal` element outside of the dialog box acts as an overlay click. */
  clickOnBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.clickOnOverlay();
    }
  }

  ngOnDestroy(): void {
    this.focusHandler.close();
  }

  private open(): void {
    if (this.visible) {
      return;
    }

    this.focusHandler.open();
    this.visible = true;
    this.changeDetector.detectChanges();
    this.focusHandler.focusFirst(this.dialogElement?.nativeElement, this.initialFocusElement());
  }

  // `first` (and a missing button, e.g. no cancel button for a custom type) falls back to the
  // first focusable element of the dialog.
  private initialFocusElement(): HTMLElement | undefined {
    switch (this.initialFocus) {
      case 'cancel':
        return this.cancelButton?.nativeElement;
      case 'confirm':
        return this.confirmButton?.nativeElement;
      default:
        return undefined;
    }
  }

  private hide(): boolean {
    if (!this.visible) {
      return false;
    }

    this.visible = false;
    this.changeDetector.markForCheck();
    this.focusHandler.close();

    return true;
  }

  private closeByUser(): void {
    if (this.hide()) {
      this.showDialogChange.emit(false);
    }
  }
}
