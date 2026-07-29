import React from 'react';
import { FiX } from 'react-icons/fi';
import { Button } from './Button';

export const Modal = ({ isOpen, onClose, title, children, onConfirm, confirmLabel = 'Enregistrer' }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#101026]/35 p-4 backdrop-blur-sm">
      <div className="edu-card max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h3 className="text-lg font-extrabold text-ink">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-surface-soft hover:text-ink"
            aria-label="Fermer"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>
        {children}
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
};
