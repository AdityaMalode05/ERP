import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

/**
 * ModalPortal ensures modal content renders at document.body level so layout changes
 * (like sidebar collapse/expand) never shift or clip the modal. It also adds/removes
 * a body class to disable background scroll & pointer events beneath overlay.
 */
const ModalPortal = ({ children, lockScroll = true }) => {
  const elRef = React.useRef(null);
  if (!elRef.current) {
    elRef.current = document.createElement('div');
  }

  useEffect(() => {
    const el = elRef.current;
    el.setAttribute('data-portal', 'modal');
    document.body.appendChild(el);
    if (lockScroll) {
      const prevOverflow = document.body.style.overflow;
      document.body.classList.add('app-modal-open');
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.classList.remove('app-modal-open');
        document.body.style.overflow = prevOverflow;
        if (el.parentNode) el.parentNode.removeChild(el);
      };
    }
    return () => {
      if (el.parentNode) el.parentNode.removeChild(el);
    };
  }, [lockScroll]);

  return createPortal(children, elRef.current);
};

export default ModalPortal;
