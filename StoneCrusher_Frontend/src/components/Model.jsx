import React, { useEffect, useRef, cloneElement } from "react";

const Modal = ({ isOpen, onClose, children }) => {
  const backdropRef = useRef(null);
  const previouslyFocused = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    previouslyFocused.current = document.activeElement;

    const handleKey = e => {
      if (e.key === "Escape") {
        onClose?.();
      }
      if (e.key === "Tab") {
        // very light focus trap
        const focusable = backdropRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKey);
    // focus first element after mount
    setTimeout(() => {
      const firstFocusable = backdropRef.current.querySelector(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      firstFocusable?.focus();
    }, 0);
    return () => {
      document.removeEventListener("keydown", handleKey);
      previouslyFocused.current?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleBackdrop = e => {
    if (e.target === backdropRef.current) {
      onClose?.();
    }
  };

  return (
    <div
      ref={backdropRef}
      onMouseDown={handleBackdrop}
      className="fixed inset-0 bg-black/60 flex items-center justify-center p-4"
      style={{ zIndex: 10000 }}
      aria-modal="true"
      role="dialog"
    >
      {cloneElement(children, { onClose })}
    </div>
  );
};

export default Modal;
