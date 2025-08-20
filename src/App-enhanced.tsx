import React, { useState, useEffect } from 'react';
import SkillSandbox from './components/SkillSandbox';
import SessionManager from './components/SessionManager';
import TemplateSelector from './components/TemplateSelector';
import { io, Socket } from 'socket.io-client';
import './App.css';

interface Template {
  id: string;
  name: string;
  description: string;
  language: string;
  timeLimit: number;
}

function App() {
  const [sessionId, setSessionId] = useState<string>('');
  const [socket, setSocket] = useState<Socket | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [candidateName, setCandidateName] = useState<string>('');
  const [sessionActive, setSessionActive] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    // Initialize socket connection
    const socketConnection = io('http://localhost:4000');
    setSocket(socketConnection);

    return () => {
      socketConnection.disconnect();
    };
  }, []);

  const startSession = async (template: Template | null, name: string) => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:4000/api/session/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateId: template?.id,
          candidateName: name
        })
      });
      
      const data = await response.json();
      setSessionId(data.sessionId);
      setSessionActive(true);
      
      if (socket) {
        socket.emit('join-session', data.sessionId);
      }
      
    } catch (error) {
      console.error('Failed to start session:', error);
      alert('Failed to start session. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const stopSession = async () => {
    if (!sessionId) return;
    
    try {
      await fetch('http://localhost:4000/api/session/stop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      });
      
      setSessionId('');
      setSessionActive(false);
      setSelectedTemplate(null);
      setCandidateName('');
      
    } catch (error) {
      console.error('Failed to stop session:', error);
    }
  };

  if (!sessionActive) {
    return (
      <div className="App">
        <div className="welcome-screen">
          <h1>🚀 Skill Sandbox Environment v2.0</h1>
          <p>Enhanced browser-based coding environment with Docker integration</p>
          
          <div className="session-setup">
            <div className="input-group">
              <label htmlFor="candidateName">Your Name:</label>
              <input
                type="text"
                id="candidateName"
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                placeholder="Enter your name"
                className="name-input"
              />
            </div>
            
            <TemplateSelector
              selectedTemplate={selectedTemplate}
              onSelectTemplate={setSelectedTemplate}
            />
            
            <button
              className="start-button"
              onClick={() => startSession(selectedTemplate, candidateName || 'Anonymous')}
              disabled={loading}
            >
              {loading ? '🔄 Starting Session...' : '▶️ Start Coding Session'}
            </button>
          </div>
          
          <div className="features">
            <h3>✨ Enhanced Features:</h3>
            <ul>
              <li>🐳 Isolated Docker containers</li>
              <li>⚡ Real-time terminal with WebSocket</li>
              <li>📁 File explorer and management</li>
              <li>📊 Advanced session analytics</li>
              <li>🎯 Problem templates</li>
              <li>🔍 Auto-testing and verification</li>
            </ul>
          </div>
          
          <SessionManager />
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <SkillSandbox
        sessionId={sessionId}
        socket={socket}
        template={selectedTemplate}
        candidateName={candidateName}
        onStopSession={stopSession}
      />
    </div>
  );
}

export default App;
