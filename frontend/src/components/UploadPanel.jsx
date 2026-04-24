import { useState, useRef } from 'react'

const FileIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
  </svg>
)

const ArrowIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
)

export default function UploadPanel({ onUpload, isLoading }) {
  const oldRef = useRef(null)
  const newRef = useRef(null)
  const [oldName, setOldName] = useState(null)
  const [newName, setNewName] = useState(null)

  const handleSubmit = (e) => {
    e.preventDefault()
    const oldFile = oldRef.current?.files[0]
    const newFile = newRef.current?.files[0]
    if (oldFile && newFile) {
      onUpload(oldFile, newFile)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="upload-panel">
      <div className="upload-hero">
        <h1>Compare your <span style={{ color: 'var(--blue-500)' }}>policies</span></h1>
        <p>Upload two versions of a document to see exactly what changed, word by word.</p>
      </div>

      <div className="upload-fields">
        <label className={`upload-field${oldName ? ' has-file' : ''}`}>
          <div className="upload-icon"><FileIcon /></div>
          <span className="upload-label">Original</span>
          <span className="upload-hint">Drop PDF or click to browse</span>
          <input
            ref={oldRef}
            type="file"
            accept=".pdf"
            required
            onChange={(e) => setOldName(e.target.files[0]?.name || null)}
          />
          {oldName && <span className="upload-filename">{oldName}</span>}
        </label>

        <div className="upload-divider"><ArrowIcon /></div>

        <label className={`upload-field${newName ? ' has-file' : ''}`}>
          <div className="upload-icon"><FileIcon /></div>
          <span className="upload-label">Revised</span>
          <span className="upload-hint">Drop PDF or click to browse</span>
          <input
            ref={newRef}
            type="file"
            accept=".pdf"
            required
            onChange={(e) => setNewName(e.target.files[0]?.name || null)}
          />
          {newName && <span className="upload-filename">{newName}</span>}
        </label>
      </div>

      <button type="submit" className="compare-btn" disabled={isLoading}>
        {isLoading && <span className="btn-spinner" />}
        {isLoading ? 'Analyzing...' : 'Run Comparison'}
      </button>
    </form>
  )
}
