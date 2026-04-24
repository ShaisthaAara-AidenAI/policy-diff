import { useState } from 'react'
import '../styles/diff.css'

function TokenLine({ tokens, type }) {
  return (
    <div className="token-line">
      {tokens.map((tok, i) => (
        <span key={i}>
          {i > 0 && ' '}
          {tok.changed ? (
            <mark className={type === 'old' ? 'word-deleted' : 'word-added'}>
              {tok.text}
            </mark>
          ) : (
            tok.text
          )}
        </span>
      ))}
    </div>
  )
}

export default function DiffRow({ tag, old_lines, new_lines, old_tokens, new_tokens }) {
  const [expanded, setExpanded] = useState(false)

  if (tag === 'equal' && old_lines.length > 3 && !expanded) {
    return (
      <div className="diff-row collapsed-row" onClick={() => setExpanded(true)}>
        <div className="collapsed-equal" style={{ gridColumn: '1 / -1' }}>
          {old_lines.length} unchanged lines &mdash; click to expand
        </div>
      </div>
    )
  }

  let leftClass, rightClass
  switch (tag) {
    case 'equal':
      leftClass = 'diff-equal'
      rightClass = 'diff-equal'
      break
    case 'delete':
      leftClass = 'diff-delete'
      rightClass = 'diff-empty'
      break
    case 'insert':
      leftClass = 'diff-empty'
      rightClass = 'diff-insert'
      break
    case 'replace':
      leftClass = 'diff-replace-old'
      rightClass = 'diff-replace-new'
      break
    default:
      leftClass = ''
      rightClass = ''
  }

  return (
    <div className="diff-row">
      <div className={`diff-cell ${leftClass}`}>
        {tag === 'delete' && <span className="diff-badge badge-removed">Removed</span>}
        {tag === 'replace' && <span className="diff-badge badge-modified">Modified</span>}
        {tag === 'replace' && old_tokens
          ? <TokenLine tokens={old_tokens} type="old" />
          : old_lines.map((line, i) => <p key={i}>{line}</p>)
        }
      </div>
      <div className={`diff-cell ${rightClass}`}>
        {tag === 'insert' && <span className="diff-badge badge-added">Added</span>}
        {tag === 'replace' && <span className="diff-badge badge-modified">Modified</span>}
        {tag === 'replace' && new_tokens
          ? <TokenLine tokens={new_tokens} type="new" />
          : new_lines.map((line, i) => <p key={i}>{line}</p>)
        }
      </div>
    </div>
  )
}
