import { useCallback, useRef, useState } from 'react'
import { PathfindingGrid } from '../components/pathfinding/PathfindingGrid.jsx'
import { PathfindingControls } from '../components/pathfinding/PathfindingControls.jsx'
import {
  ROWS,
  COLS,
  OPEN,
  WALL,
  generateMazeDepthFirst,
  getPathAlgorithmSteps,
  findOpenPlacement,
} from '../algorithms/pathfinding.js'
import { sleep } from '../utils/sleep.js'

const key = (r, c) => `${r},${c}`

function emptyGrid() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(OPEN))
}

export function PathfindingPage() {
  const [grid, setGrid] = useState(emptyGrid)
  const [start, setStart] = useState([0, 0])
  const [end, setEnd] = useState([ROWS - 1, COLS - 1])
  const [algorithm, setAlgorithm] = useState('bfs')
  const [visited, setVisited] = useState(new Set())
  const [pathSet, setPathSet] = useState(new Set())
  const [current, setCurrent] = useState(null)
  const [stats, setStats] = useState({ nodes: 0, pathLen: 0, ms: 0 })
  const [running, setRunning] = useState(false)
  const [paintMode, setPaintMode] = useState('wall')
  const abortRef = useRef(false)
  const speed = 12

  const onToggleWall = useCallback((r, c, mode) => {
    if (r === start[0] && c === start[1]) return
    if (r === end[0] && c === end[1]) return
    setGrid((g) => {
      const n = g.map((row) => row.slice())
      if (mode === 'remove' || mode === 'clear') n[r][c] = OPEN
      else n[r][c] = WALL
      return n
    })
  }, [start, end])

  const run = useCallback(async () => {
    if (running) return
    if (grid[start[0]][start[1]] === WALL || grid[end[0]][end[1]] === WALL) return
    setRunning(true)
    abortRef.current = false
    setVisited(new Set())
    setPathSet(new Set())
    setCurrent(null)
    const t0 = performance.now()
    const gen = getPathAlgorithmSteps(algorithm, grid, start, end)
    let lastNodes = 0
    for (const ev of gen) {
      if (abortRef.current) break
      if (ev.type === 'visit') {
        setCurrent([ev.r, ev.c])
        setVisited((v) => new Set([...v, key(ev.r, ev.c)]))
        lastNodes = ev.order ?? lastNodes
        await sleep(speed)
        setCurrent(null)
      } else if (ev.type === 'path') {
        setPathSet((p) => new Set([...p, key(ev.r, ev.c)]))
        await sleep(8)
      } else if (ev.type === 'complete') {
        const path = ev.path || []
        setStats({ nodes: ev.visitedCount ?? lastNodes, pathLen: path.length, ms: performance.now() - t0 })
      }
    }
    if (abortRef.current) {
      setStats((s) => ({ ...s, ms: performance.now() - t0 }))
    }
    setRunning(false)
  }, [algorithm, end, grid, running, start])

  const onStop = useCallback(() => {
    abortRef.current = true
  }, [])

  const onClear = useCallback(() => {
    setGrid(emptyGrid())
    setStart([0, 0])
    setEnd([ROWS - 1, COLS - 1])
    setVisited(new Set())
    setPathSet(new Set())
    setCurrent(null)
    setStats({ nodes: 0, pathLen: 0, ms: 0 })
  }, [])

  const onMaze = useCallback(() => {
    const m = generateMazeDepthFirst(ROWS, COLS)
    const { grid: g, start: s, end: e } = findOpenPlacement(m, [0, 0], [ROWS - 1, COLS - 1])
    setGrid(g)
    setStart(s)
    setEnd(e)
    setVisited(new Set())
    setPathSet(new Set())
  }, [])

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <h1 className="text-2xl font-bold text-indigo-600 dark:text-indigo-300">Pathfinding</h1>
      <PathfindingControls
        algorithm={algorithm}
        onAlgorithm={setAlgorithm}
        onSetStartMode={() => setPaintMode('start')}
        onSetEndMode={() => setPaintMode('end')}
        onClear={onClear}
        onMaze={onMaze}
        onRun={run}
        onStop={onStop}
        isRunning={running}
        paintMode={paintMode}
        disabled={running}
      />
      <p className="text-sm text-slate-500">
        Left-click: walls / place start-end when a mode is active. Right-click: erase. Drag to paint. Grid {ROWS}×{COLS}.
      </p>
      <div className="overflow-x-auto rounded-2xl border border-slate-600/50 bg-slate-800/20 p-4">
        <PathfindingGrid
          grid={grid}
          start={start}
          end={end}
          onToggleWall={onToggleWall}
          onSetStart={(r, c) => {
            if (grid[r][c] === WALL) return
            setStart([r, c])
            setPaintMode('wall')
          }}
          onSetEnd={(r, c) => {
            if (grid[r][c] === WALL) return
            setEnd([r, c])
            setPaintMode('wall')
          }}
          visited={visited}
          pathHighlight={pathSet}
          current={current}
          readOnly={running}
          paintMode={paintMode}
        />
      </div>
      <div className="grid grid-cols-3 gap-2 text-sm">
        <div className="rounded-lg bg-slate-900/50 p-2">Nodes visited: {stats.nodes}</div>
        <div className="rounded-lg bg-slate-900/50 p-2">Path length: {stats.pathLen}</div>
        <div className="rounded-lg bg-slate-900/50 p-2">Time (ms): {stats.ms ? stats.ms.toFixed(0) : '—'}</div>
      </div>
    </div>
  )
}
