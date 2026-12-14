import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { useEscape, useMediaQuery } from '../hooks/index.js';
import Icon from '../components/common/Icon.jsx';

const studentLinks = [
  ['/student/dashboard', 'Dashboard', 'dashboard'],
  ['/student/jobs', 'Jobs', 'briefcase'],
  ['/student/applications', 'Applications', 'applications'],
  ['/student/profile', 'Profile', 'user'],
];
const adminLinks = [
  ['/admin', 'Dashboard Overview', 'dashboard'],
  ['/admin/students', 'Student Management', 'users'],
  ['/admin/jobs', 'Job Management', 'briefcase'],
  ['/admin/applications', 'Application Management', 'applications'],
];

export function Brand({ auth = false }) {
  return (
    <Link to="/" className={auth ? 'auth-brand' : 'brand'} aria-label="placementhub home">
      <span className="brand-mark">
        <Icon name="cap" size={20} strokeWidth="2.2" />
      </span>
      {auth ? (
        <div>
          placement<span>hub</span>
        </div>
      ) : (
        <span>
          placement<span className="brand-accent">hub</span>
        </span>
      )}
    </Link>
  );
}

export default function PortalLayout() {
  const { session, logout } = useAuth();
  const location = useLocation();
  const [drawerPath, setDrawerPath] = useState(null);
  const sidebar = useRef(null);
  const mobile = useMediaQuery('(max-width: 960px)');
  const open = drawerPath === location.pathname;
  useEscape(() => setDrawerPath(null));
  useEffect(() => {
    if (!mobile || !open) return;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const element = sidebar.current;
    element.querySelector('button')?.focus();
    const trap = (event) => {
      if (event.key !== 'Tab') return;
      const items = [...element.querySelectorAll('a[href], button:not(:disabled)')];
      const first = items[0];
      const last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    element.addEventListener('keydown', trap);
    return () => {
      element.removeEventListener('keydown', trap);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [mobile, open]);
  const admin = session.role === 'admin';
  const links = admin ? adminLinks : studentLinks;
  const title = links.find(([path]) => path === location.pathname)?.[1] || 'Dashboard';
  const role = admin ? 'Admin' : 'Student';
  const { user } = session;
  const parts = (user.name || '').trim().split(/\s+/).filter(Boolean);
  const initials = admin
    ? 'AD'
    : parts.length > 1
      ? (parts[0][0] + parts.at(-1)[0]).toUpperCase()
      : (user.name || 'ST').slice(0, 2).toUpperCase();

  return (
    <div className={`app ${admin ? 'admin-portal' : 'student-portal'}`}>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <div
        className={`sidebar-backdrop${open ? ' visible' : ''}`}
        aria-hidden="true"
        onClick={() => setDrawerPath(null)}
      />
      <aside
        ref={sidebar}
        className={`sidebar${open ? ' open' : ''}`}
        id="sidebar"
        aria-label={`${role} sidebar navigation`}
        role={mobile && open ? 'dialog' : undefined}
        aria-modal={mobile && open ? true : undefined}
        aria-hidden={mobile && !open ? true : undefined}
        inert={mobile && !open ? true : undefined}
      >
        <div className="sidebar-top">
          <Brand />
          <button
            type="button"
            className="sidebar-close"
            aria-label="Close navigation"
            onClick={() => setDrawerPath(null)}
          >
            <Icon name="close" />
          </button>
        </div>
        <div className="sidebar-profile">
          <span className="role-tag">{role}</span>
          <span className={admin ? 'sidebar-admin-email' : 'sidebar-user-email'} title={user.email}>
            {user.email}
          </span>
        </div>
        <nav className="nav" aria-label={`${role} navigation`}>
          <span className="nav-label">Workspace</span>
          {links.map(([path, label, icon]) => (
            <NavLink
              key={path}
              to={path}
              end
              className={({ isActive }) => `${admin ? 'nav-link' : ''}${isActive ? ' active' : ''}`}
              onClick={() => setDrawerPath(null)}
            >
              <Icon name={icon} className="nav-icon" strokeWidth="1.9" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-note">
          <Icon name="cap" size={20} />
          <strong>
            {admin ? 'Every opportunity, organized.' : 'Your next chapter starts here.'}
          </strong>
          <span>
            {admin
              ? 'Keep students and hiring teams moving together.'
              : 'A little progress, every day.'}
          </span>
        </div>
        <div id="logoutBtn">
          <button type="button" className="btn-outline" onClick={logout}>
            <Icon name="logout" size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
      <div
        className="main-shell"
        inert={mobile && open ? true : undefined}
        aria-hidden={mobile && open ? true : undefined}
      >
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-toggle"
              aria-label="Open navigation"
              aria-controls="sidebar"
              aria-expanded={open}
              onClick={() => setDrawerPath(location.pathname)}
            >
              <Icon name="menu" size={20} />
            </button>
            <div className="topbar-heading">
              <nav className="breadcrumb" aria-label="Breadcrumb">
                <span>PlacementHub</span>
                <span className="breadcrumb-sep" aria-hidden="true">
                  /
                </span>
                <span>{role}</span>
                <span className="breadcrumb-sep" aria-hidden="true">
                  /
                </span>
                <span>{title}</span>
              </nav>
              <h1 className="topbar-title">{title}</h1>
            </div>
          </div>
          <div className="topbar-right">
            <Link
              className="btn btn-outline topbar-action"
              to={admin ? '/admin/jobs' : '/student/jobs'}
            >
              <Icon name="briefcase" size={16} />
              {admin ? 'Manage jobs' : 'Browse jobs'}
            </Link>
            <div className={admin ? 'admin-profile' : 'user-profile'}>
              <span className={admin ? 'admin-avatar' : 'user-avatar'} aria-hidden="true">
                {initials}
              </span>
              <div className={admin ? 'admin-meta' : 'user-meta'}>
                <span className={admin ? 'admin-name' : 'user-name'}>
                  {admin ? 'Administrator' : user.name}
                </span>
                <span className={admin ? 'admin-email' : 'user-email'}>{user.email}</span>
              </div>
            </div>
          </div>
        </header>
        <main className="main" id="main-content" tabIndex={-1}>
          <div className="dashboard-content">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
