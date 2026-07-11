import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand" style={{ textDecoration: 'none' }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C9A227" strokeWidth="1.6">
          <path d="M12 2v20M7 2v6a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V2M7 2v6M17 2c-1.5 0-2.5 1.5-2.5 4s1 5 2.5 5 2.5-2.5 2.5-5-1-4-2.5-4z" />
        </svg>
        Le Registre
      </Link>
      <div className="navbar-links">
        {user ? (
          <>
            <span className="role-pin">{user.role === 'admin' ? 'ADMIN' : 'GUEST'}</span>
            <span className="navbar-name">{user.name}</span>
            {user.role === 'admin' ? (
              <Link to="/admin">Admin Dashboard</Link>
            ) : (
              <Link to="/dashboard">My Reservations</Link>
            )}
            <button onClick={handleLogout} className="btn-logout">Log out</button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </>
        )}
        <ThemeToggle inline />
      </div>
    </nav>
  );
};

export default Navbar;
