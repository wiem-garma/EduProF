import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { useRole } from '../../hooks/useRole';

export const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { role, roleConfig, changeRole } = useRole();
  const location = useLocation();
  const navigate = useNavigate();
  const allowedPaths = useMemo(() => roleConfig.nav.map((item) => item.path), [roleConfig.nav]);

  useEffect(() => {
    if (!allowedPaths.includes(location.pathname)) {
      navigate(roleConfig.nav[0]?.path || '/dashboard', { replace: true });
    }
  }, [allowedPaths, location.pathname, navigate, roleConfig.nav]);

  return (
    <div className="min-h-screen bg-background text-ink">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        role={role}
        roleConfig={roleConfig}
        onRoleChange={changeRole}
      />
      <div className="min-h-screen lg:pl-64">
        <Navbar onMenuToggle={() => setSidebarOpen(true)} roleConfig={roleConfig} />
        <main className="mx-auto w-full max-w-[1420px] px-4 py-6 md:px-7 md:py-7">
          {children}
        </main>
      </div>
    </div>
  );
};
