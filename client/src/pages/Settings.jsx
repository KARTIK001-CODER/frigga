import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import Button from '../components/Button.jsx';
import Badge from '../components/Badge.jsx';
import { formatDate, getInitials } from '../utils/format.js';

export default function Settings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className='mx-auto max-w-2xl space-y-6'>
      <div>
        <h1 className='text-2xl font-semibold tracking-tight text-[#18181B]'>Settings</h1>
        <p className='mt-1 text-sm text-[#71717A]'>
          View your SprintDesk account details and manage your session.
        </p>
      </div>

      <section className='rounded-lg border border-[#E4E4E7] bg-white p-6'>
        <div className='flex items-center gap-4 border-b border-[#E4E4E7] pb-5'>
          <div className='flex h-12 w-12 items-center justify-center rounded-full bg-[#18181B] text-sm font-semibold text-white'>
            {getInitials(user?.name)}
          </div>
          <div>
            <h2 className='text-base font-semibold text-[#18181B]'>{user?.name || 'User'}</h2>
            <p className='text-sm text-[#71717A]'>{user?.email || '—'}</p>
          </div>
        </div>

        <dl className='mt-5 grid gap-4 text-sm sm:grid-cols-2'>
          <div>
            <dt className='text-xs text-[#71717A]'>Role</dt>
            <dd className='mt-1'>
              <Badge>{user?.role || 'member'}</Badge>
            </dd>
          </div>
          <div>
            <dt className='text-xs text-[#71717A]'>Member Since</dt>
            <dd className='mt-1 font-medium text-[#18181B]'>{formatDate(user?.createdAt)}</dd>
          </div>
        </dl>

        <div className='mt-6 border-t border-[#E4E4E7] pt-5'>
          <Button variant='secondary' onClick={handleLogout} className='gap-2'>
            <LogOut className='h-4 w-4' />
            <span>Sign out</span>
          </Button>
        </div>
      </section>
    </div>
  );
}
