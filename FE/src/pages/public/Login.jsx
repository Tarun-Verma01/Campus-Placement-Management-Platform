import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.js';
import { Brand } from '../../layouts/PortalLayout.jsx';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import PasswordField from '../../components/common/PasswordField.jsx';
import { destinationFor } from '../../lib/navigation.js';
import { Message } from '../../components/common/UI.jsx';

export default function Login() {
  const { session, login, notice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  if (session) return <Navigate to={destinationFor(session.role, location.state?.from)} replace />;
  async function handleSubmit(event) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    setPending(true);
    setError('');
    try {
      const role = await login(data.get('email').trim().toLowerCase(), data.get('password'));
      navigate(destinationFor(role, location.state?.from), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }
  return (
    <AuthLayout>
      <div className="auth-card">
        <div className="auth-header">
          <Brand auth />
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">Sign in to access your PlacementHub portal</p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="loginEmail">Email</label>
            <input
              type="email"
              id="loginEmail"
              name="email"
              className="auth-input"
              placeholder="Enter your email"
              autoComplete="username"
              required
            />
          </div>
          <PasswordField
            id="loginPassword"
            name="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />
          <Message error={error || notice} success={location.state?.message} />
          <button type="submit" id="loginBtn" className="auth-btn" disabled={pending}>
            {pending ? 'Signing in…' : 'Login'}
          </button>
        </form>
        <div className="auth-footer">
          Don&apos;t have an account?{' '}
          <Link to="/register" state={{ from: location.state?.from }}>
            Register
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
