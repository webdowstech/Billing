// 📁 src/App.jsx
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

// Public pages
import Login from './pages/auth/Login.jsx';
import AccessDenied from './pages/errors/AccessDenied.jsx';

// Guards
import ProtectedRoute from './components/common/ProtectedRoute.jsx';
import PublicOnlyRoute from './components/common/PublicOnlyRoute.jsx';

// Layouts
import EmployeeLayout from './layouts/EmployeeLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';

// Employee Pages
import EmployeeDashboard from './pages/employee/EmployeeDashboard.jsx';

// Admin pages (barrel)
import {
  AdminDashboard,
  AdminReports,
  AdminFailedNotifications,
} from './pages/admin';
// Admin employees (barrel)
import {
  EmployeeList,
  AddEmployeeForm,
  EmployeeManagement,
} from './pages/admin/employees';

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Root redirect */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Public-only routes */}
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<Login />} />
        </Route>

        {/* Access Denied */}
        <Route path="/access-denied" element={<AccessDenied />} />

        {/* Employee Routes */}
        <Route element={<ProtectedRoute requiredRoles={['employee']} />}>
          <Route element={<EmployeeLayout />}>
            <Route path="/dashboard" element={<EmployeeDashboard />} />
          </Route>
        </Route>

        {/* ✅ Admin Routes (single source of truth) */}
        <Route element={<ProtectedRoute requiredRoles={['admin']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            {/* index redirect */}
            <Route index element={<Navigate to="dashboard" replace />} />

            {/* Dashboard */}
            <Route path="dashboard" element={<AdminDashboard />} />

            {/* Reports */}
            <Route path="reports" element={<AdminReports />} />

            {/* Alerts */}
            <Route
              path="alerts/failed"
              element={<AdminFailedNotifications />}
            />

            {/* Employees */}
            <Route path="employees">
              <Route index element={<Navigate to="list" replace />} />
              <Route path="list" element={<EmployeeList />} />
              <Route path="add" element={<AddEmployeeForm />} />
              <Route path="manage" element={<EmployeeManagement />} />
              {/* Later: <Route path="edit/:id" element={<EditEmployee />} /> */}
            </Route>
          </Route>
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
