export interface DialogUIFieldsInterface {
  ok_button_text: string;
  cancel_button_text: string;
  close_button_text: string;
}

export type DialogType = 'message' | 'delete' | 'warning' | string;

/** Width of a dialog: `sm` 300px, `md` 32.5rem (520px), `lg` 47.5rem (760px), `xl` 1140px. */
export type DialogSize = 'sm' | 'md' | 'lg' | 'xl';

/**
 * The element of `dd-confirm-dialog` that takes the focus when it opens: the cancel button (the
 * safe choice), the primary button, or the first focusable element (the header close button).
 */
export type ConfirmDialogInitialFocus = 'cancel' | 'confirm' | 'first';

/**
 * The element of `dd-modal-dialog` that takes the focus when it opens: the first focusable element
 * of the content (e.g. the first input of a form or the search field of a picker), or the first
 * focusable element of the `[ddModalFooter]` slot.
 */
export type ModalDialogInitialFocus = 'first' | 'footer';
