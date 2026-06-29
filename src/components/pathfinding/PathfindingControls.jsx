import { pathAlgos } from '../../algorithms/pathfinding.js'

const IDS = ['bfs', 'dfs', 'dijkstra', 'aStar']

export function PathfindingControls({
  algorithm,
  onAlgorithm,
  onSetStartMode,
  onSetEndMode,
  onClear,
  onMaze,
  onRun,
  onStop,
  isRunning,
  paintMode,
  disabled,
}) {
  const meta = pathAlgos[algorithm] || pathAlgos.bfs
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <label className="flex items-center gap-2">
          <span className="text-sm text-slate-300">Algorithm</span>
          <select
            value={algorithm}
            onChange={(e) => onAlgorithm(e.target.value)}
            disabled={disabled}
            className="rounded-lg border border-indigo-500/40 bg-slate-900/80 px-2 py-1.5 text-sm text-slate-100 dark:bg-slate-800"
          >
            {IDS.map((id) => (
              <option key={id} value={id}>
                {pathAlgos[id]?.name ?? id}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={onSetStartMode}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium ${paintMode === 'start' ? 'bg-emerald-600' : 'bg-slate-700'}`}
        >
          Set start
        </button>
        <button
          type="button"
          onClick={onSetEndMode}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium ${paintMode === 'end' ? 'bg-rose-600' : 'bg-slate-700'}`}
        >
          Set end
        </button>
        <button
          type="button"
          onClick={onClear}
          disabled={isRunning}
          className="rounded-lg bg-slate-600 px-3 py-1.5 text-sm"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={onMaze}
          disabled={isRunning}
          className="rounded-lg bg-violet-600 px-3 py-1.5 text-sm"
        >
          Maze
        </button>
        <button
          type="button"
          onClick={onRun}
          disabled={disabled}
          className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-medium"
        >
          Run
        </button>
        <button type="button" onClick={onStop} disabled={!isRunning} className="rounded-lg border border-slate-500 px-3 py-1.5 text-sm">
          Stop
        </button>
      </div>
      <div className="rounded-xl border border-slate-600/50 bg-slate-900/40 p-3 text-sm text-slate-300">
        <p className="font-semibold text-indigo-300">{meta.name}</p>
        <p className="mt-1">{meta.description}</p>
        <p className="mt-1 text-slate-400">
          Time: {meta.timeComplexity.worst} · Space: {meta.spaceComplexity}
        </p>
      </div>
    </div>
  )
}
