import React, { useId, useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = 'max-w-lg',
  showClose = true
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useLayoutEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    const trigger = document.activeElement;
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    dialog.querySelector('[data-dialog-focus]')?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      if (typeof dialog.close === 'function') dialog.close();
      document.body.style.overflow = previousOverflow;
      if (trigger?.isConnected) trigger.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : 'Workspace search'}
      aria-describedby={description ? descriptionId : undefined}
      className={`workspace-dialog fixed inset-0 m-auto w-[calc(100%-2rem)] ${maxWidth}`}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => {
        if (event.target === event.currentTarget && event.target === dialogRef.current) {
          const bounds = dialogRef.current.getBoundingClientRect();
          if (event.clientX < bounds.left || event.clientX > bounds.right ||
              event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
        }
      }}
    >
      {(title || showClose) && (
        <div className="workspace-dialog-heading">
          <div>
            {title && <h2 id={titleId}>{title}</h2>}
            {description && <p id={descriptionId}>{description}</p>}
          </div>
          {showClose && <button type="button" aria-label="Close dialog" onClick={onClose} className="workspace-icon-button"><X size={19} /></button>}
        </div>
      )}
      <div className="workspace-dialog-content px-6 py-5">{children}</div>
    </dialog>
  );
}
