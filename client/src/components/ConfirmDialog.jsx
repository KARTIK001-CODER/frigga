import Modal from './Modal.jsx';
import Button from './Button.jsx';

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Delete',
  loading = false,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth='max-w-md'>
      <p className='text-sm text-[#71717A]'>{message}</p>
      <div className='mt-5 flex items-center justify-end gap-2'>
        <Button type='button' variant='secondary' onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          type='button'
          onClick={onConfirm}
          disabled={loading}
          className='bg-red-600 text-white hover:bg-red-700'
        >
          {loading ? 'Deleting...' : confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
