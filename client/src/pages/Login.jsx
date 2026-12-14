import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { CheckSquare } from 'lucide-react';
import FormInput from '../components/FormInput.jsx';
import Button from '../components/Button.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../services/api.js';

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to='/' replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      toast.success('Signed in successfully.');
      navigate(from, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className='flex min-h-screen flex-col items-center justify-center bg-[#FAFAF9] px-4 py-12 text-[#18181B]'>
      <div className='w-full max-w-md'>
        <div className='mb-6 flex items-center justify-center gap-2 text-base font-semibold tracking-tight'>
          <CheckSquare className='h-5 w-5' />
          <span>SprintDesk</span>
        </div>

        <div className='rounded-lg border border-[#E4E4E7] bg-white p-6 shadow-xs'>
          <h1 className='text-xl font-semibold tracking-tight text-[#18181B]'>
            Sign in to your account
          </h1>
          <p className='mt-1 text-sm text-[#71717A]'>
            Enter your credentials to access your projects and tasks.
          </p>

          {error ? (
            <div className='mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700'>
              {error}
            </div>
          ) : null}

          <form className='mt-5 space-y-4' onSubmit={handleSubmit}>
            <FormInput
              id='email'
              label='Email'
              type='email'
              autoComplete='email'
              placeholder='you@example.com'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <FormInput
              id='password'
              label='Password'
              type='password'
              autoComplete='current-password'
              placeholder='••••••••'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Button type='submit' className='w-full' disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          <p className='mt-5 text-center text-sm text-[#71717A]'>
            Don&apos;t have an account?{' '}
            <Link to='/register' className='font-medium text-[#18181B] hover:underline'>
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
