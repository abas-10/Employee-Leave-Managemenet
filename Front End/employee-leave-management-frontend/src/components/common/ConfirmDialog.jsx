import { TriangleAlert } from 'lucide-react';
import Modal from './Modal';
import Spinner from './Spinner';

export default function ConfirmDialog({
  open,
  title = 'Confirm action',
  message,
  confirmText = 'Delete',
  onConfirm,
  onClose,
  loading = false,
  tone = 'danger',
}) {
  return (
    <Modal open={open} onClose={loading ? () => {} : onClose} title={title} size="sm">
      <div className="confirm-content">
        <span className={`confirm-icon confirm-${tone}`}><TriangleAlert size={25} /></span>
        <p>{message}</p>
      </div>
      <div className="modal-actions">
        <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
          Cancel
        </button>
        <button type="button" className={`btn btn-${tone}`} onClick={onConfirm} disabled={loading}>
          {loading && <Spinner size="sm" />}
          {confirmText}
        </button>
      </div>
    </Modal>
  );
}
