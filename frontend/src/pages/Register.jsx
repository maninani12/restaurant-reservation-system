import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import TableSettingArt from '../components/TableSettingArt';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-brand-panel with-photo">
        <span className="auth-brand-mark">New guest</span>
        <h1 className="auth-brand-title">Reserve your<br />place at the table.</h1>
        <p className="auth-brand-sub">
          Create an account to book, track, and manage your own reservations —
          no calls, no waiting on hold.
        </p>
        <div className="auth-brand-illustration">
          <TableSettingArt stroke="#E4C25E" opacity={0.55} />
        </div>
      </div>
      <div className="auth-form-panel">
        <div className="auth-card">
          <h2>Create your account</h2>
          <p className="hint">Takes less than a minute.</p>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="name">Full name</label>
              <input id="name" className="input" name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div className="field">
              <label htmlFor="reg-email">Email</label>
              <input id="reg-email" className="input" name="email" type="email" value={form.email} onChange={handleChange} required />
            </div>
            <div className="field">
              <label htmlFor="reg-password">Password</label>
              <input id="reg-password" className="input" name="password" type="password" value={form.password} onChange={handleChange} required minLength={6} />
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary btn-block">
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>
          <p style={{ marginTop: 16, fontSize: '0.9rem' }}>Already have an account? <Link to="/login">Sign in</Link></p>
        </div>
      </div>
      <ThemeToggle />
    </div>
  );
};

export default Register;
