import { useCallback, useEffect, useMemo, useState } from 'react';
import { DEFAULT_ROLE, getRoleConfig, ROLE_CONFIG } from '../components/layout/SidebarConfig';

export const useRole = () => {
  const [role, setRole] = useState(() => {
    const storedRole = localStorage.getItem('edupro-role');
    return ROLE_CONFIG[storedRole] ? storedRole : DEFAULT_ROLE;
  });

  useEffect(() => {
    localStorage.setItem('edupro-role', role);
  }, [role]);

  const changeRole = useCallback((newRole) => {
    if (ROLE_CONFIG[newRole]) setRole(newRole);
  }, []);

  const roleConfig = useMemo(() => getRoleConfig(role), [role]);

  return { role, roleConfig, changeRole };
};
