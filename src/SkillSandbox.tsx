import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { WebLinksAddon } from '@xterm/addon-web-links';
import '@xterm/xterm/css/xterm.css';
import './SkillSandbox.css';

interface SkillSandboxProps {
  sessionId?: string;
}

const SkillSandbox: React.FC<SkillSandboxProps> = ({ sessionId }) => {
  const [code, setCode] = useState('// Welcome to Skill Sandbox\nconsole.log("Hello World!");');
  const [activeTab, setActiveTab] = useState<'editor' | 'terminal'>('editor');
  const terminalRef = useRef<HTMLDivElement>(null);
  const terminal = useRef<Terminal | null>(null);
  const fitAddon = useRef<FitAddon | null>(null);

  useEffect(() => {
    if (terminalRef.current && !terminal.current) {
      terminal.current = new Terminal({
        cursorBlink: true,
        fontSize: 14,
        fontFamily: 'Consolas, Monaco, "Courier New", monospace',
      });
      
      fitAddon.current = new FitAddon();
      terminal.current.loadAddon(fitAddon.current);
      terminal.current.loadAddon(new WebLinksAddon());
      
      terminal.current.open(terminalRef.current);
      fitAddon.current.fit();
      
      terminal.current.writeln('Welcome to Skill Sandbox Terminal');
      terminal.current.writeln('$ ');
    }

    return () => {
      if (terminal.current) {
        terminal.current.dispose();
      }
    };
  }, []);

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      setCode(value);
      // Log keystroke activity
      logActivity('editor_change', { content: value });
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

  return (
    <div className="skill-sandbox">
      <div className="sandbox-header">
        <h2>Skill Sandbox Environment</h2>
        <div className="tab-buttons">
          <button 
            className={activeTab === 'editor' ? 'active' : ''}
            onClick={() => setActiveTab('editor')}
          >
            Code Editor
          </button>
          <button 
            className={activeTab === 'terminal' ? 'active' : ''}
            onClick={() => setActiveTab('terminal')}
          >
            Terminal
          </button>
        </div>
      </div>
      
      <div className="sandbox-content">
        {activeTab === 'editor' && (
          <div className="editor-container">
            <Editor
              height="500px"
              defaultLanguage="javascript"
              value={code}
              onChange={handleEditorChange}
              theme="vs-dark"
              options={{
                fontSize: 14,
                minimap: { enabled: false },
                automaticLayout: true,
              }}
            />
          </div>
        )}
        
        {activeTab === 'terminal' && (
          <div className="terminal-container">
            <div ref={terminalRef} style={{ height: '500px' }} />
          </div>
        )}
      </div>
    </div>
  );
};

export default SkillSandbox;
