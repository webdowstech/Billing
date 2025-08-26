// src/pages/admin/employees/EmployeeList.jsx
import React, { useEffect, useState } from 'react';
import API from '../../../api/axiosInstance';
import AddEmployee from './AddEmployee';
import EditRoleModal from './EditRoleModal';
import './EmployeeList.css';

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const fetchEmployees = async () => {
    try {
      const res = await API.get('/admin/employees');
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
    <div className="employee-container">
      <h2 className="employee-title">Employee Management</h2>
      <AddEmployee onSuccess={fetchEmployees} />

      <div className="table-wrapper">
        <table className="employee-table">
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
                <td>
                  {emp.role?.permissions?.length
                    ? emp.role.permissions.map((p) => p.name).join(', ')
                    : '-'}
                </td>
                <td>
                  <button className="btn-edit" onClick={() => handleEdit(emp)}>
                    ✏️ Edit Role
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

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
