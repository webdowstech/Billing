// src/pages/charts/TopCategoriesBarChart.jsx
import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import api from '../../api/axiosInstance';

const TopCategoriesBarChart = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    const fetchTopCategories = async () => {
      try {
        const res = await api.get('/admin/charts/top-categories');
        const formatted = res.data.map((item) => ({
          name: item._id,
          total: item.total,
        }));
        setData(formatted);
      } catch (err) {
        console.error('Failed to load top categories chart:', err.message);
      }
    };

    fetchTopCategories();
  }, []);

  return (
    <div>
      <h3>Top Expense Categories</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="total" fill="#82ca9d" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TopCategoriesBarChart;
