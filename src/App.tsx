import React, { useState, useRef } from 'react';
import { PPTViewer } from './PPTViewer';
import './App.css';

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.name.endsWith('.pptx')) {
      setFile(droppedFile);
    } else {
      alert('Please upload a .pptx file');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <h1 className="logo">Slide<span className="text-gradient">View</span></h1>
          <p className="subtitle">Pixel-perfect PowerPoint viewer right in your browser</p>
        </div>
        
        {file && (
          <button className="reset-btn" onClick={() => setFile(null)}>
            Upload New File
          </button>
        )}
      </header>

      <main className="app-main">
        {!file ? (
          <div 
            className={`upload-zone ${isDragging ? 'dragging' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              accept=".pptx" 
              ref={fileInputRef}
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            
            <div className="upload-content">
              <div className="upload-icon-wrapper">
                <svg className="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
              </div>
              <h2 className="upload-title">Drop your PPTX here</h2>
              <p className="upload-desc">or click to browse from your computer</p>
              
              <div className="features-list">
                <div className="feature">
                  <span className="feature-icon">✨</span>
                  <span>Accurate Fonts</span>
                </div>
                <div className="feature">
                  <span className="feature-icon">📐</span>
                  <span>Perfect Scaling</span>
                </div>
                <div className="feature">
                  <span className="feature-icon">🎨</span>
                  <span>Theme Support</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="viewer-wrapper glass-panel">
            <PPTViewer file={file} />
          </div>
        )}
      </main>
      
      <div className="background-decorations">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
      </div>
    </div>
  );
}

export default App;
