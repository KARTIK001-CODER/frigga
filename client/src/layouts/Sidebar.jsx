import { NavLink } from 'react-router-dom';
import {
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  LogIn,
  Settings,
  UserPlus,
  X,
} from 'lucide-react';
import { cn } from '../utils/cn.js';

const navLinkClass = ({ isActive }) =>
  cn(
    'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-[#18181B] text-white'
      : 'text-[#71717A] hover:bg-zinc-100 hover:text-[#18181B]'
  );

function SidebarContent({ onNavigate }) {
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
          <span>Tasks</span>
        </NavLink>
      </nav>

      <div className='space-y-1 border-t border-[#E4E4E7] p-3'>
        <NavLink to='/login' className={navLinkClass} onClick={onNavigate}>
          <LogIn className='h-4 w-4' />
          <span>Login</span>
        </NavLink>
        <NavLink to='/register' className={navLinkClass} onClick={onNavigate}>
          <UserPlus className='h-4 w-4' />
          <span>Register</span>
        </NavLink>
        <NavLink to='/settings' className={navLinkClass} onClick={onNavigate}>
          <Settings className='h-4 w-4' />
          <span>Settings</span>
        </NavLink>
      </div>
    </div>
  );
}

export default function Sidebar({ isOpen = false, onClose }) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className='hidden w-60 shrink-0 border-r border-[#E4E4E7] bg-white md:block'>
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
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
