export default function StatsBar({ stats, activeFilter = 'all', onFilterChange }) {
  const totalChanges = stats.replace + stats.insert + stats.delete
  const handleClick = (filter) => {
    if (onFilterChange) onFilterChange(filter)
  }
  const barClass = `stats-bar${activeFilter && activeFilter !== 'all' ? ' filter-on' : ''}`
  const cls = (base, key) =>
    `stat ${base}${activeFilter === key ? ' is-active' : ''}`

  return (
    <div className={barClass}>
      <button
        type="button"
        className={cls('stat-all', 'all')}
        onClick={() => handleClick('all')}
      >
        <span className="stat-dot" />
        All {totalChanges}
      </button>
      <button
        type="button"
        className={cls('stat-replace', 'replace')}
        onClick={() => handleClick('replace')}
      >
        <span className="stat-dot" />
        {stats.replace} modified
      </button>
      <button
        type="button"
        className={cls('stat-insert', 'insert')}
        onClick={() => handleClick('insert')}
      >
        <span className="stat-dot" />
        {stats.insert} added
      </button>
      <button
        type="button"
        className={cls('stat-delete', 'delete')}
        onClick={() => handleClick('delete')}
      >
        <span className="stat-dot" />
        {stats.delete} removed
      </button>
    </div>
  )
}
