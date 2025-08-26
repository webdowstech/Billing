import { useState, useEffect } from 'react';
import PermissionContext from './PermissionContext';
import useAuth from './useAuth';

const PermissionProvider = ({ children }) => {
  const { auth } = useAuth();
  const [permissions, setPermissions] = useState([]);

  useEffect(() => {
    if (auth?.user?.role?.permissions) {
      setPermissions(auth.user.role.permissions.map((p) => p.toLowerCase()));
    } else {
      setPermissions([]);
    }
  }, [auth]);

  return (
    <PermissionContext.Provider value={{ permissions, setPermissions }}>
      {children}
    </PermissionContext.Provider>
  );
};

export default PermissionProvider;
