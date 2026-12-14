import { NavLink, useNavigate } from 'react-router-dom';
import {
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Settings,
  X,
} from 'lucide-react';
import { cn } from '../utils/cn.js';
import { getInitials } from '../utils/format.js';
import { useAuth } from '../hooks/useAuth.js';

const navLinkClass = ({ isActive }) =>
  cn(
    'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-[#18181B] text-white'
      : 'text-[#71717A] hover:bg-zinc-100 hover:text-[#18181B]'
  );

function SidebarContent({ onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    if (onNavigate) onNavigate();
    navigate('/login');
  };

  return (
    <div className='flex h-full flex-col'>
      <div className='flex h-14 items-center justify-between border-b border-[#E4E4E7] px-4'>
        <div className='flex items-center gap-2 text-sm font-semibold tracking-tight text-[#18181B]'>
          <CheckSquare className='h-4 w-4' />
          <span>SprintDesk</span>
        </div>
        {onNavigate ? (
          <button
            type='button'
            onClick={onNavigate}
            aria-label='Close navigation menu'
            className='rounded-md p-1 text-[#71717A] hover:bg-zinc-100 hover:text-[#18181B] md:hidden'
          >
            <X className='h-4 w-4' />
          </button>
        ) : null}
      </div>

      <nav className='flex-1 space-y-1 p-3' aria-label='Main navigation'>
        <NavLink to='/' end className={navLinkClass} onClick={onNavigate}>
          <LayoutDashboard className='h-4 w-4' />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to='/projects' className={navLinkClass} onClick={onNavigate}>
          <FolderKanban className='h-4 w-4' />
          <span>Projects</span>
        </NavLink>
        <NavLink to='/tasks' className={navLinkClass} onClick={onNavigate}>
          <ListTodo className='h-4 w-4' />
          <span>My Tasks</span>
        </NavLink>
        <NavLink to='/settings' className={navLinkClass} onClick={onNavigate}>
          <Settings className='h-4 w-4' />
          <span>Settings</span>
        </NavLink>
      </nav>

      <div className='border-t border-[#E4E4E7] p-3'>
        {user ? (
          <div className='mb-2 flex items-center gap-2.5 rounded-md px-2 py-1.5'>
            <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-xs font-semibold text-[#18181B]'>
              {getInitials(user.name)}
            </div>
            <div className='min-w-0 flex-1'>
              <p className='truncate text-sm font-medium text-[#18181B]'>{user.name}</p>
              <p className='truncate text-xs text-[#71717A]'>{user.email}</p>
            </div>
          </div>
        ) : null}
        <button
          type='button'
          onClick={handleLogout}
          className='flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-[#71717A] transition-colors hover:bg-zinc-100 hover:text-[#18181B]'
        >
          <LogOut className='h-4 w-4' />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}

export default function Sidebar({ isOpen = false, onClose }) {
  return (
    <>
      <aside className='hidden w-60 shrink-0 border-r border-[#E4E4E7] bg-white md:block'>
        <SidebarContent />
      </aside>

      {isOpen ? (
        <div className='fixed inset-0 z-40 flex md:hidden' role='dialog' aria-modal='true'>
          <div
            className='fixed inset-0 bg-zinc-900/20'
            onClick={onClose}
            aria-hidden='true'
          />
          <aside className='relative z-50 w-64 border-r border-[#E4E4E7] bg-white'>
            <SidebarContent onNavigate={onClose} />
          </aside>
        </div>
      ) : null}
    </>
  );
}
