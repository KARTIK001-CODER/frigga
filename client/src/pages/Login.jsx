import React from 'react';
import FormInput from '../components/FormInput.jsx';
import Button from '../components/Button.jsx';

export default function Login() {
  return (
    <div className='mx-auto max-w-md'>
      <h1 className='text-2xl font-semibold tracking-tight text-zinc-900'>Login</h1>
      <p className='mt-2 text-sm text-zinc-500'>Authentication comes in a later phase. This form is a placeholder.</p>
      <form className='mt-6 space-y-4 rounded-lg border border-zinc-200 bg-white p-6' onSubmit={(e) => e.preventDefault()}>
        <FormInput id='email' label='Email' type='email' placeholder='you@example.com' />
        <FormInput id='password' label='Password' type='password' placeholder='••••••••' />
        <Button type='submit' className='w-full'>Login</Button>
      </form>
    </div>
  );
}
