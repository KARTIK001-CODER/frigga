import React from 'react';
import EmptyState from '../components/EmptyState.jsx';

export default function Tasks() {
  return (
    <div>
      <h1 className='text-2xl font-semibold tracking-tight text-zinc-900'>Tasks</h1>
      <p className='mt-2 text-sm text-zinc-500'>Your tasks will be listed here.</p>
      <div className='mt-6'><EmptyState title='No tasks yet' description='Task CRUD comes in a later phase.' /></div>
    </div>
  );
}
