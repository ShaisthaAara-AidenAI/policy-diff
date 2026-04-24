import { useState } from 'react'
import UploadPanel from './components/UploadPanel'
import PdfDiffViewer from './components/PdfDiffViewer'
import './App.css'

function App() {
  const [diffResult, setDiffResult] = useState(null)
  const [files, setFiles] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [activeFilter, setActiveFilter] = useState('all')

  const handleUpload = async (oldFile, newFile) => {
    setIsLoading(true)
    setError(null)
    setFiles({ old: oldFile, new: newFile })

    const formData = new FormData()
    formData.append('old_pdf', oldFile)
    formData.append('new_pdf', newFile)

    try {
      const res = await fetch('/api/diff', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`)
      }

      const data = await res.json()
      setDiffResult(data)
    } catch (err) {
      setError(err.message)
      setFiles(null)
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setDiffResult(null)
    setFiles(null)
    setError(null)
    setActiveFilter('all')
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-logo">D</div>
        <span className="topbar-title">PolicyDiff</span>
        <span className="topbar-subtitle">v0.1 &middot; document comparison</span>
      </header>

      {!diffResult ? (
        <>
          <UploadPanel onUpload={handleUpload} isLoading={isLoading} />
          {error && <div className="error-msg">{error}</div>}
        </>
      ) : (
        <PdfDiffViewer
          data={diffResult}
          oldFile={files.old}
          newFile={files.new}
          onReset={handleReset}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
        />
      )}
    </div>
  )
}

export default App
