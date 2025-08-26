// 📁 src/auth/usePermission.js
import { useContext, useCallback } from 'react';
import PermissionContext from './PermissionContext';


/**
 * Custom hook to check user permissions.
 * Returns a function: hasPermission(requiredPermission)
 */
export default function usePermission() {
    const { permissions = [] } = useContext(PermissionContext);

    const checkPermission = useCallback(
        (required, mode = 'OR') => {
            if (!required) return true;

            if (Array.isArray(required)) {
                if (mode === 'AND') {
                    return required.every((perm) => permissions.includes(perm));
                }
                // default 'OR' mode
                return required.some((perm) => permissions.includes(perm));
            }

            return permissions.includes(required);
        },
        [permissions]
    );

    return checkPermission; // ✅ returns a function
}
