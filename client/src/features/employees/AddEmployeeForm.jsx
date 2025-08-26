import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';

const AddEmployeeForm = ({ onSuccess }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState('');

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await API.get('/roles'); // endpoint to get all roles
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
      await API.post('/admin/employees/register', {
        name,
        email,
        password,
        roleId: selectedRole,
      });
      alert('Employee registered!');
      setName('');
      setEmail('');
      setPassword('');
      setSelectedRole('');
      onSuccess();
    } catch (err) {
      console.error(err);
      alert('Failed to register employee');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3>Add New Employee</h3>
      <input
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <input
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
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
      <button type="submit">Register Employee</button>
    </form>
  );
};

export default AddEmployeeForm;
