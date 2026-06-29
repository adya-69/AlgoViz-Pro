import { useCallback, useState } from 'react'
import { SortingControls } from '../components/sorting/SortingControls.jsx'
import { SortingVisualizer } from '../components/sorting/SortingVisualizer.jsx'
import { randomArray } from '../utils/complexity.js'

export function SortingPage() {
  const [algorithm, setAlgorithm] = useState('merge')
  const [arraySize, setArraySize] = useState(50)
  const [speed, setSpeed] = useState(20)
  const [array, setArray] = useState(() => randomArray(50))
  const [isAnimating, setIsAnimating] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [stats, setStats] = useState({ comparisons: 0, swaps: 0, elapsed: 0 })
  const [resetKey, setResetKey] = useState(0)

  const onArraySize = useCallback((n) => {
    setArraySize(n)
  }, [])

  const applyRandom = useCallback(() => {
    setIsAnimating(false)
    setArray(randomArray(arraySize))
    setStats({ comparisons: 0, swaps: 0, elapsed: 0 })
    setResetKey((k) => k + 1)
  }, [arraySize])

  const onStart = useCallback(() => {
    if (isAnimating) {
      setIsPaused(false)
      return
    }
    setIsPaused(false)
    setIsAnimating(true)
  }, [isAnimating])

  const onPause = useCallback(() => {
    if (isAnimating) setIsPaused(true)
  }, [isAnimating])

  const onReset = useCallback(() => {
    setIsAnimating(false)
    setIsPaused(false)
    setArray(randomArray(arraySize))
    setStats({ comparisons: 0, swaps: 0, elapsed: 0 })
    setResetKey((k) => k + 1)
  }, [arraySize])

  const onRunningChange = useCallback((r) => {
    setIsAnimating(r)
    if (!r) setIsPaused(false)
  }, [])

  const onStats = useCallback((s) => setStats(s), [])

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <h1 className="text-2xl font-bold text-indigo-600 dark:text-indigo-300">Sorting visualizer</h1>
      <SortingControls
        algorithm={algorithm}
        onAlgorithm={setAlgorithm}
        arraySize={arraySize}
        onArraySize={(n) => {
          onArraySize(n)
        }}
        speed={speed}
        onSpeed={setSpeed}
        onRandom={applyRandom}
        onStart={onStart}
        onPause={onPause}
        onReset={onReset}
        isRunning={isAnimating}
        isPaused={isPaused}
        disabled={isAnimating && !isPaused}
      />
      <p className="text-sm text-slate-500">Tip: after changing size, use Random array to fill it.</p>
      <div className="grid gap-4 rounded-2xl border border-slate-600/50 bg-slate-800/20 p-4 dark:bg-slate-900/20">
        <SortingVisualizer
          key={resetKey}
          array={array}
          algorithm={algorithm}
          speed={speed}
          isRunning={isAnimating}
          isPaused={isPaused}
          onRunningChange={onRunningChange}
          onStats={onStats}
          resetKey={resetKey}
        />
        <div className="grid grid-cols-3 gap-2 text-sm">
          <div className="rounded-lg bg-slate-900/50 p-2">
            <div className="text-slate-500">Comparisons</div>
            <div className="text-lg font-semibold text-amber-200">{stats.comparisons}</div>
          </div>
          <div className="rounded-lg bg-slate-900/50 p-2">
            <div className="text-slate-500">Swaps</div>
            <div className="text-lg font-semibold text-rose-200">{stats.swaps}</div>
          </div>
          <div className="rounded-lg bg-slate-900/50 p-2">
            <div className="text-slate-500">Time (ms)</div>
            <div className="text-lg font-semibold text-emerald-200">{stats.elapsed ? stats.elapsed.toFixed(0) : 0}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
