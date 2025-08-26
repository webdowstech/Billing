import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';

const EditRoleModal = ({ employee, onClose, onSuccess }) => {
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(employee.role?._id || '');

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await API.get('/roles'); // get all roles
        setRoles(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchRoles();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/admin/employees/${employee._id}/role-permissions`, {
        roleId: selectedRole,
      });
      alert('Role updated!');
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      alert('Failed to update role');
    }
  };

  return (
    <div className="modal">
      <h3>Edit Role for {employee.name}</h3>
      <form onSubmit={handleSubmit}>
        <select
          value={selectedRole}
          onChange={(e) => setSelectedRole(e.target.value)}
          required
        >
          <option value="">Select Role</option>
          {roles.map((role) => (
            <option key={role._id} value={role._id}>
              {role.name}
            </option>
          ))}
        </select>
        <button type="submit">Update Role</button>
        <button type="button" onClick={onClose}>
          Cancel
        </button>
      </form>
    </div>
  );
};

export default EditRoleModal;
