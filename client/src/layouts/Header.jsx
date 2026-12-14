import { CheckSquare, ChevronRight, Menu } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { getInitials } from '../utils/format.js';

function getPageMeta(pathname) {
  if (pathname === '/') return { title: 'Dashboard', breadcrumbs: ['Dashboard'] };
  if (pathname === '/projects') return { title: 'Projects', breadcrumbs: ['Projects'] };
  if (pathname.startsWith('/projects/')) {
    return { title: 'Project Details', breadcrumbs: ['Projects', 'Details'] };
  }
  if (pathname === '/tasks') return { title: 'My Tasks', breadcrumbs: ['My Tasks'] };
  if (pathname === '/settings') return { title: 'Settings', breadcrumbs: ['Settings'] };
  return { title: 'SprintDesk', breadcrumbs: ['Page'] };
}

export default function Header({ onMenuClick }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const { title, breadcrumbs } = getPageMeta(pathname);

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

        <div className='hidden items-center gap-1.5 text-sm md:flex'>
          {breadcrumbs.map((crumb, index) => (
            <span key={crumb} className='flex items-center gap-1.5'>
              {index > 0 ? <ChevronRight className='h-3.5 w-3.5 text-[#71717A]' /> : null}
              <span
                className={
                  index === breadcrumbs.length - 1
                    ? 'font-medium text-[#18181B]'
                    : 'text-[#71717A]'
                }
              >
                {crumb}
              </span>
            </span>
          ))}
        </div>
      </div>

      <div className='flex items-center gap-3'>
        <span className='sr-only'>{title}</span>
        {user ? (
          <Link
            to='/settings'
            className='flex items-center gap-2 rounded-md border border-[#E4E4E7] bg-[#FAFAF9] px-2.5 py-1 text-xs font-medium text-[#18181B] hover:bg-zinc-100'
          >
            <span className='flex h-5 w-5 items-center justify-center rounded-full bg-[#18181B] text-[10px] font-semibold text-white'>
              {getInitials(user.name)}
            </span>
            <span className='hidden sm:inline'>{user.name}</span>
          </Link>
        ) : null}
      </div>
    </header>
  );
}
