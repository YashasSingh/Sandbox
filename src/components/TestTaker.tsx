import React, { useState, useEffect } from 'react';
import { Socket } from 'socket.io-client';
import Editor from '@monaco-editor/react';
import './TestTaker.css';

interface TestTakerProps {
  testLinkId: string;
  socket: Socket | null;
}

interface Template {
  id: string;
  name: string;
  description: string;
  language: string;
  files: Record<string, string>;
  instructions: string;
  testCommand?: string;
}

const TestTaker: React.FC<TestTakerProps> = ({ testLinkId, socket }) => {
  const [sessionId, setSessionId] = useState<string>('');
  const [template, setTemplate] = useState<Template | null>(null);
  const [testTakerName, setTestTakerName] = useState<string>('');
  const [timeLimit, setTimeLimit] = useState<number>(60);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [code, setCode] = useState<string>('');
  const [sessionStarted, setSessionStarted] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [testCompleted, setTestCompleted] = useState<boolean>(false);

  useEffect(() => {
    if (sessionStarted && timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleCompleteTest();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [sessionStarted, timeRemaining]);

  useEffect(() => {
    if (sessionId && socket) {
      socket.emit('session_join', sessionId);
    }
  }, [sessionId, socket]);

  const handleStartTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`http://localhost:4000/api/test/${testLinkId}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testTakerName })
      });

      const data = await response.json();

      if (data.success) {
        setSessionId(data.sessionId);
        setTimeLimit(data.timeLimit);
        setTimeRemaining(data.timeLimit * 60); // Convert to seconds
        
        // Fetch template data
        const templateResponse = await fetch(`http://localhost:4000/api/templates`);
        const templates = await templateResponse.json();
        const currentTemplate = templates.find((t: Template) => t.id === data.templateId);
        
        if (currentTemplate && currentTemplate.files) {
          setTemplate(currentTemplate);
          const mainFile = Object.keys(currentTemplate.files)[0];
          setCode(currentTemplate.files[mainFile] || '// Start coding here...');
        } else {
          setCode('// Start coding here...');
        }
        
        setSessionStarted(true);
      } else {
        alert(data.error || 'Failed to start test');
      }
    } catch (error) {
      alert('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCodeChange = (value: string | undefined) => {
    if (value !== undefined && sessionStarted && !testCompleted) {
      setCode(value);
      
      // Log the change
      logActivity('editor_change', { 
        content: value,
        length: value.length,
        lines: value.split('\n').length
      });

      // Real-time code sharing with admin
      if (socket) {
        socket.emit('code_change', {
          sessionId,
          code: value,
          action: { type: 'editor_change', timestamp: new Date() }
        });
      }
    }
  };

  const logActivity = (actionType: string, data: any) => {
    if (!sessionId) return;

    fetch('http://localhost:4000/api/session/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId,
        action: {
          type: actionType,
          data,
          timestamp: new Date()
        }
      })
    }).catch(console.error);
  };

  const handleCompleteTest = async () => {
    if (testCompleted) return;
    
    setTestCompleted(true);
    logActivity('test_completed', { finalCode: code, timeUsed: timeLimit * 60 - timeRemaining });
    
    // TODO: Submit final results
    alert('Test completed! Your responses have been saved.');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimeColor = () => {
    const percentage = (timeRemaining / (timeLimit * 60)) * 100;
    if (percentage > 50) return '#27ae60';
    if (percentage > 25) return '#f39c12';
    return '#e74c3c';
  };

  if (!sessionStarted) {
    return (
      <div className="test-taker-start">
        <div className="start-container">
          <div className="start-header">
            <h1>🎯 Coding Assessment</h1>
            <p>You're about to start a timed coding challenge</p>
          </div>

          <form onSubmit={handleStartTest} className="start-form">
            <div className="form-group">
              <label htmlFor="testTakerName">Your Name:</label>
              <input
                type="text"
                id="testTakerName"
                value={testTakerName}
                onChange={(e) => setTestTakerName(e.target.value)}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="test-info">
              <h3>📋 Test Information:</h3>
              <ul>
                <li>⏱️ Time Limit: {timeLimit} minutes</li>
                <li>👁️ Your activity will be monitored in real-time</li>
                <li>💾 Your code is saved automatically</li>
                <li>🚫 Do not refresh or close this tab</li>
              </ul>
            </div>

            <button type="submit" className="start-button" disabled={loading}>
              {loading ? '🔄 Starting Test...' : '▶️ Start Coding Assessment'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (testCompleted) {
    return (
      <div className="test-completed">
        <div className="completion-container">
          <h1>✅ Test Completed!</h1>
          <p>Thank you for completing the coding assessment.</p>
          <p>Your responses have been saved and will be reviewed.</p>
          <div className="completion-stats">
            <div className="stat">
              <span className="stat-label">Time Used:</span>
              <span className="stat-value">{formatTime(timeLimit * 60 - timeRemaining)}</span>
            </div>
            <div className="stat">
              <span className="stat-label">Code Lines:</span>
              <span className="stat-value">{code.split('\n').length}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="test-taker">
      <div className="test-header">
        <div className="test-info">
          <h1>📝 {template?.name || 'Coding Challenge'}</h1>
          <p className="candidate-name">👤 {testTakerName}</p>
        </div>
        
        <div className="test-controls">
          <div className="timer" style={{ color: getTimeColor() }}>
            ⏱️ {formatTime(timeRemaining)}
          </div>
          <button 
            className="complete-button"
            onClick={handleCompleteTest}
          >
            ✅ Complete Test
          </button>
        </div>
      </div>

      <div className="test-content">
        <div className="instructions-panel">
          <h3>📋 Instructions:</h3>
          <div className="instructions">
            {template?.instructions || 'Complete the coding challenge to the best of your ability.'}
          </div>
          {template?.testCommand && (
            <div className="test-command">
              <strong>🧪 Test Command:</strong> <code>{template.testCommand}</code>
            </div>
          )}
        </div>

        <div className="coding-panel">
          <div className="editor-header">
            <span>💻 Code Editor</span>
            <span className="editor-info">
              Lines: {code.split('\n').length} | Chars: {code.length}
            </span>
          </div>
          
          <Editor
            height="600px"
            defaultLanguage={template?.language || 'javascript'}
            value={code}
            onChange={handleCodeChange}
            theme="vs-dark"
            options={{
              fontSize: 14,
              minimap: { enabled: false },
              automaticLayout: true,
              wordWrap: 'on',
              lineNumbers: 'on'
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default TestTaker;
