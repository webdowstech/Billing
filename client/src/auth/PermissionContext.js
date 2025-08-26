// 📁 src/auth/PermissionContext.js
import { createContext } from 'react';

const PermissionContext = createContext({
    permissions: [], // default empty
});

export default PermissionContext; // ✅ default export