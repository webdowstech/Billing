// src/components/admin/Sidebar.jsx
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  FiHome,
  FiUsers,
  FiBarChart2,
  FiSettings,
  FiChevronLeft,
  FiChevronRight,
} from 'react-icons/fi';
import '../../styles/sidebar.css';

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Sidebar Header */}
      <div className="sidebar-header">
        {!collapsed && <h2>Admin</h2>}
        <button
          className="collapse-btn"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <FiChevronRight /> : <FiChevronLeft />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <nav className="sidebar-nav">
        <NavLink
          to="/admin/dashboard"
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          data-title="Dashboard"
        >
          <FiHome />
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/admin/employees"
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          data-title="Employees"
        >
          <FiUsers />
          <span>Employees</span>
        </NavLink>

        <NavLink
          to="/admin/reports"
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          data-title="Reports"
        >
          <FiBarChart2 />
          <span>Reports</span>
        </NavLink>

        <NavLink
          to="/admin/settings"
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          data-title="Settings"
        >
          <FiSettings />
          <span>Settings</span>
        </NavLink>
      </nav>
    </div>
  );
};

export default Sidebar;
