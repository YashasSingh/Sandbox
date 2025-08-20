import React from 'react';
import './SessionList.css';

interface SessionListProps {
  testLinks: any[];
  activeSessions: any[];
  completedSessions: any[];
}

const SessionList: React.FC<SessionListProps> = ({
  testLinks,
  activeSessions,
  completedSessions
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const formatDuration = (started: string, ended?: string) => {
    const startTime = new Date(started);
    const endTime = ended ? new Date(ended) : new Date();
    const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);
    const mins = Math.floor(duration / 60);
    const secs = duration % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="session-list">
      <div className="session-section">
        <h2>🔗 Test Links</h2>
        <div className="links-grid">
          {testLinks.length === 0 ? (
            <div className="empty-state">
              <p>📝 No test links created yet</p>
              <p>Create your first coding assessment to get started</p>
            </div>
          ) : (
            testLinks.map((link) => (
              <div key={link.id} className={`link-card ${link.used ? 'used' : 'unused'}`}>
                <div className="link-header">
                  <span className="link-status">
                    {link.used ? '✅ Used' : '🔗 Active'}
                  </span>
                  <span className="link-id">#{link.id}</span>
                </div>
                <div className="link-info">
                  <p><strong>👤 Candidate:</strong> {link.testTakerName}</p>
                  <p><strong>🕐 Created:</strong> {formatDate(link.createdAt)}</p>
                  <div className="link-url">
                    <input
                      type="text"
                      value={link.testLink}
                      readOnly
                      className="link-input"
                    />
                    <button
                      onClick={() => navigator.clipboard.writeText(link.testLink)}
                      className="copy-btn"
                    >
                      📋
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="session-section">
        <h2>⚡ Active Sessions</h2>
        <div className="sessions-grid">
          {activeSessions.length === 0 ? (
            <div className="empty-state">
              <p>🔍 No active sessions</p>
              <p>Sessions will appear here when candidates start tests</p>
            </div>
          ) : (
            activeSessions.map((session) => (
              <div key={session.id} className="session-card active">
                <div className="session-header">
                  <span className="session-status">🟢 Active</span>
                  <span className="session-duration">
                    ⏱️ {formatDuration(session.started)}
                  </span>
                </div>
                <div className="session-info">
                  <p><strong>👤 Candidate:</strong> {session.testTakerName}</p>
                  <p><strong>📝 Template:</strong> {session.templateId}</p>
                  <p><strong>🕐 Started:</strong> {formatDate(session.started)}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="session-section">
        <h2>✅ Completed Sessions</h2>
        <div className="sessions-grid">
          {completedSessions.length === 0 ? (
            <div className="empty-state">
              <p>📊 No completed sessions yet</p>
              <p>Finished assessments will appear here</p>
            </div>
          ) : (
            completedSessions.map((session) => (
              <div key={session.id} className="session-card completed">
                <div className="session-header">
                  <span className="session-status">✅ Completed</span>
                  <span className="session-duration">
                    ⏱️ {formatDuration(session.started, session.ended)}
                  </span>
                </div>
                <div className="session-info">
                  <p><strong>👤 Candidate:</strong> {session.testTakerName}</p>
                  <p><strong>📝 Template:</strong> {session.templateId}</p>
                  <p><strong>🕐 Started:</strong> {formatDate(session.started)}</p>
                  <p><strong>🏁 Ended:</strong> {formatDate(session.ended)}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default SessionList;
