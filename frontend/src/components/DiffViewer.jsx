import DiffRow from './DiffRow'
import StatsBar from './StatsBar'

export default function DiffViewer({ data, onReset }) {
  return (
    <div className="diff-viewer">
      <div className="diff-toolbar">
        <div className="diff-toolbar-left">
          <h2>Comparison Results</h2>
          <StatsBar stats={data.stats} />
        </div>
        <button className="reset-btn" onClick={onReset}>
          New Comparison
        </button>
      </div>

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

      <div className="diff-body">
        {data.sections.map((section, i) => (
          <DiffRow key={i} {...section} />
        ))}
      </div>
    </div>
  )
}
