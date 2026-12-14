import { Component, useEffect } from 'react';
import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import AuthProvider from './context/AuthProvider.jsx';
import { useAuth } from './context/AuthContext.js';
import PortalLayout from './layouts/PortalLayout.jsx';
import { ResourceState } from './components/common/UI.jsx';
import Home from './pages/public/Home.jsx';
import Login from './pages/public/Login.jsx';
import Register from './pages/public/Register.jsx';
import Dashboard from './pages/student/Dashboard.jsx';
import Jobs from './pages/student/Jobs.jsx';
import Applications from './pages/student/Applications.jsx';
import Profile from './pages/student/Profile.jsx';
import {
  AdminApplications,
  AdminData,
  AdminJobs,
  AdminOverview,
  AdminStudents,
} from './pages/admin/Admin.jsx';

function RequireRole({ role }) {
  const { session, checking } = useAuth();
  const location = useLocation();
  if (checking) return <ResourceState loading />;
  if (!session)
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname + location.search + location.hash }}
        replace
      />
    );
  if (session.role !== role)
    return <Navigate to={session.role === 'admin' ? '/admin' : '/student/dashboard'} replace />;
  return <Outlet />;
}

const legacyRoutes = {
  '/index.html': '/',
  '/login.html': '/login',
  '/register.html': '/register',
  '/student/dashboard.html': '/student/dashboard',
  '/student/jobs.html': '/student/jobs',
  '/student/applications.html': '/student/applications',
  '/student/profile.html': '/student/profile',
  '/admin/admin-dashboard.html': '/admin',
};

class ErrorBoundary extends Component {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <main className="card empty" role="alert">
        <h1>Something went wrong</h1>
        <p>Please reload the page to try again.</p>
        <button type="button" className="btn" onClick={() => window.location.reload()}>
          Reload
        </button>
      </main>
    ) : (
      this.props.children
    );
  }
}

export default function App() {
  const location = useLocation();
  useEffect(() => {
    const titles = {
      '/': 'Campus Placement Platform',
      '/login': 'Sign in',
      '/register': 'Create your account',
      '/student/dashboard': 'Your dashboard',
      '/student/jobs': 'Placement opportunities',
      '/student/applications': 'Your applications',
      '/student/profile': 'Your profile',
      '/admin': 'Placement overview',
      '/admin/students': 'Student management',
      '/admin/jobs': 'Job management',
      '/admin/applications': 'Application management',
    };
    document.title = `${titles[location.pathname] || 'PlacementHub'} — placementhub`;
    if (!location.hash) window.scrollTo(0, 0);
    const frame = window.requestAnimationFrame(() =>
      document.getElementById('main-content')?.focus({ preventScroll: true }),
    );
    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname, location.hash]);
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<RequireRole role="student" />}>
            <Route element={<PortalLayout />}>
              <Route path="/student/dashboard" element={<Dashboard />} />
              <Route path="/student/jobs" element={<Jobs />} />
              <Route path="/student/applications" element={<Applications />} />
              <Route path="/student/profile" element={<Profile />} />
            </Route>
          </Route>
          <Route element={<RequireRole role="admin" />}>
            <Route element={<PortalLayout />}>
              <Route path="/admin" element={<AdminData />}>
                <Route index element={<AdminOverview />} />
                <Route path="students" element={<AdminStudents />} />
                <Route path="jobs" element={<AdminJobs />} />
                <Route path="applications" element={<AdminApplications />} />
              </Route>
            </Route>
          </Route>
          {Object.entries(legacyRoutes).map(([path, to]) => (
            <Route
              key={path}
              path={path}
              element={<Navigate to={to + location.search + location.hash} replace />}
            />
          ))}
          <Route path="/student" element={<Navigate to="/student/dashboard" replace />} />
          <Route
            path="/privacy"
            element={
              <main className="public-page container section">
                <h1>Privacy</h1>
                <p>
                  PlacementHub stores student profile information and placement applications to
                  provide campus recruitment services. Contact your placement administrator to
                  request access to, correction of, or deletion of your data.
                </p>
                <Link to="/">Return home</Link>
              </main>
            }
          />
          <Route
            path="*"
            element={
              <main className="public-page container section">
                <h1>Page not found</h1>
                <p>This page does not exist.</p>
                <Link className="btn" to="/">
                  Return home
                </Link>
              </main>
            }
          />
        </Routes>
      </AuthProvider>
    </ErrorBoundary>
  );
}
