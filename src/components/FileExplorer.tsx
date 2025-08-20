import React from 'react';
import './FileExplorer.css';

interface FileExplorerProps {
  files: string[];
  onFileSelect: (filePath: string) => void;
  onRefresh: () => void;
  currentFile: string;
}

const FileExplorer: React.FC<FileExplorerProps> = ({
  files,
  onFileSelect,
  onRefresh,
  currentFile
}) => {
  return (
    <div className="file-explorer">
      <div className="file-explorer-header">
        <h3>📁 Project Files</h3>
        <button className="refresh-button" onClick={onRefresh}>
          🔄 Refresh
        </button>
      </div>
      
      <div className="file-list">
        {files.length === 0 ? (
          <div className="no-files">No files found</div>
        ) : (
          files.map((file, index) => (
            <div
              key={index}
              className={`file-item ${file === currentFile ? 'active' : ''}`}
              onClick={() => onFileSelect(file)}
            >
              <span className="file-icon">📄</span>
              <span className="file-name">{file}</span>
            </div>
          ))
        )}
      </div>
      
      <div className="file-actions">
        <button className="create-file-button">
          ➕ New File
        </button>
      </div>
    </div>
  );
};

export default FileExplorer;
