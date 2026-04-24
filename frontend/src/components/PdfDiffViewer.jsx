import { useEffect, useState } from 'react'
import * as pdfjsLib from 'pdfjs-dist'
import PdfPage from './PdfPage'
import StatsBar from './StatsBar'
import '../styles/pdf-viewer.css'

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'

export default function PdfDiffViewer({ data, oldFile, newFile, onReset, activeFilter, onFilterChange }) {
  const [oldPdf, setOldPdf] = useState(null)
  const [newPdf, setNewPdf] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const [oldBuf, newBuf] = await Promise.all([
          oldFile.arrayBuffer(),
          newFile.arrayBuffer(),
        ])
        const [oldDoc, newDoc] = await Promise.all([
          pdfjsLib.getDocument({ data: oldBuf }).promise,
          pdfjsLib.getDocument({ data: newBuf }).promise,
        ])
        if (!cancelled) {
          setOldPdf(oldDoc)
          setNewPdf(newDoc)
          setLoading(false)
        }
      } catch (err) {
        console.error('PDF load error:', err)
        if (!cancelled) {
          setError(err.message || 'Failed to load PDFs')
          setLoading(false)
        }
      }
    }

    load()
    return () => { cancelled = true }
  }, [oldFile, newFile])

  return (
    <div className="diff-viewer">
      {/* Toolbar */}
      <div className="diff-toolbar">
        <div className="diff-toolbar-left">
          <h2>Comparison Results</h2>
          <StatsBar stats={data.stats} activeFilter={activeFilter} onFilterChange={onFilterChange} />
        </div>
        <div className="pdf-toolbar-right">
          <div className="pdf-legend">
            <span className="legend-item"><span className="legend-swatch swatch-delete" />Removed</span>
            <span className="legend-item"><span className="legend-swatch swatch-insert" />Added</span>
            <span className="legend-item"><span className="legend-swatch swatch-replace" />Modified</span>
          </div>
          <button className="reset-btn" onClick={onReset}>
            New Comparison
          </button>
        </div>
      </div>

      {/* Column headers */}
      <div className="diff-columns-header">
        <div className="diff-col-label old-label">
          <span className="col-tag">Old</span>
          {data.old_doc.name}
          <span style={{ opacity: 0.5, marginLeft: 'auto' }}>
            {data.old_doc.page_count} pg
          </span>
        </div>
        <div className="diff-col-label new-label">
          <span className="col-tag">New</span>
          {data.new_doc.name}
          <span style={{ opacity: 0.5, marginLeft: 'auto' }}>
            {data.new_doc.page_count} pg
          </span>
        </div>
      </div>

      {/* PDF pages */}
      {error ? (
        <div className="pdf-error">
          Failed to render PDFs: {error}
        </div>
      ) : loading ? (
        <div className="pdf-loading">
          <span className="btn-spinner" />
          Rendering PDFs...
        </div>
      ) : (
        <div className="pdf-diff-body">
          <div className="pdf-column">
            {Array.from({ length: oldPdf.numPages }, (_, i) => (
              <PdfPage
                key={i}
                pdfDoc={oldPdf}
                pageNum={i + 1}
                highlights={data.old_highlights[String(i)] || []}
                pageDims={data.old_doc.page_dims[i]}
                activeFilter={activeFilter}
              />
            ))}
          </div>
          <div className="pdf-column">
            {Array.from({ length: newPdf.numPages }, (_, i) => (
              <PdfPage
                key={i}
                pdfDoc={newPdf}
                pageNum={i + 1}
                highlights={data.new_highlights[String(i)] || []}
                pageDims={data.new_doc.page_dims[i]}
                activeFilter={activeFilter}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
