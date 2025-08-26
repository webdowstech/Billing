import { useEffect, useState, useCallback } from 'react';
import api from '@/api';

export default function AdminFailedNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState('');

  // Fetch failed notifications (memoized to satisfy hooks lint)
  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      // NOTE: baseURL already points to /api
      const { data } = await api.get('/admin/notifications');
      setNotifications(data?.notifications || []);
    } catch (err) {
      console.error('Error fetching failed notifications:', err);
      setError(err?.response?.data?.message || 'Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete a notification
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this notification log?')) return;
    try {
      setDeletingId(id);
      await api.delete(`/admin/notifications/${id}`);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      console.error('Error deleting notification:', err);
      alert(err?.response?.data?.message || 'Delete failed');
    } finally {
      setDeletingId('');
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  return (
    <div style={{ padding: '20px' }}>
      <h2>📢 Failed Notifications</h2>

      {loading && <p>Loading failed notifications...</p>}

      {!loading && error && (
        <div style={{ color: 'red', marginBottom: 12 }}>
          {error}{' '}
          <button onClick={fetchNotifications} style={{ marginLeft: 8 }}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && notifications.length === 0 && (
        <p>No failed alerts found 🎉</p>
      )}

      {!loading && !error && notifications.length > 0 && (
        <table
          border="1"
          cellPadding="8"
          style={{
            borderCollapse: 'collapse',
            width: '100%',
            marginTop: '10px',
          }}
        >
          <thead>
            <tr>
              <th>Employee</th>
              <th>Email To</th>
              <th>Subject</th>
              <th>Error</th>
              <th>Time</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {notifications.map((n) => (
              <tr key={n._id}>
                <td>
                  {n?.userId?.name || 'N/A'} ({n?.userId?.email || 'N/A'})
                </td>
                <td>{n?.recipient || '—'}</td>
                <td>{n?.subject || '—'}</td>
                <td style={{ color: 'red' }}>{n?.error || '—'}</td>
                <td>
                  {n?.createdAt ? new Date(n.createdAt).toLocaleString() : '—'}
                </td>
                <td>
                  <button
                    onClick={() => handleDelete(n._id)}
                    disabled={deletingId === n._id}
                  >
                    {deletingId === n._id ? 'Deleting...' : '🗑 Delete'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
