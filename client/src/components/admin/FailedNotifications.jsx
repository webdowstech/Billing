// 📁 src/components/admin/FailedNotifications.jsx
import { useEffect, useState } from 'react';
import { axiosInstance } from '../../api'; // ✅ using barrel import

export default function FailedNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState('');

  // Fetch failed notifications
  const fetchData = async () => {
    try {
      setError('');
      const { data } = await axiosInstance.get('/admin/notifications');
      setNotifications(data?.notifications || []);
    } catch (err) {
      console.error('❌ Failed to fetch notifications:', err);
      setError(err?.response?.data?.message || 'Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  // Delete a notification
  const deleteNotification = async (id) => {
    if (!window.confirm('Are you sure you want to delete this notification?'))
      return;
    try {
      setDeletingId(id);
      await axiosInstance.delete(`/admin/notifications/${id}`);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      console.error('❌ Failed to delete notification:', err);
      alert(err?.response?.data?.message || 'Delete failed');
    } finally {
      setDeletingId('');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) return <p>Loading failed notifications…</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div style={{ padding: '20px' }}>
      <h2>📧 Failed Notifications</h2>

      {notifications.length === 0 ? (
        <p>No failed notifications found 🎉</p>
      ) : (
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            marginTop: '10px',
          }}
          border="1"
          cellPadding="8"
        >
          <thead>
            <tr>
              <th>User</th>
              <th>Recipient</th>
              <th>Subject</th>
              <th>Error</th>
              <th>Date</th>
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
                <td style={{ color: 'crimson' }}>{n?.error || '—'}</td>
                <td>
                  {n?.createdAt ? new Date(n.createdAt).toLocaleString() : '—'}
                </td>
                <td>
                  <button
                    onClick={() => deleteNotification(n._id)}
                    disabled={deletingId === n._id}
                  >
                    {deletingId === n._id ? 'Deleting…' : '🗑️ Delete'}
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
