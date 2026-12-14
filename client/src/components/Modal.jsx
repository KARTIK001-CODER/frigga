import { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '../utils/cn.js';

export default function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center p-4'
      role='dialog'
      aria-modal='true'
      aria-labelledby='modal-title'
    >
      <div
        className='fixed inset-0 bg-zinc-900/30'
        onClick={onClose}
        aria-hidden='true'
      />
      <div
        className={cn(
          'relative z-10 flex max-h-[90vh] w-full flex-col rounded-lg border border-[#E4E4E7] bg-white shadow-lg',
          maxWidth
        )}
      >
        <div className='flex items-center justify-between border-b border-[#E4E4E7] px-5 py-4'>
          <h2 id='modal-title' className='text-base font-semibold text-[#18181B]'>
            {title}
          </h2>
          <button
            type='button'
            onClick={onClose}
            aria-label='Close modal'
            className='rounded-md p-1 text-[#71717A] hover:bg-zinc-100 hover:text-[#18181B]'
          >
            <X className='h-4 w-4' />
          </button>
        </div>
        <div className='overflow-y-auto p-5'>{children}</div>
      </div>
    </div>
  );
}
