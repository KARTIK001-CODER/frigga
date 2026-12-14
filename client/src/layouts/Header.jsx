import { CheckSquare, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Header({ onMenuClick }) {
  return (
    <header className='flex h-14 items-center justify-between border-b border-[#E4E4E7] bg-white px-4 md:px-6'>
      <div className='flex items-center gap-3'>
        <button
          type='button'
          onClick={onMenuClick}
          aria-label='Open navigation menu'
          className='rounded-md p-1.5 text-[#71717A] hover:bg-zinc-100 hover:text-[#18181B] md:hidden'
        >
          <Menu className='h-5 w-5' />
        </button>
        <Link
          to='/'
          className='flex items-center gap-2 text-sm font-semibold tracking-tight text-[#18181B] md:hidden'
        >
          <CheckSquare className='h-4 w-4' />
          <span>SprintDesk</span>
        </Link>
        <span className='hidden text-sm font-medium text-[#71717A] md:inline'>
          Workspace
        </span>
      </div>

      <div className='flex items-center gap-3'>
        <span className='rounded-md border border-[#E4E4E7] bg-[#FAFAF9] px-2.5 py-1 text-xs font-medium text-[#71717A]'>
          Phase 1 · Foundation
        </span>
      </div>
    </header>
  );
}
