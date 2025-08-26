// ✅ Checks if user has a specific permission
// ✅ Permission-based access control (supporting both structure formats)
export const hasPermission = (permission) => {
    if (!permission) {
        throw new Error('Permission name must be provided to hasPermission() middleware');
    }

    return (req, res, next) => {
        console.log('🧠 req.user:', req.user);
        console.log('🛡️ Required permission:', permission);
        console.log('🧪 Type of req.user.permissions:', typeof req.user.permissions);
        console.log('🧪 Is Array?', Array.isArray(req.user.permissions));
        console.log('🧪 permissions:', req.user.permissions);

        if (!req.user || !req.user.permissions) {
            return res.status(401).json({ message: 'Unauthorized: Role or user missing' });
        }

        if (!req.user.permissions.includes(permission)) {
            return res.status(403).json({ message: 'Forbidden: Missing permission' });
        }

        next();
    };
};


// ✅ Checks if user has at least ONE of the given permissions
export const hasAnyPermission = (permissionsArray) => {
    return (req, res, next) => {
        const rolePermissions = req.user?.role?.permissions;

        if (!Array.isArray(rolePermissions)) {
            console.error("⛔ Permissions not properly loaded for user:", req.user);
            return res.status(500).json({ message: 'Permissions not properly loaded' });
        }

        const permissionNames = rolePermissions.map(p => p.name);

        const hasAtLeastOne = permissionsArray.some(p =>
            permissionNames.includes(p)
        );

        if (!hasAtLeastOne) {
            console.warn("⛔ User does not have any of the required permissions:", permissionsArray);
            return res.status(403).json({ message: 'Permission denied' });
        }

        next();
    };
};