import React, { useState, useEffect } from 'react';
import './TemplateSelector.css';

interface Template {
  id: string;
  name: string;
  description: string;
  language: string;
  timeLimit: number;
}

interface TemplateSelectorProps {
  selectedTemplate: Template | null;
  onSelectTemplate: (template: Template | null) => void;
}

const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  selectedTemplate,
  onSelectTemplate
}) => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:4000/api/templates');
      const data = await response.json();
      setTemplates(data);
    } catch (error) {
      console.error('Failed to fetch templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLanguageIcon = (language: string) => {
    const icons: Record<string, string> = {
      javascript: '🟨',
      python: '🐍',
      java: '☕',
      typescript: '🔷',
      go: '🐹',
      rust: '🦀',
      cpp: '⚙️'
    };
    return icons[language.toLowerCase()] || '📄';
  };

  return (
    <div className="template-selector">
      <h3>🎯 Choose a Coding Challenge</h3>
      
      {loading ? (
        <div className="loading">Loading templates...</div>
      ) : (
        <div className="template-grid">
          <div
            className={`template-card ${selectedTemplate === null ? 'selected' : ''}`}
            onClick={() => onSelectTemplate(null)}
          >
            <div className="template-header">
              <span className="template-icon">🆓</span>
              <h4>Free Coding</h4>
            </div>
            <p>Start with an empty environment and code freely</p>
            <div className="template-meta">
              <span className="language-tag">Any Language</span>
              <span className="time-tag">No Limit</span>
            </div>
          </div>
          
          {templates.map((template) => (
            <div
              key={template.id}
              className={`template-card ${selectedTemplate?.id === template.id ? 'selected' : ''}`}
              onClick={() => onSelectTemplate(template)}
            >
              <div className="template-header">
                <span className="template-icon">{getLanguageIcon(template.language)}</span>
                <h4>{template.name}</h4>
              </div>
              <p>{template.description}</p>
              <div className="template-meta">
                <span className="language-tag">{template.language}</span>
                <span className="time-tag">{template.timeLimit} min</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TemplateSelector;
