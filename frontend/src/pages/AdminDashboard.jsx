import { useEffect, useState } from 'react';
import api from '../api/axios';
import TableSettingArt from '../components/TableSettingArt';

const AdminDashboard = () => {
  const [reservations, setReservations] = useState([]);
  const [tables, setTables] = useState([]);
  const [dateFilter, setDateFilter] = useState('');
  const [newTable, setNewTable] = useState({ tableNumber: '', capacity: '' });
  const [error, setError] = useState('');

  const loadReservations = async (date) => {
    const { data } = await api.get('/admin/reservations', { params: date ? { date } : {} });
    setReservations(data);
  };

  const loadTables = async () => {
    const { data } = await api.get('/tables');
    setTables(data.tables);
  };

  useEffect(() => {
    loadReservations();
    loadTables();
  }, []);

  const handleFilter = (e) => {
    const date = e.target.value;
    setDateFilter(date);
    loadReservations(date);
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return;
    await api.delete(`/admin/reservations/${id}`);
    loadReservations(dateFilter);
  };

  const handleAddTable = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/tables', { tableNumber: Number(newTable.tableNumber), capacity: Number(newTable.capacity) });
      setNewTable({ tableNumber: '', capacity: '' });
      loadTables();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add table');
    }
  };

  const confirmedCount = reservations.filter((r) => r.status === 'confirmed').length;
  const cancelledCount = reservations.filter((r) => r.status === 'cancelled').length;
  const totalCovers = reservations.filter((r) => r.status === 'confirmed').reduce((sum, r) => sum + r.guests, 0);
  const occupiedTableIds = new Set(reservations.filter((r) => r.status === 'confirmed' && r.table).map((r) => r.table._id));
  const occupancyLabel = tables.length ? `${occupiedTableIds.size}/${tables.length}` : '—';

  return (
    <div className="page">
      <div className="hero-banner">
        <div className="hero-banner-text">
          <span className="eyebrow">Front of house</span>
          <h1>All reservations</h1>
          <p>Every booking on the floor tonight, live — filter by date, cancel, or open up a new table.</p>
        </div>
        <div className="hero-banner-art"><TableSettingArt stroke="#C9A227" /></div>
      </div>

      <div className="stat-row">
        <div className="stat-chip">
          <div className="num">{confirmedCount}</div>
          <div className="label">Confirmed</div>
        </div>
        <div className="stat-chip">
          <div className="num">{totalCovers}</div>
          <div className="label">Total covers</div>
        </div>
        <div className="stat-chip">
          <div className="num">{tables.length}</div>
          <div className="label">Tables in service</div>
        </div>
        <div className="stat-chip">
          <div className="num">{occupancyLabel}</div>
          <div className="label">Tables occupied{dateFilter ? '' : ' (all dates)'}</div>
        </div>
        <div className="stat-chip">
          <div className="num">{cancelledCount}</div>
          <div className="label">Cancelled</div>
        </div>
      </div>

      <div className="section">
        <div className="filter-bar">
          <label htmlFor="date-filter">Filter by date</label>
          <input id="date-filter" type="date" value={dateFilter} onChange={handleFilter} className="input" style={{ maxWidth: 200 }} />
          {dateFilter && (
            <button onClick={() => { setDateFilter(''); loadReservations(''); }} className="btn-ghost-danger" style={{ border: '1px solid var(--parchment-dim)', color: 'var(--muted)' }}>
              Clear
            </button>
          )}
        </div>

        {reservations.length === 0 ? (
          <div className="empty-state">No reservations match this filter.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Guest</th>
                <th>Date</th>
                <th>Time</th>
                <th>Table</th>
                <th>Covers</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((r) => (
                <tr key={r._id}>
                  <td className="mono">{r.confirmationCode}</td>
                  <td>{r.user?.name}<br /><span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>{r.user?.email}</span></td>
                  <td className="mono">{r.date}</td>
                  <td className="mono">{r.timeSlot}</td>
                  <td>#{r.table ? r.table.tableNumber : '—'}</td>
                  <td>{r.guests}</td>
                  <td>
                    <span className={`stamp ${r.status === 'confirmed' ? 'stamp-confirmed' : 'stamp-cancelled'}`}>{r.status}</span>
                  </td>
                  <td>
                    {r.status === 'confirmed' && (
                      <button onClick={() => handleCancel(r._id)} className="btn-ghost-danger">Cancel</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="section">
        <span className="eyebrow">Floor plan</span>
        <h2 style={{ fontSize: '1.3rem', marginBottom: 16 }}>Manage tables</h2>

        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleAddTable} style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
          <input type="number" placeholder="Table number" value={newTable.tableNumber} onChange={(e) => setNewTable({ ...newTable, tableNumber: e.target.value })} required className="input" style={{ maxWidth: 160 }} />
          <input type="number" placeholder="Capacity" value={newTable.capacity} onChange={(e) => setNewTable({ ...newTable, capacity: e.target.value })} required className="input" style={{ maxWidth: 160 }} />
          <button type="submit" className="btn btn-brass">Add table</button>
        </form>

        <table className="data-table">
          <thead>
            <tr><th>Table #</th><th>Capacity</th></tr>
          </thead>
          <tbody>
            {tables.map((t) => (
              <tr key={t._id}>
                <td className="mono">#{t.tableNumber}</td>
                <td>seats {t.capacity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
