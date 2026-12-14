import React from 'react';
import EmptyState from '../components/EmptyState.jsx';

export default function Dashboard() {
  return (
    <div>
      <h1 className='text-2xl font-semibold tracking-tight text-zinc-900'>Dashboard</h1>
      <p className='mt-2 text-sm text-zinc-500'>Project and task overview will live here.</p>
      <div className='mt-6'><EmptyState title='No projects yet' description='Create your first project to get started.' /></div>
    </div>
  );
}
