import { useEffect, useRef } from 'react';

const Dialog = ({ title, onClose, children }) => {
  const ref = useRef(null);

  useEffect(() => {
    const box = ref.current;
    if (box.showModal) box.showModal();
    else box.setAttribute('open', '');
    return () => box.close?.();
  }, []);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="dialog-body">
        <div className="dialog-head">
          <h2>{title}</h2>
          <button type="button" className="link-btn" onClick={onClose}>Close</button>
        </div>
        {children}
      </div>
    </dialog>
  );
};

export default Dialog;
