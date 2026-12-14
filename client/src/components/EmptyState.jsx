import React from 'react';

export default function EmptyState({ title = 'Nothing here yet', description = '', action = null }) {
  return (
    <div className='rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-12 text-center'>
      <h3 className='text-base font-semibold text-zinc-900'>{title}</h3>
      {description ? <p className='mt-1 text-sm text-zinc-500'>{description}</p> : null}
      {action ? <div className='mt-4'>{action}</div> : null}
    </div>
  );
}
