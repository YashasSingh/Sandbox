import React, { useState, useEffect } from 'react';
import './SessionManager.css';

interface Session {
  id: string;
  status: string;
  started: string;
  ended?: string;
  candidateName: string;
  template: string;
  duration: number;
}

const SessionManager: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(false);
  const [showManager, setShowManager] = useState(false);

  useEffect(() => {
    if (showManager) {
      fetchSessions();
    }
  }, [showManager]);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:4000/api/session/list');
      const data = await response.json();
      setSessions(data);
    } catch (error) {
      console.error('Failed to fetch sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const hrs = Math.floor(mins / 60);
    return hrs > 0 ? `${hrs}h ${mins % 60}m` : `${mins}m ${seconds % 60}s`;
  };

  const getStatusIcon = (status: string) => {
    return status === 'running' ? '🟢' : '🔴';
  };

  return (
    <div className="session-manager">
      <button 
        className="manager-toggle"
        onClick={() => setShowManager(!showManager)}
      >
        📊 Session Manager {showManager ? '▼' : '▶'}
      </button>
      
      {showManager && (
        <div className="manager-content">
          <div className="manager-header">
            <h3>Active & Recent Sessions</h3>
            <button className="refresh-btn" onClick={fetchSessions} disabled={loading}>
              🔄 Refresh
            </button>
          </div>
          
          {loading ? (
            <div className="loading">Loading sessions...</div>
          ) : sessions.length === 0 ? (
            <div className="no-sessions">No sessions found</div>
          ) : (
            <div className="sessions-list">
              {sessions.map((session) => (
                <div key={session.id} className="session-item">
                  <div className="session-header">
                    <span className="status-icon">{getStatusIcon(session.status)}</span>
                    <span className="candidate-name">{session.candidateName}</span>
                    <span className="session-id">#{session.id.slice(-6)}</span>
                  </div>
                  <div className="session-details">
                    <span className="template">📝 {session.template}</span>
                    <span className="duration">⏱️ {formatDuration(session.duration)}</span>
                    <span className="started">🕐 {new Date(session.started).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SessionManager;
