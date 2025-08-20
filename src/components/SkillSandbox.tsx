import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { WebLinksAddon } from '@xterm/addon-web-links';
import { Socket } from 'socket.io-client';
import FileExplorer from './FileExplorer';
import SessionInfo from './SessionInfo';
import '@xterm/xterm/css/xterm.css';
import './SkillSandbox.css';

interface Template {
  id: string;
  name: string;
  description: string;
  language: string;
  timeLimit: number;
  testCommand?: string;
}

interface SkillSandboxProps {
  sessionId: string;
  socket: Socket | null;
  template: Template | null;
  candidateName: string;
  onStopSession: () => void;
}

const SkillSandbox: React.FC<SkillSandboxProps> = ({
  sessionId,
  socket,
  template,
  candidateName,
  onStopSession
}) => {
  const [code, setCode] = useState('// Welcome to Enhanced Skill Sandbox v2.0\n// Your isolated Docker environment is ready!\nconsole.log("Hello World!");');
  const [activeTab, setActiveTab] = useState<'editor' | 'terminal' | 'files'>('editor');
  const [files, setFiles] = useState<string[]>([]);
  const [currentFile, setCurrentFile] = useState<string>('main.js');
  const [sessionTime, setSessionTime] = useState<number>(0);
  const [keystrokes, setKeystrokes] = useState<number>(0);
  
  const terminalRef = useRef<HTMLDivElement>(null);
  const terminal = useRef<Terminal | null>(null);
  const fitAddon = useRef<FitAddon | null>(null);
  const sessionStartTime = useRef<Date>(new Date());

  useEffect(() => {
    // Initialize terminal
    if (terminalRef.current && !terminal.current) {
      terminal.current = new Terminal({
        cursorBlink: true,
        fontSize: 14,
        fontFamily: 'Consolas, Monaco, "Courier New", monospace',
        theme: {
          background: '#1e1e1e',
          foreground: '#d4d4d4'
        }
      });
      
      fitAddon.current = new FitAddon();
      terminal.current.loadAddon(fitAddon.current);
      terminal.current.loadAddon(new WebLinksAddon());
      
      terminal.current.open(terminalRef.current);
      fitAddon.current.fit();
      
      terminal.current.writeln('🚀 Enhanced Skill Sandbox Terminal v2.0');
      terminal.current.writeln('🐳 Docker container initialized');
      terminal.current.writeln('💡 Type commands to interact with your isolated environment');
      terminal.current.writeln('');
      terminal.current.write('$ ');

      // Handle terminal input
      terminal.current.onKey(({ key, domEvent }) => {
        if (socket && domEvent.key === 'Enter') {
          const command = terminal.current!.getSelection();
          socket.emit('terminal-input', { sessionId, input: command });
          logActivity('terminal_command', { command });
        }
      });
    }

    // Listen for terminal output via WebSocket
    if (socket) {
      socket.on('terminal-output', (output: string) => {
        if (terminal.current) {
          terminal.current.write(output);
        }
      });
    }

    return () => {
      if (terminal.current) {
        terminal.current.dispose();
      }
      if (socket) {
        socket.off('terminal-output');
      }
    };
  }, [socket, sessionId]);

  useEffect(() => {
    // Update session timer
    const timer = setInterval(() => {
      setSessionTime(Math.floor((new Date().getTime() - sessionStartTime.current.getTime()) / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Load files list
    fetchFiles();
  }, [sessionId]);

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      setCode(value);
      setKeystrokes(prev => prev + 1);
      logActivity('editor_change', { 
        file: currentFile,
        content: value,
        length: value.length,
        lines: value.split('\n').length
      });
    }
  };

  const logActivity = (action: string, data: any) => {
    if (sessionId) {
      fetch('http://localhost:4000/api/session/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          action: { type: action, data, timestamp: new Date() }
        })
      }).catch(console.error);
    }
  };

  const fetchFiles = async () => {
    try {
      const response = await fetch(`http://localhost:4000/api/session/${sessionId}/files`);
      const data = await response.json();
      setFiles(data.files || []);
    } catch (error) {
      console.error('Failed to fetch files:', error);
    }
  };

  const loadFile = async (filePath: string) => {
    try {
      const response = await fetch(`http://localhost:4000/api/session/${sessionId}/file/${filePath}`);
      const data = await response.json();
      setCode(data.content);
      setCurrentFile(filePath);
      logActivity('file_opened', { filePath });
    } catch (error) {
      console.error('Failed to load file:', error);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const runTests = async () => {
    if (template && template.testCommand) {
      if (socket) {
        socket.emit('terminal-input', { sessionId, input: template.testCommand });
        logActivity('test_run', { command: template.testCommand });
      }
    }
  };

  return (
    <div className="skill-sandbox enhanced">
      <div className="sandbox-header">
        <div className="session-title">
          <h2>🚀 Skill Sandbox - {candidateName}</h2>
          <div className="session-badges">
            {template && <span className="template-badge">{template.name}</span>}
            <span className="time-badge">⏱️ {formatTime(sessionTime)}</span>
            <span className="keystrokes-badge">⌨️ {keystrokes}</span>
          </div>
        </div>
        
        <div className="session-controls">
          {template && (
            <button className="test-button" onClick={runTests}>
              🧪 Run Tests
            </button>
          )}
          <button className="stop-button" onClick={onStopSession}>
            ⏹️ End Session
          </button>
        </div>
      </div>

      <div className="sandbox-nav">
        <div className="tab-buttons">
          <button 
            className={activeTab === 'editor' ? 'active' : ''}
            onClick={() => setActiveTab('editor')}
          >
            📝 Code Editor
          </button>
          <button 
            className={activeTab === 'terminal' ? 'active' : ''}
            onClick={() => setActiveTab('terminal')}
          >
            💻 Terminal
          </button>
          <button 
            className={activeTab === 'files' ? 'active' : ''}
            onClick={() => setActiveTab('files')}
          >
            📁 Files
          </button>
        </div>
      </div>
      
      <div className="sandbox-content">
        {activeTab === 'editor' && (
          <div className="editor-container">
            <div className="editor-header">
              <span className="current-file">📄 {currentFile}</span>
              <div className="editor-stats">
                Lines: {code.split('\n').length} | Chars: {code.length}
              </div>
            </div>
            <Editor
              height="calc(100vh - 200px)"
              defaultLanguage={template?.language || "javascript"}
              value={code}
              onChange={handleEditorChange}
              theme="vs-dark"
              options={{
                fontSize: 14,
                minimap: { enabled: true },
                automaticLayout: true,
                wordWrap: 'on',
                lineNumbers: 'on',
                folding: true
              }}
            />
          </div>
        )}
        
        {activeTab === 'terminal' && (
          <div className="terminal-container enhanced">
            <div className="terminal-header">
              <span>🐳 Docker Container Terminal</span>
              <button 
                className="clear-terminal"
                onClick={() => terminal.current?.clear()}
              >
                🗑️ Clear
              </button>
            </div>
            <div ref={terminalRef} className="terminal-content" />
          </div>
        )}

        {activeTab === 'files' && (
          <FileExplorer
            files={files}
            onFileSelect={loadFile}
            onRefresh={fetchFiles}
            currentFile={currentFile}
          />
        )}
      </div>

      <SessionInfo
        sessionId={sessionId}
        template={template}
        sessionTime={sessionTime}
        keystrokes={keystrokes}
      />
    </div>
  );
};

export default SkillSandbox;
