import React, { useState } from 'react';
import { Modal } from './Modal';

interface ConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  requireKeyword?: string;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy',
  danger = true,
  requireKeyword,
}) => {
  const [typed, setTyped] = useState('');
  const canConfirm = !requireKeyword || typed.trim() === requireKeyword;

  const handleClose = () => {
    setTyped('');
    onClose();
  };

  const handleConfirm = () => {
    if (!canConfirm) return;
    setTyped('');
    onConfirm();
  };

  return (
    <Modal open={open} onClose={handleClose} title={title} maxWidthClass="max-w-md">
      <p className="text-[15px] leading-relaxed text-ink-body">{description}</p>
      {requireKeyword && (
        <div className="mt-4">
          <label className="mb-1.5 block text-[14px] font-semibold text-ink">
            Nhập <span className="text-feedback-badText">{requireKeyword}</span> để xác nhận:
          </label>
          <input
            type="text"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={requireKeyword}
            className="career-input"
            autoFocus
          />
        </div>
      )}
      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={handleClose}
          className="btn-outline-ink px-4 py-2 text-[15px]"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          disabled={!canConfirm}
          onClick={handleConfirm}
          className={`rounded-[11px] px-5 py-2 text-[15px] font-semibold text-white transition ${
            danger
              ? 'bg-feedback-badText hover:brightness-95 disabled:opacity-45'
              : 'btn-primary disabled:opacity-45'
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
};
