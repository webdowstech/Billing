// 📁 src/pages/admin/employees/index.js
// Route-level pages (actual files live in src/features/employees)
export { default as EmployeeList } from '../../../features/employees/EmployeeList.jsx';
export { default as AddEmployeeForm } from '../../../features/employees/AddEmployeeForm.jsx';
export { default as EmployeeManagement } from '../../../features/employees/EmployeeManagement.jsx';

// ⚠️ Do NOT export EditRoleModal here (it's a modal, not a route page)
