// client/src/pages/admin/AdminDashboard.jsx
import { useEffect, useState } from 'react';
import api from '../../api/axiosInstance';
import SummaryCard from '../../components/common/SummaryCard.jsx';
import LowFundsAlert from '../../components/alerts/LowFundsAlert.jsx';
import Loader from '../../components/common/Loader.jsx';
// import useAuth from '../../auth/useAuth';

import MonthlyExpensesChart from '../../pages/charts/MonthlyExpensesChart.jsx';
import UserRolesPieChart from '../../pages/charts/UserRolesPieChart.jsx';
import TopCategoriesBarChart from '../../pages/charts/TopCategoriesBarChart.jsx';
import { usePageHeader } from '../../context/PageHeaderContext';
import './AdminDashboard.css';

const AdminDashboard = () => {
  // ✅ get the setter from context
  const { setTitle } = usePageHeader();

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalFunds: 0,
    todayExpenses: 0,
  });
  const [lowFunds, setLowFunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // ✅ set page title on mount
  useEffect(() => {
    setTitle('Admin Dashboard');
  }, [setTitle]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        const [statsRes, lowFundsRes] = await Promise.all([
          api.get('/admin/summary-stats'),
          api.get('/admin/low-fund-users'),
        ]);
        setStats(statsRes.data);
        setLowFunds(lowFundsRes.data || []);
      } catch (err) {
        console.error(err);
        setError(
          err.response?.data?.message || 'Failed to fetch dashboard data'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Loader text="Loading dashboard..." />;
  if (error) return <p className="error-text">{error}</p>;

  return (
    <div className="dashboard-container">
      <h2>Admin Dashboard</h2>

      {/* ✅ Summary Cards */}
      <div className="summary-cards">
        <SummaryCard
          title="Total Users"
          value={stats.totalUsers}
          color="#3498db"
        />
        <SummaryCard
          title="Total Funds"
          value={`₹${stats.totalFunds}`}
          color="#27ae60"
        />
        <SummaryCard
          title="Today's Expenses"
          value={`₹${stats.todayExpenses}`}
          color="#e67e22"
        />
      </div>

      {/* ✅ Low Funds Alerts */}
      <LowFundsAlert users={lowFunds} />

      {/* ✅ Charts */}
      <div className="chart-grid">
        <MonthlyExpensesChart />
        <UserRolesPieChart />
        <div className="wide">
          <TopCategoriesBarChart />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
