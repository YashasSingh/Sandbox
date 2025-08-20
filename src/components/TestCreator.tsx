import React, { useState, useEffect } from 'react';
import './TestCreator.css';

interface TestCreatorProps {
  adminId: string;
  onTestCreated: (testLink: any) => void;
}

interface Template {
  id: string;
  name: string;
  description: string;
  language: string;
  timeLimit: number;
}

const TestCreator: React.FC<TestCreatorProps> = ({ adminId, onTestCreated }) => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [testTakerName, setTestTakerName] = useState('');
  const [timeLimit, setTimeLimit] = useState<number>(60);
  const [loading, setLoading] = useState(false);
  const [createdLink, setCreatedLink] = useState<string>('');

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/templates');
      const data = await response.json();
      setTemplates(data);
    } catch (error) {
      console.error('Failed to fetch templates:', error);
    }
  };

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('http://localhost:4000/api/admin/create-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminId,
          templateId: selectedTemplate,
          testTakerName,
          timeLimit
        })
      });

      const data = await response.json();

      if (data.success) {
        setCreatedLink(data.testLink);
        onTestCreated({
          id: data.testLinkId,
          testLink: data.testLink,
          testTakerName,
          used: false,
          createdAt: new Date().toISOString()
        });
        
        // Reset form
        setTestTakerName('');
      } else {
        alert('Failed to create test: ' + data.error);
      }
    } catch (error) {
      alert('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Link copied to clipboard!');
  };

  const getLanguageIcon = (language: string) => {
    const icons: Record<string, string> = {
      javascript: '🟨',
      python: '🐍',
      java: '☕',
      typescript: '🔷'
    };
    return icons[language.toLowerCase()] || '📄';
  };

  return (
    <div className="test-creator">
      <div className="creator-header">
        <h2>➕ Create New Coding Assessment</h2>
        <p>Generate a secure test link for candidates</p>
      </div>

      <form onSubmit={handleCreateTest} className="creator-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="testTakerName">Candidate Name:</label>
            <input
              type="text"
              id="testTakerName"
              value={testTakerName}
              onChange={(e) => setTestTakerName(e.target.value)}
              placeholder="Enter candidate's name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="timeLimit">Time Limit (minutes):</label>
            <input
              type="number"
              id="timeLimit"
              value={timeLimit}
              onChange={(e) => setTimeLimit(Number(e.target.value))}
              min="15"
              max="180"
            />
          </div>
        </div>

        <div className="form-group template-selection">
          <label>Select Coding Challenge:</label>
          <div className="template-grid">
            {templates.map((template) => (
              <div
                key={template.id}
                className={`template-card ${selectedTemplate === template.id ? 'selected' : ''}`}
                onClick={() => setSelectedTemplate(template.id)}
              >
                <div className="template-icon">
                  {getLanguageIcon(template.language)}
                </div>
                <div className="template-info">
                  <h4>{template.name}</h4>
                  <p>{template.description}</p>
                  <div className="template-meta">
                    <span className="language">{template.language}</span>
                    <span className="duration">{template.timeLimit} min</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="create-button"
          disabled={loading || !selectedTemplate}
        >
          {loading ? '🔄 Creating...' : '🚀 Generate Test Link'}
        </button>
      </form>

      {createdLink && (
        <div className="created-link">
          <h3>✅ Test Link Generated!</h3>
          <div className="link-container">
            <input
              type="text"
              value={createdLink}
              readOnly
              className="link-input"
            />
            <button
              onClick={() => copyToClipboard(createdLink)}
              className="copy-button"
            >
              📋 Copy
            </button>
          </div>
          <div className="link-info">
            <p>🔗 Send this link to <strong>{testTakerName}</strong></p>
            <p>⏱️ Time limit: <strong>{timeLimit} minutes</strong></p>
            <p>📝 Template: <strong>{templates.find(t => t.id === selectedTemplate)?.name}</strong></p>
          </div>
        </div>
      )}
    </div>
  );
};

export default TestCreator;
