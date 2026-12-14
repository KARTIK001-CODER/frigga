import { useState } from 'react';
import Sidebar from './Sidebar.jsx';
import Header from './Header.jsx';
import MainContent from './MainContent.jsx';

export default function AppLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className='flex min-h-screen bg-[#FAFAF9] text-[#18181B]'>
      <Sidebar isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
      <div className='flex flex-1 flex-col'>
        <Header onMenuClick={() => setMobileNavOpen(true)} />
        <MainContent />
      </div>
    </div>
  );
}
