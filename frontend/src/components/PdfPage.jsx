import { useEffect, useRef, useState } from 'react'

export default function PdfPage({ pdfDoc, pageNum, highlights, pageDims, activeFilter = 'all' }) {
  const canvasRef = useRef(null)
  const [rendered, setRendered] = useState(false)
  const [viewportDims, setViewportDims] = useState(null)
  const RENDER_SCALE = 2 // render at 2x for crisp text

  useEffect(() => {
    let cancelled = false
    let renderTask = null

    async function run() {
      const page = await pdfDoc.getPage(pageNum)
      if (cancelled) return
      const viewport = page.getViewport({ scale: RENDER_SCALE })
      const rawViewport = page.getViewport({ scale: 1 })
      const canvas = canvasRef.current
      if (!canvas) return
      canvas.width = viewport.width
      canvas.height = viewport.height
      renderTask = page.render({ canvasContext: canvas.getContext('2d'), viewport })
      try {
        await renderTask.promise
      } catch (e) {
        if (e && e.name === 'RenderingCancelledException') return
        throw e
      }
      if (!cancelled) {
        setViewportDims({ width: rawViewport.width, height: rawViewport.height })
        setRendered(true)
      }
    }

    setRendered(false)
    run()
    return () => {
      cancelled = true
      if (renderTask) renderTask.cancel()
    }
  }, [pdfDoc, pageNum])

  // Prefer backend-provided dims (points from pdfplumber) but fall back to pdf.js
  // viewport dims so we never fail to render highlights due to a size mismatch.
  const dims = pageDims || viewportDims

  const visibleHighlights =
    activeFilter === 'all'
      ? highlights
      : (highlights || []).filter((h) => h.type === activeFilter)

  return (
    <div className="pdf-page">
      <div className="pdf-page-num">Page {pageNum}</div>
      <div className="pdf-page-container">
        <canvas ref={canvasRef} style={{ width: '100%', height: 'auto', display: 'block' }} />
        {rendered && visibleHighlights && dims && (
          <div className="highlight-layer">
            {visibleHighlights.map((h, i) => (
              <div
                key={i}
                className={`hl hl-${h.type}`}
                style={{
                  left: `${(h.x0 / dims.width) * 100}%`,
                  top: `${(h.top / dims.height) * 100}%`,
                  width: `${((h.x1 - h.x0) / dims.width) * 100}%`,
                  height: `${((h.bottom - h.top) / dims.height) * 100}%`,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
