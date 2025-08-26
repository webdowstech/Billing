// src/layouts/AdminLayout.jsx
import React, { useState, useEffect } from 'react';
import {
  Outlet,
  NavLink,
  useNavigate,
  useLocation,
  Link,
} from 'react-router-dom';
import { useAuth, usePermission } from '../auth';
import {
  LayoutDashboard,
  BarChart3,
  Bell,
  LogOut,
  Users,
  ChevronDown,
} from 'lucide-react';
import Loader from '../components/common/Loader';
import '../assets/styles/sidebar.css';
import {
  PageHeaderProvider,
  usePageHeader,
} from '../context/PageHeaderContext';

import {
  EmployeeList,
  AddEmployeeForm,
  EmployeeManagement,
} from '../pages/admin/employees';

export default function AdminLayout() {
  const { auth, logout, isAuthLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const hasPermission = usePermission();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [openSubmenu, setOpenSubmenu] = useState(null);

  useEffect(() => {
    if (!auth?.user && !isAuthLoading) {
      navigate('/login', { replace: true });
    }
  }, [auth?.user, isAuthLoading, navigate]);

  if (isAuthLoading) return <Loader message="Loading admin panel..." />;

  // ---- MENU CONFIG (with per-item permissions) ----
  const menuItems = [
    {
      label: 'Dashboard',
      path: '/admin/dashboard',
      icon: <LayoutDashboard size={18} />,
      permission: 'view_admin_dashboard',
    },
    {
      label: 'Reports',
      path: '/admin/reports',
      icon: <BarChart3 size={18} />,
      permission: 'view_reports',
    },
    {
      label: 'Employees',
      icon: <Users size={18} />,
      // backend key is manage_users (not manage_employees)
      permission: 'manage_users',
      submenu: [
        {
          label: 'List',
          path: '/admin/employees/list',
          permission: 'manage_users',
        },
        {
          label: 'Add',
          path: '/admin/employees/add',
          permission: 'manage_users',
        },
        {
          label: 'Manage',
          path: '/admin/employees/manage',
          permission: 'manage_users',
        },
      ],
    },
    {
      label: 'Failed Notifications',
      path: '/admin/alerts/failed',
      icon: <Bell size={18} />,
      // backend key is view_notifications (not view_failed_notifications)
      permission: 'view_notifications',
    },
  ];

  // Filter top-level items by permission
  const isAdmin = auth?.user?.role?.name?.toLowerCase() === 'admin';
  const can = (perm) => !perm || isAdmin || hasPermission(perm);

  const filteredMenu = menuItems
    .map((item) => {
      if (item.submenu) {
        const filteredSubmenu = item.submenu.filter((sub) =>
          can(sub.permission)
        );
        // keep parent if parent allowed OR any child is visible
        if (can(item.permission) || filteredSubmenu.length > 0) {
          return { ...item, submenu: filteredSubmenu };
        }
        return null;
      }
      return can(item.permission) ? item : null;
    })
    .filter(Boolean);

  if (filteredMenu.length === 0) {
    navigate('/access-denied', { replace: true });
    return null;
  }

  return (
    <PageHeaderProvider>
      <div className="admin-layout">
        {/* Sidebar */}
        <aside className={`sidebar ${sidebarOpen ? 'open' : 'collapsed'}`}>
          <h2 className="sidebar-header">
            {sidebarOpen ? 'Admin Panel' : 'AP'}
          </h2>

          <div className="sidebar-user">
            <p>{auth?.user?.name || 'Admin'}</p>
            {sidebarOpen && <small>{auth?.user?.role?.name || 'Admin'}</small>}
          </div>

          <nav className="sidebar-menu">
            <ul>
              {filteredMenu.map((item) => {
                const hasSubmenu = !!item.submenu;
                // Active state for submenu parent if any child path matches current route
                const isSubmenuActive =
                  hasSubmenu &&
                  item.submenu.some((sub) =>
                    location.pathname.startsWith(sub.path)
                  );

                return (
                  <li key={item.label}>
                    {hasSubmenu ? (
                      <>
                        <button
                          className={`submenu-toggle ${
                            openSubmenu === item.label || isSubmenuActive
                              ? 'open'
                              : ''
                          }`}
                          onClick={() =>
                            setOpenSubmenu(
                              openSubmenu === item.label ? null : item.label
                            )
                          }
                          title={!sidebarOpen ? item.label : ''}
                          aria-expanded={
                            openSubmenu === item.label || isSubmenuActive
                          }
                          aria-controls={`submenu-${item.label}`}
                        >
                          {item.icon}
                          {sidebarOpen && <span>{item.label}</span>}
                          {sidebarOpen && (
                            <ChevronDown
                              size={16}
                              className={`chevron ${
                                openSubmenu === item.label || isSubmenuActive
                                  ? 'rotate'
                                  : ''
                              }`}
                            />
                          )}
                        </button>
                        {sidebarOpen && (
                          <ul
                            id={`submenu-${item.label}`}
                            className={`submenu ${
                              openSubmenu === item.label || isSubmenuActive
                                ? 'open'
                                : ''
                            }`}
                          >
                            {item.submenu.map((sub) => (
                              <li key={sub.label}>
                                <NavLink
                                  to={sub.path}
                                  className={({ isActive }) =>
                                    `nav-link ${isActive ? 'active' : ''}`
                                  }
                                >
                                  {sub.label}
                                </NavLink>
                              </li>
                            ))}
                          </ul>
                        )}
                      </>
                    ) : (
                      <NavLink
                        to={item.path || '#'}
                        className={({ isActive }) =>
                          `nav-link ${isActive ? 'active' : ''}`
                        }
                        title={!sidebarOpen ? item.label : ''}
                      >
                        {item.icon}
                        {sidebarOpen && <span>{item.label}</span>}
                      </NavLink>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <button
            className="logout-btn"
            onClick={() => {
              logout();
              navigate('/login', { replace: true });
            }}
            title={!sidebarOpen ? 'Logout' : ''}
          >
            <LogOut size={18} />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </aside>

        {/* Main Content */}
        <div className="main-content">
          <Topbar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
          {/* Optional richer sticky header (breadcrumbs/actions) */}
          <StickyPageHeader />
          <main className="content-area">
            <Outlet />
          </main>
        </div>
      </div>
    </PageHeaderProvider>
  );
}

/** Child topbar so we can safely use usePageHeader() inside the Provider */
function Topbar({ sidebarOpen, setSidebarOpen }) {
  const { title } = usePageHeader(); // dynamic title from pages
  return (
    <header className="topbar">
      <button
        className="hamburger"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Toggle sidebar"
      >
        ☰
      </button>
      <h1 className="topbar-title">{title || 'Dashboard'}</h1>
    </header>
  );
}

function StickyPageHeader() {
  const { title, breadcrumbs, actions } = usePageHeader();
  if (!title && (!breadcrumbs || breadcrumbs.length === 0) && !actions)
    return null;

  return (
    <div className="sticky-header" role="region" aria-label="Page header">
      <div className="sticky-header-row">
        <div className="breadcrumbs" aria-label="Breadcrumb">
          {breadcrumbs?.map((bc, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <span key={idx} className="crumb">
                {bc.to && !isLast ? (
                  <Link to={bc.to}>{bc.label}</Link>
                ) : (
                  <span>{bc.label}</span>
                )}
                {!isLast && <span className="crumb-sep">/</span>}
              </span>
            );
          })}
        </div>
        {actions ? <div className="page-actions">{actions}</div> : null}
      </div>
      <h1 className="page-title">{title}</h1>
    </div>
  );
}
