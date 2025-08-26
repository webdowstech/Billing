// src/components/LowFundsAlert.jsx
import './LowFundsAlert.css';

const LowFundsAlert = ({ users }) => {
  if (!users.length) return null;

  return (
    <div className="low-funds-alert">
      <h3>🔔 Low Fund Alerts</h3>
      <ul>
        {users.map((user, idx) => (
          <li key={idx}>
            <strong>{user.name}</strong> ({user.email}) has only ₹{user.fund}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default LowFundsAlert;
