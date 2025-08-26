import React, { useEffect, useState } from 'react';
import api from '../../api/axiosInstance.js';
import AddEmployeeForm from './AddEmployeeForm.jsx';
import EditRoleModal from './EditRoleModal.jsx';

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const fetchEmployees = async () => {
    try {
      const res = await api.get('/admin/employees');
      setEmployees(res.data);
    } catch (err) {
      console.error(err);
      alert('Failed to fetch employees');
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleEdit = (employee) => {
    setSelectedEmployee(employee);
    setShowEditModal(true);
  };

  return (
    <div>
      <h2>Employee Management</h2>
      <AddEmployeeForm onSuccess={fetchEmployees} />
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Permissions</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((emp) => (
            <tr key={emp._id}>
              <td>{emp.name}</td>
              <td>{emp.email}</td>
              <td>{emp.role?.name || '-'}</td>
              <td>{emp.role?.permissions.map((p) => p.name).join(', ')}</td>
              <td>
                <button onClick={() => handleEdit(emp)}>Edit Role</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showEditModal && selectedEmployee && (
        <EditRoleModal
          employee={selectedEmployee}
          onClose={() => setShowEditModal(false)}
          onSuccess={fetchEmployees}
        />
      )}
    </div>
  );
};

export default EmployeeList;
