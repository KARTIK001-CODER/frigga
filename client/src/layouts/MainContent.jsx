import { Outlet } from 'react-router-dom';

export default function MainContent() {
  return (
    <main className='flex-1 bg-[#FAFAF9] p-4 md:p-8'>
      <div className='mx-auto w-full max-w-6xl'><Outlet /></div>
    </main>
  );
}
