import { useEffect, useState } from 'react';
import api from '../api/axios';
import TableSettingArt from '../components/TableSettingArt';

const formatDate = (iso) => {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
};

const CustomerDashboard = () => {
  const [timeSlots, setTimeSlots] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [form, setForm] = useState({ tableId: '', date: '', timeSlot: '', guests: 2 });
  const [availability, setAvailability] = useState(null); // null = not checked yet
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('upcoming'); // upcoming | cancelled | all

  const loadTimeSlots = async () => {
    const { data } = await api.get('/tables');
    setTimeSlots(data.timeSlots);
  };

  const loadMyReservations = async () => {
    const { data } = await api.get('/reservations/my');
    setReservations(data);
  };

  useEffect(() => {
    loadTimeSlots();
    loadMyReservations();
  }, []);

  // The "innovation": as soon as date + time are both picked, check live
  // availability across every table before the person even opens the table
  // dropdown — instead of finding out only after hitting submit.
  useEffect(() => {
    if (!form.date || !form.timeSlot) {
      setAvailability(null);
      return;
    }
    let cancelled = false;
    setCheckingAvailability(true);
    api
      .get('/tables/availability', { params: { date: form.date, timeSlot: form.timeSlot } })
      .then(({ data }) => { if (!cancelled) setAvailability(data.tables); })
      .catch(() => { if (!cancelled) setAvailability(null); })
      .finally(() => { if (!cancelled) setCheckingAvailability(false); });
    return () => { cancelled = true; };
  }, [form.date, form.timeSlot]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value, ...(name === 'date' || name === 'timeSlot' ? { tableId: '' } : {}) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setLoading(true);
    try {
      const { data } = await api.post('/reservations', { ...form, guests: Number(form.guests) });
      setMessage({ type: 'success', text: `Table reserved — confirmation code ${data.confirmationCode}` });
      setForm({ tableId: '', date: form.date, timeSlot: form.timeSlot, guests: 2 });
      loadMyReservations();
      // refresh availability so the just-booked table shows as taken
      const { data: fresh } = await api.get('/tables/availability', { params: { date: form.date, timeSlot: form.timeSlot } });
      setAvailability(fresh.tables);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Booking failed' });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return;
    try {
      await api.delete(`/reservations/${id}`);
      loadMyReservations();
      if (form.date && form.timeSlot) {
        const { data } = await api.get('/tables/availability', { params: { date: form.date, timeSlot: form.timeSlot } });
        setAvailability(data.tables);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Cancel failed');
    }
  };

  const upcomingCount = reservations.filter((r) => r.status === 'confirmed').length;
  const totalGuestsServed = reservations.filter((r) => r.status === 'confirmed').reduce((s, r) => s + r.guests, 0);

  const filteredReservations = reservations.filter((r) => {
    if (filter === 'upcoming') return r.status === 'confirmed';
    if (filter === 'cancelled') return r.status === 'cancelled';
    return true;
  });

  const eligibleTables = (availability || []).filter((t) => t.isAvailable && t.capacity >= Number(form.guests || 1));

  return (
    <div className="page">
      <div className="hero-banner">
        <div className="hero-banner-text">
          <span className="eyebrow">Guest ledger</span>
          <h1>Reserve a table</h1>
          <p>Pick a date and time first — we'll show you exactly which tables are open before you book.</p>
        </div>
        <div className="hero-banner-art"><TableSettingArt stroke="#C9A227" /></div>
      </div>

      <div className="stat-row">
        <div className="stat-chip">
          <div className="num">{upcomingCount}</div>
          <div className="label">Upcoming</div>
        </div>
        <div className="stat-chip">
          <div className="num">{totalGuestsServed}</div>
          <div className="label">Guests booked</div>
        </div>
        <div className="stat-chip">
          <div className="num">{reservations.length}</div>
          <div className="label">Total bookings</div>
        </div>
      </div>

      <div className="card section">
        {message.text && (
          <div className={`alert ${message.type === 'error' ? 'alert-error' : 'alert-success'}`}>{message.text}</div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="booking-grid">
            <div>
              <span className="mini-label">Date</span>
              <input type="date" name="date" value={form.date} onChange={handleChange} required min={new Date().toISOString().split('T')[0]} className="input" />
            </div>
            <div>
              <span className="mini-label">Time slot</span>
              <select name="timeSlot" value={form.timeSlot} onChange={handleChange} required className="input">
                <option value="">Choose a time</option>
                {timeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
              </select>
            </div>
            <div>
              <span className="mini-label">Guests</span>
              <input type="number" name="guests" value={form.guests} onChange={handleChange} min={1} required className="input" />
            </div>
            <div>
              <span className="mini-label">Table</span>
              <select name="tableId" value={form.tableId} onChange={handleChange} required className="input" disabled={!form.date || !form.timeSlot}>
                <option value="">{!form.date || !form.timeSlot ? 'Pick date + time first' : 'Choose a table'}</option>
                {eligibleTables.map((t) => (
                  <option key={t._id} value={t._id}>Table {t.tableNumber} — seats {t.capacity} · open</option>
                ))}
              </select>
            </div>
          </div>

          {form.date && form.timeSlot && (
            <div className="availability-strip">
              {checkingAvailability ? (
                <span className="mini-label">Checking availability…</span>
              ) : availability && availability.length > 0 ? (
                availability.map((t) => (
                  <span key={t._id} className={`avail-pip ${t.isAvailable ? 'avail-open' : 'avail-taken'}`}>
                    #{t.tableNumber} · {t.isAvailable ? 'open' : 'booked'}
                  </span>
                ))
              ) : (
                <span className="mini-label">No tables configured yet.</span>
              )}
            </div>
          )}

          <button type="submit" disabled={loading || !form.tableId} className="btn btn-brass" style={{ marginTop: 16 }}>
            {loading ? 'Booking…' : 'Reserve table'}
          </button>
        </form>
      </div>

      <div className="section">
        <div className="page-header">
          <h2 style={{ fontSize: '1.3rem' }}>My reservations</h2>
          <div className="tab-row">
            <button className={`tab ${filter === 'upcoming' ? 'tab-active' : ''}`} onClick={() => setFilter('upcoming')}>Upcoming</button>
            <button className={`tab ${filter === 'cancelled' ? 'tab-active' : ''}`} onClick={() => setFilter('cancelled')}>Cancelled</button>
            <button className={`tab ${filter === 'all' ? 'tab-active' : ''}`} onClick={() => setFilter('all')}>All</button>
          </div>
        </div>

        {filteredReservations.length === 0 ? (
          <div className="empty-state">Nothing here yet — book your first table above.</div>
        ) : (
          <div className="stub-grid">
            {filteredReservations.map((r) => (
              <div className="stub" key={r._id}>
                <div>
                  <div className="stub-time">{r.timeSlot.split('-')[0]}</div>
                  <div className="stub-date">{formatDate(r.date)}</div>
                </div>
                <div className="stub-main">
                  <span className="stub-table">Table {r.table ? r.table.tableNumber : '—'}</span>
                  <span className="stub-meta">{r.guests} guest{r.guests > 1 ? 's' : ''} · {r.timeSlot} · <span className="mono">{r.confirmationCode}</span></span>
                </div>
                <div className="stub-actions">
                  <span className={`stamp ${r.status === 'confirmed' ? 'stamp-confirmed' : 'stamp-cancelled'}`}>{r.status}</span>
                  {r.status === 'confirmed' && (
                    <button onClick={() => handleCancel(r._id)} className="btn-ghost-danger">Cancel</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerDashboard;
