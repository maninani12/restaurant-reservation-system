import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';

const Landing = () => {
  const { user } = useAuth();
  const dashboardLink = user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/register';

  return (
    <div>
      <section className="landing-hero">
        <div className="landing-hero-content">
          <span className="landing-eyebrow">Table management, done properly</span>
          <h1 className="landing-title">Every seat, tracked.<br />Every booking, certain.</h1>
          <p className="landing-sub">
            Reserve a table in seconds, and never worry about a double-booked
            slot again. Built for guests who want a table held, and for a
            floor team that needs to see the whole night at a glance.
          </p>
          <div className="landing-cta">
            {user ? (
              <Link to={dashboardLink} className="btn btn-brass">Go to my dashboard</Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-brass">Reserve a table</Link>
                <Link to="/login" className="btn btn-primary">Sign in</Link>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="landing-features">
        <div className="feature-card">
          <span className="feature-num">For guests</span>
          <h3>Book in under a minute</h3>
          <p>Pick a table, a time slot, and a party size — see confirmation instantly, with no back-and-forth calls.</p>
        </div>
        <div className="feature-card">
          <span className="feature-num">For the floor</span>
          <h3>No double-bookings, ever</h3>
          <p>Every reservation is checked against table capacity and existing bookings before it's confirmed.</p>
        </div>
        <div className="feature-card">
          <span className="feature-num">For management</span>
          <h3>The whole night, at a glance</h3>
          <p>Filter every reservation by date, see covers and table occupancy live, and manage the floor plan in seconds.</p>
        </div>
      </div>

      <div className="landing-strip">
        <h2>Ready to hold your table?</h2>
        <p>Create a free account and book your first reservation right away.</p>
        <div className="landing-cta" style={{ justifyContent: 'center' }}>
          <Link to="/register" className="btn btn-brass">Get started</Link>
        </div>
      </div>

      <ThemeToggle />
    </div>
  );
};

export default Landing;
