import { useId, useLayoutEffect, useRef } from 'react';
import Icon from './Icon.jsx';

export default function ConfirmDialog({
  title,
  children,
  confirmLabel = 'Confirm',
  busy,
  onConfirm,
  onClose,
}) {
  const dialog = useRef(null);
  const cancelButton = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  useLayoutEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = 'hidden';
    cancelButton.current?.focus({ preventScroll: true });
    return () => {
      element.close();
      document.body.style.overflow = overflow;
      if (previous?.isConnected) previous.focus?.({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className="confirm-dialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div className="dialog-body">
        <span className="dialog-icon">
          <Icon name="trash" size={23} />
        </span>
        <h2 id={titleId}>{title}</h2>
        <div id={descriptionId}>{children}</div>
      </div>
      <div className="dialog-actions">
        <button
          type="button"
          className="btn btn-outline"
          ref={cancelButton}
          disabled={busy}
          onClick={onClose}
        >
          Cancel
        </button>
        <button type="button" className="btn btn-danger" disabled={busy} onClick={onConfirm}>
          {busy ? 'Deleting…' : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
