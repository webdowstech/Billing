import { Outlet, NavLink } from 'react-router-dom';
import './styles/EmployeeLayout.css';

const EmployeeLayout = () => {
  return (
    <div className="employee-layout">
      <header className="header">
        <h2>Employee Portal</h2>
        <nav>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/expenses">My Expenses</NavLink>
          <NavLink to="/reports">Reports</NavLink>
          {/* Add logout, profile, etc. */}
        </nav>
      </header>

      <main className="content">
        <Outlet /> {/* Nested routes like EmployeeDashboard */}
      </main>
    </div>
  );
};

export default EmployeeLayout;
