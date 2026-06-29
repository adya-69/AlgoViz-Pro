import { useCallback, useRef, useState } from 'react'
import { ROWS, COLS, WALL } from '../../algorithms/pathfinding.js'

const key = (r, c) => `${r},${c}`

export function PathfindingGrid({
  grid,
  start,
  end,
  onToggleWall,
  onSetStart,
  onSetEnd,
  visited,
  pathHighlight = new Set(),
  current = null,
  readOnly = false,
  paintMode = 'wall',
}) {
  const [dragging, setDragging] = useState(false)
  const dragValue = useRef(null)

  const handleDown = (r, c) => (e) => {
    if (readOnly) return
    e.preventDefault()
    if (e.button === 2) {
      onToggleWall(r, c, 'remove')
      return
    }
    if (paintMode === 'start') {
      onSetStart(r, c)
      return
    }
    if (paintMode === 'end') {
      onSetEnd(r, c)
      return
    }
    setDragging(true)
    dragValue.current = e.button === 0 ? 1 : 0
    onToggleWall(r, c, e.button === 0 ? 'add' : 'remove')
  }

  const handleEnter = (r, c) => (e) => {
    if (readOnly || !dragging) return
    if (dragValue.current === 0) onToggleWall(r, c, 'remove')
    else onToggleWall(r, c, 'add')
  }

  const handleUp = useCallback(() => {
    setDragging(false)
  }, [])

  const colorFor = (r, c) => {
    if (r === start[0] && c === start[1]) return 'bg-emerald-500 ring-1 ring-white/40'
    if (r === end[0] && c === end[1]) return 'bg-rose-500 ring-1 ring-white/40'
    if (pathHighlight.has(key(r, c))) return 'bg-orange-400/95'
    if (current && r === current[0] && c === current[1]) return 'bg-amber-200/80'
    if (visited.has(key(r, c))) return 'bg-sky-200/50 dark:bg-sky-500/30'
    if (grid[r][c] === WALL) return 'bg-slate-900 dark:bg-black'
    return 'bg-white dark:bg-slate-100/90'
  }

  return (
    <div
      className="select-none"
      onMouseUp={handleUp}
      onMouseLeave={handleUp}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div
        className="inline-grid gap-0 rounded-lg border border-slate-600/50 p-1"
        style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: ROWS }, (_, r) =>
          Array.from({ length: COLS }, (_, c) => [r, c]),
        )
          .flat()
          .map(([r, c]) => (
            <button
              type="button"
              key={key(r, c)}
              onMouseDown={handleDown(r, c)}
              onMouseEnter={handleEnter(r, c)}
              onContextMenu={(e) => e.preventDefault()}
              className={`h-2.5 w-2.5 sm:h-3 sm:w-3 ${colorFor(
                r,
                c,
              )} focus:outline-none ${readOnly ? 'cursor-default' : 'cursor-pointer'} hover:ring-1 hover:ring-indigo-300/30`}
            />
          ))}
      </div>
    </div>
  )
}
