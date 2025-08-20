import React, { useState, useEffect } from 'react';
import './SessionInfo.css';

interface Template {
  id: string;
  name: string;
  description: string;
  language: string;
  timeLimit: number;
}

interface SessionInfoProps {
  sessionId: string;
  template: Template | null;
  sessionTime: number;
  keystrokes: number;
}

interface SessionStats {
  totalActions: number;
  actionTypes: Record<string, number>;
  codeChanges: number;
  terminalCommands: number;
  duration: number;
}

const SessionInfo: React.FC<SessionInfoProps> = ({
  sessionId,
  template,
  sessionTime,
  keystrokes
}) => {
  const [stats, setStats] = useState<SessionStats | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch(`http://localhost:4000/api/session/log/${sessionId}?format=analyzed`);
        const data = await response.json();
        setStats(data.analysis);
      } catch (error) {
        console.error('Failed to fetch session stats:', error);
      }
    };

    const interval = setInterval(fetchStats, 10000); // Update every 10 seconds
    fetchStats();

    return () => clearInterval(interval);
  }, [sessionId]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="session-info">
      <div className="session-info-toggle" onClick={() => setShowDetails(!showDetails)}>
        📊 Session Analytics {showDetails ? '▼' : '▶'}
      </div>
      
      {showDetails && (
        <div className="session-details">
          <div className="info-grid">
            <div className="info-item">
              <span className="label">Session ID:</span>
              <span className="value">{sessionId.slice(-8)}</span>
            </div>
            <div className="info-item">
              <span className="label">Duration:</span>
              <span className="value">{formatTime(sessionTime)}</span>
            </div>
            <div className="info-item">
              <span className="label">Keystrokes:</span>
              <span className="value">{keystrokes}</span>
            </div>
            {template && (
              <>
                <div className="info-item">
                  <span className="label">Challenge:</span>
                  <span className="value">{template.name}</span>
                </div>
                <div className="info-item">
                  <span className="label">Language:</span>
                  <span className="value">{template.language}</span>
                </div>
                <div className="info-item">
                  <span className="label">Time Limit:</span>
                  <span className="value">{template.timeLimit} min</span>
                </div>
              </>
            )}
          </div>
          
          {stats && (
            <div className="activity-stats">
              <h4>Activity Statistics</h4>
              <div className="stats-grid">
                <div className="stat-item">
                  <span className="stat-label">Total Actions:</span>
                  <span className="stat-value">{stats.totalActions}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Code Changes:</span>
                  <span className="stat-value">{stats.codeChanges}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Terminal Commands:</span>
                  <span className="stat-value">{stats.terminalCommands}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SessionInfo;
