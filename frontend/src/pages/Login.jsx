import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import TableSettingArt from '../components/TableSettingArt';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(email, password);
      navigate(data.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not sign in with those details');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-brand-panel with-photo">
        <span className="auth-brand-mark">Est. reservation ledger</span>
        <h1 className="auth-brand-title">The book is<br />always open.</h1>
        <p className="auth-brand-sub">
          Every table, every seating, tracked to the minute — so the floor
          never gets double-booked and the kitchen never gets surprised.
        </p>
        <div className="auth-brand-illustration">
          <TableSettingArt stroke="#E4C25E" opacity={0.55} />
        </div>
      </div>
      <div className="auth-form-panel">
        <div className="auth-card">
          <h2>Welcome back</h2>
          <p className="hint">Sign in to manage your table.</p>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary btn-block">
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
          <p className="hint" style={{ marginTop: 16 }}>
            Demo admin: <span className="mono">admin@restaurant.com</span> / <span className="mono">admin123</span>
          </p>
          <p style={{ marginTop: 8, fontSize: '0.9rem' }}>New here? <Link to="/register">Create an account</Link></p>
        </div>
      </div>
      <ThemeToggle />
    </div>
  );
};

export default Login;
