import React from 'react';
import FormInput from '../components/FormInput.jsx';
import Button from '../components/Button.jsx';

export default function Register() {
  return (
    <div className='mx-auto max-w-md'>
      <h1 className='text-2xl font-semibold tracking-tight text-zinc-900'>Register</h1>
      <p className='mt-2 text-sm text-zinc-500'>Registration comes in a later phase. This form is a placeholder.</p>
      <form className='mt-6 space-y-4 rounded-lg border border-zinc-200 bg-white p-6' onSubmit={(e) => e.preventDefault()}>
        <FormInput id='name' label='Name' type='text' placeholder='Your name' />
        <FormInput id='email' label='Email' type='email' placeholder='you@example.com' />
        <FormInput id='password' label='Password' type='password' placeholder='••••••••' />
        <Button type='submit' className='w-full'>Create account</Button>
      </form>
    </div>
  );
}
