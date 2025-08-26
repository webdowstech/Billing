// src/pages/charts/MonthlyExpensesChart.jsx
import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts';
import api from '../../api/axiosInstance';

const monthLabels = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const MonthlyExpensesChart = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    const fetchMonthlyExpenses = async () => {
      try {
        const res = await api.get('/admin/charts/monthly-expenses');
        const formatted = res.data.map((item) => ({
          name: monthLabels[item.month - 1],
          amount: item.total,
        }));
        setData(formatted);
      } catch (err) {
        console.error('Failed to load monthly expenses chart:', err.message);
      }
    };

    fetchMonthlyExpenses();
  }, []);

  return (
    <div>
      <h3>Monthly Expense Trend</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid stroke="#eee" strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="amount" stroke="#8884d8" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MonthlyExpensesChart;
