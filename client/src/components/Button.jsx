import React from 'react';

const variants = {
  primary: 'bg-zinc-900 text-white hover:bg-zinc-800',
  secondary: 'border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-50',
  ghost: 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900',
};

export default function Button({ children, variant = 'primary', className = '', ...props }) {
  return (
    <button className={['inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50', variants[variant] || variants.primary, className].join(' ')} {...props}>
      {children}
    </button>
  );
}
