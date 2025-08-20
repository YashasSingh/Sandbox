import React, { useState, useEffect } from 'react';
import { Socket } from 'socket.io-client';
import TestCreator from './TestCreator';
import LiveMonitor from './LiveMonitor';
import SessionList from './SessionList';
import './AdminDashboard.css';

interface AdminDashboardProps {
  adminId: string;
  socket: Socket | null;
}

interface Session {
  id: string;
  testTakerName: string;
  status: string;
  started: string;
  templateId: string;
}

interface TestLink {
  id: string;
  testLink: string;
  testTakerName: string;
  used: boolean;
  createdAt: string;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ adminId, socket }) => {
  const [activeTab, setActiveTab] = useState<'create' | 'monitor' | 'sessions'>('create');
  const [activeSessions, setActiveSessions] = useState<Session[]>([]);
  const [testLinks, setTestLinks] = useState<TestLink[]>([]);
  const [selectedSession, setSelectedSession] = useState<string>('');
  const [dashboardData, setDashboardData] = useState<any>(null);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 5000); // Refresh every 5 seconds

    // Listen for real-time updates
    if (socket) {
      socket.on('test_started', (data) => {
        fetchDashboardData(); // Refresh when a test starts
      });

      socket.on('code_update', (data) => {
        // Update live monitoring if this session is being monitored
        if (selectedSession === data.sessionId) {
          // Trigger refresh of monitoring data
        }
      });
    }

    return () => {
      clearInterval(interval);
      if (socket) {
        socket.off('test_started');
        socket.off('code_update');
      }
    };
  }, [adminId, socket, selectedSession]);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch(`http://localhost:4000/api/admin/${adminId}/dashboard`);
      const data = await response.json();
      setDashboardData(data);
      setActiveSessions(data.activeSessions || []);
      setTestLinks(data.testLinks || []);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    }
  };

  const handleTestCreated = (testLink: any) => {
    setTestLinks(prev => [...prev, testLink]);
  };

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <div className="dashboard-title">
          <div className="dashboard-icon">🎯</div>
          <div className="admin-info">
            <h1>Admin Dashboard</h1>
            <div className="admin-stats">
              <span className="stat">
                🔗 {testLinks.length} Tests Created
              </span>
              <span className="stat">
                ⚡ {activeSessions.length} Active Sessions
              </span>
            </div>
          </div>
        </div>
        
        <div className="dashboard-tabs">
          <button
            className={activeTab === 'create' ? 'active' : ''}
            onClick={() => setActiveTab('create')}
          >
            ➕ Create Test
          </button>
          <button
            className={activeTab === 'monitor' ? 'active' : ''}
            onClick={() => setActiveTab('monitor')}
          >
            👁️ Live Monitor
          </button>
          <button
            className={activeTab === 'sessions' ? 'active' : ''}
            onClick={() => setActiveTab('sessions')}
          >
            📊 Sessions
          </button>
        </div>
      </div>

      <div className="dashboard-content">
        {activeTab === 'create' && (
          <TestCreator
            adminId={adminId}
            onTestCreated={handleTestCreated}
          />
        )}

        {activeTab === 'monitor' && (
          <LiveMonitor
            adminId={adminId}
            activeSessions={activeSessions}
            selectedSession={selectedSession}
            onSessionSelect={setSelectedSession}
            socket={socket}
          />
        )}

        {activeTab === 'sessions' && (
          <SessionList
            testLinks={testLinks}
            activeSessions={activeSessions}
            completedSessions={dashboardData?.completedSessions || []}
          />
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
