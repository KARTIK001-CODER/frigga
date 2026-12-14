import { Link } from 'react-router-dom';
import ErrorState from '../components/ErrorState.jsx';
import Button from '../components/Button.jsx';

export default function NotFound() {
  return (
    <div className='mx-auto max-w-lg py-8'>
      <ErrorState message='404 — The page you are looking for does not exist.' />
      <div className='mt-4 text-center'>
        <Link to='/'>
          <Button variant='secondary'>Back to Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
