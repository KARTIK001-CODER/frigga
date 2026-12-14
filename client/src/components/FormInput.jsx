import React from 'react';

export default function FormInput({ id, label, error, ...props }) {
  return (
    <div className='space-y-1'>
      {label ? <label htmlFor={id} className='block text-sm font-medium text-zinc-900'>{label}</label> : null}
      <input id={id} className='w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900' {...props} />
      {error ? <p className='text-xs text-red-600'>{error}</p> : null}
    </div>
  );
}
