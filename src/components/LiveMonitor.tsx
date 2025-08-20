import React, { useState, useEffect } from 'react';
import { Socket } from 'socket.io-client';
import Editor from '@monaco-editor/react';
import './LiveMonitor.css';

interface LiveMonitorProps {
  adminId: string;
  activeSessions: any[];
  selectedSession: string;
  onSessionSelect: (sessionId: string) => void;
  socket: Socket | null;
}

interface MonitoringData {
  session: any;
  analysis: {
    copyPasteRatio: number;
    thinkingTime: number;
    typingSpeed: number;
    productivityScore: number;
    totalActions: number;
    duration: number;
  };
  currentCode: string;
  recentActions: any[];
}

const LiveMonitor: React.FC<LiveMonitorProps> = ({
  adminId,
  activeSessions,
  selectedSession,
  onSessionSelect,
  socket
}) => {
  const [monitoringData, setMonitoringData] = useState<MonitoringData | null>(null);
  const [liveCode, setLiveCode] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedSession) {
      fetchMonitoringData();
      const interval = setInterval(fetchMonitoringData, 3000);
      return () => clearInterval(interval);
    }
  }, [selectedSession]);

  useEffect(() => {
    if (socket) {
      socket.on('live_code_update', (data) => {
        if (data.sessionId === selectedSession) {
          setLiveCode(data.code);
          // Update monitoring data as well
          fetchMonitoringData();
        }
      });

      return () => {
        socket.off('live_code_update');
      };
    }
  }, [socket, selectedSession]);

  const fetchMonitoringData = async () => {
    if (!selectedSession) return;
    
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:4000/api/admin/monitor/${selectedSession}`);
      const data = await response.json();
      setMonitoringData(data);
      setLiveCode(data.currentCode || '');
    } catch (error) {
      console.error('Failed to fetch monitoring data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProductivityColor = (score: number) => {
    if (score >= 80) return '#27ae60';
    if (score >= 60) return '#f39c12';
    return '#e74c3c';
  };

  const getCopyPasteColor = (ratio: number) => {
    if (ratio < 10) return '#27ae60';
    if (ratio < 30) return '#f39c12';
    return '#e74c3c';
  };

  return (
    <div className="live-monitor">
      <div className="monitor-header">
        <h2>👁️ Real-time Monitoring</h2>
        <p>Watch candidates code in real-time with AI analysis</p>
      </div>

      <div className="session-selector">
        <h3>Active Sessions:</h3>
        {activeSessions.length === 0 ? (
          <div className="no-sessions">
            <p>🔍 No active sessions to monitor</p>
            <p>Create a test and send the link to candidates</p>
          </div>
        ) : (
          <div className="session-list">
            {activeSessions.map((session) => (
              <div
                key={session.id}
                className={`session-item ${selectedSession === session.id ? 'selected' : ''}`}
                onClick={() => onSessionSelect(session.id)}
              >
                <div className="session-info">
                  <span className="candidate-name">👤 {session.testTakerName}</span>
                  <span className="session-time">⏱️ {formatTime(Math.floor((new Date().getTime() - new Date(session.started).getTime()) / 1000))}</span>
                </div>
                <div className="session-status">
                  <span className="status-indicator">🟢 Active</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedSession && monitoringData && (
        <div className="monitoring-content">
          <div className="analysis-panel">
            <h3>🧠 AI Analysis</h3>
            <div className="analysis-grid">
              <div className="analysis-card">
                <div className="metric-header">
                  <span className="metric-icon">📋</span>
                  <span className="metric-name">Copy/Paste Ratio</span>
                </div>
                <div 
                  className="metric-value"
                  style={{ color: getCopyPasteColor(monitoringData.analysis.copyPasteRatio) }}
                >
                  {monitoringData.analysis.copyPasteRatio}%
                </div>
              </div>

              <div className="analysis-card">
                <div className="metric-header">
                  <span className="metric-icon">🤔</span>
                  <span className="metric-name">Thinking Time</span>
                </div>
                <div className="metric-value">
                  {formatTime(monitoringData.analysis.thinkingTime)}
                </div>
              </div>

              <div className="analysis-card">
                <div className="metric-header">
                  <span className="metric-icon">⌨️</span>
                  <span className="metric-name">Typing Speed</span>
                </div>
                <div className="metric-value">
                  {monitoringData.analysis.typingSpeed} cpm
                </div>
              </div>

              <div className="analysis-card">
                <div className="metric-header">
                  <span className="metric-icon">📊</span>
                  <span className="metric-name">Productivity</span>
                </div>
                <div 
                  className="metric-value"
                  style={{ color: getProductivityColor(monitoringData.analysis.productivityScore) }}
                >
                  {monitoringData.analysis.productivityScore}%
                </div>
              </div>
            </div>
          </div>

          <div className="live-code-panel">
            <div className="code-header">
              <h3>💻 Live Code View</h3>
              <div className="code-stats">
                <span>Actions: {monitoringData.analysis.totalActions}</span>
                <span>Duration: {formatTime(monitoringData.analysis.duration)}</span>
              </div>
            </div>
            
            <div className="code-editor">
              <Editor
                height="400px"
                defaultLanguage="javascript"
                value={liveCode}
                theme="vs-dark"
                options={{
                  readOnly: true,
                  fontSize: 14,
                  minimap: { enabled: false },
                  automaticLayout: true
                }}
              />
            </div>
          </div>

          <div className="activity-feed">
            <h3>📈 Recent Activity</h3>
            <div className="activity-list">
              {monitoringData.recentActions.map((action, index) => (
                <div key={index} className="activity-item">
                  <span className="activity-time">
                    {new Date(action.timestamp).toLocaleTimeString()}
                  </span>
                  <span className="activity-type">
                    {action.action.type.replace('_', ' ')}
                  </span>
                  <span className="activity-details">
                    {action.action.type === 'editor_change' && `${action.action.data?.content?.length || 0} chars`}
                    {action.action.type === 'copy' && 'Copied text'}
                    {action.action.type === 'paste' && 'Pasted text'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {loading && <div className="loading">🔄 Loading monitoring data...</div>}
    </div>
  );
};

export default LiveMonitor;
