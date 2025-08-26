import React, { useEffect, useState, useRef, useCallback } from 'react';
import './EmployeeFormModal.css';

/**
 * Props:
 * - isOpen: boolean
 * - onClose: () => void
 * - onSubmit: (form:{name,email,role,permissions[]}) => Promise<void>
 * - initialData?: { name, email, role?:{name, permissions?} | string, permissions?: string[] }
 * - availablePermissions?: string[]  (optional; falls back to internal list)
 * - availableRoles?: string[]       (optional; default ['admin','employee'])
 * - rolePermissionsMap?: Record<string, string[]>  (optional; role -> default perms)
 */
export default function EmployeeFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  availablePermissions: permsProp,
  availableRoles = ['admin', 'employee'],
  rolePermissionsMap = {}, // e.g., { admin: ['view_reports', ...], employee: ['view_admin_dashboard'] }
}) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: '',
    permissions: [], // array<string>
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [syncRoleDefaults, setSyncRoleDefaults] = useState(true);
  const dialogRef = useRef(null);

  // Fallback permissions if none provided from parent
  const fallbackPermissions = [
    'view_admin_dashboard',
    'view_reports',
    'view_notifications',
    'view_low_fund_users',
    'manage_employees',
  ];
  const availablePermissions =
    permsProp && permsProp.length ? permsProp : fallbackPermissions;

  // Initialize / preload data
  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialData) {
      const perms = Array.isArray(initialData.role?.permissions)
        ? initialData.role.permissions.map((p) => p.name || p)
        : Array.isArray(initialData.permissions)
        ? initialData.permissions
        : [];
      setForm({
        name: initialData.name || '',
        email: initialData.email || '',
        role:
          typeof initialData.role === 'string'
            ? initialData.role
            : initialData.role?.name || availableRoles[0] || '',
        permissions: perms,
      });
      setSyncRoleDefaults(false); // editing: don’t override user’s current perms
    } else {
      const defaultRole = availableRoles[0] || '';
      setForm({
        name: '',
        email: '',
        role: defaultRole,
        permissions: rolePermissionsMap[defaultRole]?.length
          ? [...rolePermissionsMap[defaultRole]]
          : [],
      });
      setSyncRoleDefaults(true);
    }
  }, [isOpen, initialData, availableRoles, rolePermissionsMap]);

  // Close on Esc
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose, saving]);

  // Focus the dialog when opened
  useEffect(() => {
    if (isOpen && dialogRef.current) {
      dialogRef.current.focus();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const setField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const togglePermission = useCallback((perm) => {
    setForm((prev) =>
      prev.permissions.includes(perm)
        ? { ...prev, permissions: prev.permissions.filter((p) => p !== perm) }
        : { ...prev, permissions: [...prev.permissions, perm] }
    );
  }, []);

  const handleRoleChange = useCallback(
    (role) => {
      if (syncRoleDefaults && rolePermissionsMap[role]?.length) {
        setForm((prev) => ({
          ...prev,
          role,
          permissions: [...rolePermissionsMap[role]],
        }));
      } else {
        setField('role', role);
      }
    },
    [syncRoleDefaults, rolePermissionsMap]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role.trim(),
      permissions: form.permissions.slice(),
    };
    // basic email guard (keep backend as source-of-truth)
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email);
    if (!emailOk) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      setSaving(true);
      await onSubmit(payload); // parent does API; throws on error
      onClose();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Something went wrong while saving.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="efm-backdrop"
      onClick={() => !saving && onClose()}
      aria-hidden="true"
    >
      <div
        className="efm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="efm-title"
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
        ref={dialogRef}
      >
        <div className="efm-header">
          <h3 id="efm-title">
            {initialData ? 'Edit Employee' : 'Add Employee'}
          </h3>
          <button
            className="efm-close"
            onClick={onClose}
            aria-label="Close"
            disabled={saving}
          >
            ×
          </button>
        </div>

        {error && <div className="efm-error">{error}</div>}

        <form className="efm-form" onSubmit={handleSubmit}>
          <div className="efm-grid">
            <label className="efm-field">
              <span>Name</span>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                required
                disabled={saving}
              />
            </label>

            <label className="efm-field">
              <span>Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
                required
                disabled={!!initialData || saving} /* email immutable on edit */
              />
            </label>

            <label className="efm-field">
              <span>Role</span>
              <select
                value={form.role}
                onChange={(e) => handleRoleChange(e.target.value)}
                required
                disabled={saving}
              >
                {availableRoles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Sync with role defaults */}
          {availableRoles.length > 0 &&
            Object.keys(rolePermissionsMap).length > 0 && (
              <label className="efm-sync">
                <input
                  type="checkbox"
                  checked={syncRoleDefaults}
                  onChange={(e) => setSyncRoleDefaults(e.target.checked)}
                  disabled={saving}
                />
                <span>Sync permissions with selected role defaults</span>
              </label>
            )}

          <div className="efm-perms">
            <span>Permissions</span>
            <div className="efm-perm-list">
              {availablePermissions.map((perm) => (
                <label key={perm} className="efm-chip">
                  <input
                    type="checkbox"
                    checked={form.permissions.includes(perm)}
                    onChange={() => togglePermission(perm)}
                    disabled={saving}
                  />
                  {perm}
                </label>
              ))}
            </div>
          </div>

          <div className="efm-actions">
            <button
              type="button"
              className="efm-btn efm-cancel"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="efm-btn efm-save"
              disabled={saving}
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
