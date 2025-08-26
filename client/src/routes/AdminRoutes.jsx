// 📁 src/routes/AdminRoutes.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import ProtectedRoute from '../components/common/ProtectedRoute.jsx';
import AdminLayout from '../layouts/AdminLayout.jsx';

// Admin pages (barrel: src/pages/admin/index.js)
import {
  AdminDashboard,
  AdminReports,
  AdminFailedNotifications,
} from '../pages/admin';

// Employee pages (barrel: src/pages/admin/employees/index.js)
import {
  EmployeeList,
  AddEmployeeForm,
  EmployeeManagement,
} from '../pages/admin/employees';

export default function AdminRoutes() {
  return (
    <Routes>
      <Route element={<ProtectedRoute requiredRoles={['admin']} />}>
        <Route element={<AdminLayout />}>
          {/* Redirects */}
          <Route
            path="/admin"
            element={<Navigate to="/admin/dashboard" replace />}
          />
          <Route
            path="/admin/employees"
            element={<Navigate to="/admin/employees/list" replace />}
          />

          {/* Dashboard */}
          <Route path="/admin/dashboard" element={<AdminDashboard />} />

          {/* Reports */}
          <Route path="/admin/reports" element={<AdminReports />} />

          {/* Failed Notifications */}
          <Route
            path="/admin/alerts/failed"
            element={<AdminFailedNotifications />}
          />

          {/* Employees */}
          <Route path="/admin/employees/list" element={<EmployeeList />} />
          <Route path="/admin/employees/add" element={<AddEmployeeForm />} />
          <Route
            path="/admin/employees/manage"
            element={<EmployeeManagement />}
          />
          {/* Later:
             <Route path="/admin/employees/edit/:id" element={<EditEmployee />} /> */}
        </Route>
      </Route>
    </Routes>
  );
}
