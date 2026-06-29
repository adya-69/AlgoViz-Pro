import { getSortingMeta } from '../../algorithms/sorting.js'

const ALGOS = [
  { id: 'bubble', label: 'Bubble' },
  { id: 'selection', label: 'Selection' },
  { id: 'insertion', label: 'Insertion' },
  { id: 'merge', label: 'Merge' },
  { id: 'quick', label: 'Quick' },
  { id: 'heap', label: 'Heap' },
]

export function SortingControls({
  algorithm,
  onAlgorithm,
  arraySize,
  onArraySize,
  speed,
  onSpeed,
  onRandom,
  onStart,
  onPause,
  onReset,
  isRunning,
  isPaused,
  disabled,
}) {
  const meta = getSortingMeta(algorithm)
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Algorithm</span>
          <select
            value={algorithm}
            onChange={(e) => onAlgorithm(e.target.value)}
            disabled={disabled}
            className="w-full rounded-lg border border-indigo-500/40 bg-white px-3 py-2 text-slate-900 shadow-inner outline-none transition focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 dark:bg-slate-800/80 dark:text-slate-100"
          >
            {ALGOS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Array size: {arraySize}</span>
          <input
            type="range"
            min={10}
            max={200}
            value={arraySize}
            onChange={(e) => onArraySize(Number(e.target.value))}
            disabled={disabled}
            className="w-full accent-indigo-500"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Speed: {speed}ms</span>
          <input
            type="range"
            min={1}
            max={100}
            value={speed}
            onChange={(e) => onSpeed(Number(e.target.value))}
            className="w-full accent-violet-500"
          />
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onRandom}
          disabled={disabled}
          className="rounded-lg bg-slate-700/80 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-600 disabled:opacity-50"
        >
          Random array
        </button>
        <button
          type="button"
          onClick={onStart}
          disabled={disabled && isRunning && !isPaused}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow transition hover:bg-indigo-500 disabled:opacity-50"
        >
          {isPaused ? 'Resume' : 'Start'}
        </button>
        <button
          type="button"
          onClick={onPause}
          disabled={!isRunning}
          className="rounded-lg bg-amber-600/90 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-500 disabled:opacity-50"
        >
          Pause
        </button>
        <button
          type="button"
          onClick={onReset}
          className="rounded-lg border border-slate-500/50 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-200/80 dark:text-slate-200 dark:hover:bg-slate-700/50"
        >
          Reset
        </button>
      </div>
      {meta && (
        <div className="rounded-xl border border-indigo-500/30 bg-slate-100/80 p-4 shadow-lg dark:from-slate-900/90 dark:bg-gradient-to-br dark:to-slate-800/80">
          <h3 className="text-lg font-semibold text-indigo-600 dark:text-indigo-300">{meta.name}</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{meta.description}</p>
          <div className="mt-2 grid gap-1 text-sm text-slate-500 dark:text-slate-400 sm:grid-cols-2">
            <p>
              Time: best <span className="text-slate-800 dark:text-slate-200">{meta.timeComplexity.best}</span> · avg{' '}
              <span className="text-slate-800 dark:text-slate-200">{meta.timeComplexity.avg}</span> · worst{' '}
              <span className="text-slate-800 dark:text-slate-200">{meta.timeComplexity.worst}</span>
            </p>
            <p>
              Space: <span className="text-slate-800 dark:text-slate-200">{meta.spaceComplexity}</span>
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export { ALGOS }
