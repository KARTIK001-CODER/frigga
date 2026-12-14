import React from 'react';
import EmptyState from '../components/EmptyState.jsx';

export default function Projects() {
  return (
    <div>
      <h1 className='text-2xl font-semibold tracking-tight text-zinc-900'>Projects</h1>
      <p className='mt-2 text-sm text-zinc-500'>Your projects will be listed here.</p>
      <div className='mt-6'><EmptyState title='No projects yet' description='Projects CRUD comes in a later phase.' /></div>
    </div>
  );
}
