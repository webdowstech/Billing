// src/pages/charts/UserRolesPieChart.jsx
import { useEffect, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import api from '../../api/axiosInstance';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#cc99ff'];

const UserRolesPieChart = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    const fetchRoleStats = async () => {
      try {
        const res = await api.get('/admin/charts/user-roles');
        const formatted = res.data.map((item) => ({
          name: item.role,
          value: item.count,
        }));
        setData(formatted);
      } catch (err) {
        console.error('Failed to load role distribution chart:', err.message);
      }
    };

    fetchRoleStats();
  }, []);

  return (
    <div>
      <h3>User Role Distribution</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" outerRadius={100}>
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend verticalAlign="bottom" height={36} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default UserRolesPieChart;
