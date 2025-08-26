// client/src/components/ExpenseUpload.jsx

import React, { useState } from 'react';
import axios from 'axios';

const ExpenseUpload = () => {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [billFile, setBillFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBillFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setBillFile(null);
      setPreviewUrl(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!amount || !category || !date || !billFile) {
      setError('Please fill all required fields and upload a bill.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const formData = new FormData();
      formData.append('amount', amount);
      formData.append('category', category);
      formData.append('description', description);
      formData.append('date', date);
      formData.append('bill', billFile);

      // Replace with your actual API endpoint and token if needed
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      };

      const response = await axios.post(
        '/api/expenses/upload',
        formData,
        config
      );

      setSuccessMsg('Expense uploaded successfully!');
      // Clear form
      setAmount('');
      setCategory('');
      setDescription('');
      setDate('');
      setBillFile(null);
      setPreviewUrl(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload expense.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="expense-upload-container">
      <h2>Upload Expense</h2>
      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <div>
          <label>Amount*:</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            min="0"
            step="0.01"
          />
        </div>

        <div>
          <label>Category*:</label>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Description:</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional"
          />
        </div>

        <div>
          <label>Date*:</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Bill Screenshot*:</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            required
          />
        </div>

        {previewUrl && (
          <div className="bill-preview">
            <img
              src={previewUrl}
              alt="Bill Preview"
              style={{ maxWidth: '300px', marginTop: '10px' }}
            />
          </div>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Uploading...' : 'Submit Expense'}
        </button>

        {error && <p style={{ color: 'red' }}>{error}</p>}
        {successMsg && <p style={{ color: 'green' }}>{successMsg}</p>}
      </form>
    </div>
  );
};

export default ExpenseUpload;
