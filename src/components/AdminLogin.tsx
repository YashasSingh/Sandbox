import React, { useState } from 'react';
import './AdminLogin.css';

interface AdminLoginProps {
  onLogin: (adminId: string) => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onLogin }) => {
  const [adminName, setAdminName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:4000/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminName, password })
      });

      const data = await response.json();

      if (data.success) {
        onLogin(data.adminId);
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (error) {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login">
      <div className="login-container">
        <div className="login-header">
          <div className="login-icon">🎯</div>
          <h1>Skill Sandbox Admin</h1>
          <p>Monitor and analyze coding assessments in real-time</p>
        </div>

        <form onSubmit={handleLogin} className="login-form">
          <div className="form-group">
            <label htmlFor="adminName">Admin Name:</label>
            <input
              type="text"
              id="adminName"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              placeholder="Enter your name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password:</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password (admin123)"
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? '🔄 Logging in...' : '🚀 Access Admin Dashboard'}
          </button>
        </form>

        <div className="login-info">
          <h3>✨ Admin Features:</h3>
          <ul>
            <li>📊 Create coding assessments</li>
            <li>👁️ Real-time candidate monitoring</li>
            <li>🧠 AI-powered behavior analysis</li>
            <li>📈 Copy-paste detection</li>
            <li>⏱️ Thinking time analysis</li>
            <li>🔗 Generate secure test links</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
