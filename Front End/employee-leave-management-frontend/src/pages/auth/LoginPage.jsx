import { Eye, EyeOff, LockKeyhole, LogIn, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Spinner from '../../components/common/Spinner';
import FormError from '../../components/common/FormError';
import { useAuth } from '../../hooks/useAuth';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { getApiError } from '../../utils/apiError';

export default function LoginPage() {
  useDocumentTitle('Login');
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setServerError('');
  };

  const validate = () => {
    const next = {};
    if (!form.username.trim()) next.username = 'Username is required.';
    if (!form.password) next.password = 'Password is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    try {
      await login({ username: form.username.trim(), password: form.password });
      const destination = location.state?.from?.pathname || '/dashboard';
      navigate(destination, { replace: true });
    } catch (error) {
      setServerError(getApiError(error, 'Invalid username or password.'));
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-visual">
        <div className="auth-visual-content">
          <span className="auth-logo">EL</span>
          <p className="eyebrow">Employee Leave Management</p>
          <h1>Keep every leave request clear, organised and accountable.</h1>
          <p>
            Manage employees, departments, leave policies and approval decisions from one secure workspace.
          </p>
          <div className="auth-feature-grid">
            <div><strong>JWT</strong><span>Secure authentication</span></div>
            <div><strong>Live</strong><span>Backend API integration</span></div>
            <div><strong>Role</strong><span>Admin-aware navigation</span></div>
          </div>
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-card-heading">
            <span className="auth-icon"><LogIn size={22} /></span>
            <div>
              <h2>Welcome back</h2>
              <p>Sign in with the account registered in the Spring Boot backend.</p>
            </div>
          </div>

          {serverError && <div className="alert alert-error">{serverError}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <label className="form-group">
              <span>Username</span>
              <div className={`input-with-icon ${errors.username ? 'input-invalid' : ''}`}>
                <UserRound size={18} />
                <input
                  name="username"
                  value={form.username}
                  onChange={updateField}
                  placeholder="Enter your username"
                  autoComplete="username"
                  autoFocus
                />
              </div>
              <FormError message={errors.username} />
            </label>

            <label className="form-group">
              <span>Password</span>
              <div className={`input-with-icon ${errors.password ? 'input-invalid' : ''}`}>
                <LockKeyhole size={18} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={updateField}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                />
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <FormError message={errors.password} />
            </label>

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading && <Spinner size="sm" />}
              Sign in
            </button>
          </form>

          <p className="auth-switch">
            Need to create the first account? <Link to="/register">Register here</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
