import React from 'react';
import Button from './Button.jsx';

export default function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className='rounded-lg border border-red-200 bg-red-50 px-6 py-10 text-center'>
      <p className='text-sm font-medium text-red-700'>{message}</p>
      {onRetry ? <div className='mt-4'><Button onClick={onRetry}>Retry</Button></div> : null}
    </div>
  );
}
