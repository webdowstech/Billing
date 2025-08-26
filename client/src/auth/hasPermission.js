// 📁 src/auth/hasPermission.js
export const hasPermission = (permissions = [], required, mode = 'OR') => {
    if (!required) return true;

    if (Array.isArray(required)) {
        if (mode === 'AND') {
            return required.every((perm) => permissions.includes(perm));
        }
        return required.some((perm) => permissions.includes(perm));
    }

    return permissions.includes(required);
};
