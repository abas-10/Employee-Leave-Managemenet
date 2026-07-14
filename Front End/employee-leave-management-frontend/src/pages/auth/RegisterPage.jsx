import { Eye, EyeOff, LockKeyhole, UserPlus, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Spinner from '../../components/common/Spinner';
import FormError from '../../components/common/FormError';
import { useAuth } from '../../hooks/useAuth';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { getApiError, getValidationErrors } from '../../utils/apiError';

const initialForm = {
  fullName: '',
  username: '',
  password: '',
  confirmPassword: '',
  role: 'ROLE_USER',
};

export default function RegisterPage() {
  useDocumentTitle('Register');
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setServerError('');
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required.';
    if (!form.username.trim()) next.username = 'Username is required.';
    if (form.password.length < 4) next.password = 'Password must contain at least 4 characters.';
    if (form.password !== form.confirmPassword) next.confirmPassword = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    try {
      await register({
        fullName: form.fullName.trim(),
        username: form.username.trim(),
        password: form.password,
        role: form.role,
      });
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setErrors((current) => ({ ...current, ...getValidationErrors(error) }));
      setServerError(getApiError(error, 'Registration failed.'));
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-visual auth-visual-register">
        <div className="auth-visual-content">
          <span className="auth-logo">EL</span>
          <p className="eyebrow">Create your system account</p>
          <h1>Start with the correct role and manage access responsibly.</h1>
          <p>
            Choose Admin only for the system administrator. Standard users receive a limited navigation experience.
          </p>
        </div>
      </section>

      <section className="auth-form-panel auth-form-scroll">
        <div className="auth-card auth-card-wide">
          <div className="auth-card-heading">
            <span className="auth-icon"><UserPlus size={22} /></span>
            <div>
              <h2>Create account</h2>
              <p>The form matches <code>POST /api/auth/register</code>.</p>
            </div>
          </div>

          {serverError && <div className="alert alert-error">{serverError}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid two-columns">
              <label className="form-group full-span-mobile">
                <span>Full name</span>
                <div className={`input-with-icon ${errors.fullName ? 'input-invalid' : ''}`}>
                  <UserRound size={18} />
                  <input name="fullName" value={form.fullName} onChange={updateField} placeholder="Your full name" autoFocus />
                </div>
                <FormError message={errors.fullName} />
              </label>

              <label className="form-group">
                <span>Username</span>
                <input className={errors.username ? 'input-invalid' : ''} name="username" value={form.username} onChange={updateField} placeholder="Choose a username" autoComplete="username" />
                <FormError message={errors.username} />
              </label>

              <label className="form-group">
                <span>Role</span>
                <select name="role" value={form.role} onChange={updateField}>
                  <option value="ROLE_USER">User</option>
                  <option value="ROLE_ADMIN">Admin</option>
                </select>
              </label>

              <label className="form-group">
                <span>Password</span>
                <div className={`input-with-icon ${errors.password ? 'input-invalid' : ''}`}>
                  <LockKeyhole size={18} />
                  <input type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={updateField} placeholder="At least 4 characters" autoComplete="new-password" />
                  <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <FormError message={errors.password} />
              </label>

              <label className="form-group">
                <span>Confirm password</span>
                <input type={showPassword ? 'text' : 'password'} className={errors.confirmPassword ? 'input-invalid' : ''} name="confirmPassword" value={form.confirmPassword} onChange={updateField} placeholder="Repeat password" autoComplete="new-password" />
                <FormError message={errors.confirmPassword} />
              </label>
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading && <Spinner size="sm" />}
              Create account
            </button>
          </form>

          <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
        </div>
      </section>
    </div>
  );
}
