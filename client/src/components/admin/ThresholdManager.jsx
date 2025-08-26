import { useEffect, useState } from 'react';
import axios from '../../api/axiosInstance';

const ThresholdManager = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get('/users?role=employee'); // 👈 Make sure this endpoint exists
        setUsers(res.data.users);
      } catch (err) {
        console.error('Failed to fetch users:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const handleThresholdChange = (userId, field, value) => {
    setUsers((prev) =>
      prev.map((user) =>
        user._id === userId
          ? {
              ...user,
              thresholdSettings: {
                ...user.thresholdSettings,
                [field]: field === 'value' ? Number(value) : value,
              },
            }
          : user
      )
    );
  };

  const handleSubmit = async (userId, thresholdSettings) => {
    setUpdating(true);
    try {
      await axios.put(`/admin/threshold/${userId}`, {
        threshold: thresholdSettings,
      });
      alert('Threshold updated ✅');
    } catch (err) {
      console.error('Update failed:', err);
      alert('Update failed ❌');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <p>Loading employees...</p>;

  return (
    <div style={{ padding: '2rem' }}>
      <h2>⚙️ Manage Threshold Alerts</h2>
      {users.map((user) => (
        <div
          key={user._id}
          style={{
            border: '1px solid #ccc',
            padding: '1rem',
            marginBottom: '1rem',
            borderRadius: '8px',
          }}
        >
          <h4>
            {user.name} ({user.email})
          </h4>
          <p>💰 Available Fund: ₹{user.availableFund}</p>

          <div>
            <label>
              Mode:
              <select
                value={user.thresholdSettings?.mode || 'percentage'}
                onChange={(e) =>
                  handleThresholdChange(user._id, 'mode', e.target.value)
                }
              >
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed ₹</option>
              </select>
            </label>
          </div>

          <div>
            <label>
              Value:
              <input
                type="number"
                value={user.thresholdSettings?.value || ''}
                onChange={(e) =>
                  handleThresholdChange(user._id, 'value', e.target.value)
                }
              />
            </label>
          </div>

          <div>
            <label>
              Enable Alert:
              <input
                type="checkbox"
                checked={user.thresholdSettings?.isEnabled ?? true}
                onChange={(e) =>
                  handleThresholdChange(user._id, 'isEnabled', e.target.checked)
                }
              />
            </label>
          </div>

          <button
            onClick={() => handleSubmit(user._id, user.thresholdSettings)}
            disabled={updating}
            style={{ marginTop: '1rem' }}
          >
            {updating ? 'Updating...' : 'Save Changes'}
          </button>
        </div>
      ))}
    </div>
  );
};

export default ThresholdManager;
