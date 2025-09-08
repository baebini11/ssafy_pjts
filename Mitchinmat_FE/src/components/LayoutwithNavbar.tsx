import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '@/components/NavComponent';

function LayoutWithNavbar() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div style={{ flex: 1, overflow: 'auto' }}>
        <Outlet />
      </div>
      <Navbar />
    </div>
  );
}

export default LayoutWithNavbar;