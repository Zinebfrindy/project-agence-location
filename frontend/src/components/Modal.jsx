import { useEffect } from 'react';
import { RiCloseLine } from 'react-icons/ri';

const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  const sizeClass = size === 'lg' ? 'max-w-3xl' : size === 'sm' ? 'max-w-sm' : 'max-w-xl';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 modal-overlay"
        onClick={onClose}
      />
      <div className={`relative modal-container w-full ${sizeClass} max-h-[90vh] flex flex-col z-10`}>
        {/* Header */}
        <div className="modal-header flex items-center justify-between px-6 py-4">
          <h2 className="modal-title text-lg">{title}</h2>
          <button
            onClick={onClose}
            className="icon-btn icon-btn-red"
            style={{ width: 32, height: 32 }}
          >
            <RiCloseLine style={{ fontSize: '18px' }} />
          </button>
        </div>
        {/* Body */}
        <div className="overflow-y-auto p-6" style={{ color: '#e2e8f0' }}>{children}</div>
      </div>
    </div>
  );
};

export default Modal;
