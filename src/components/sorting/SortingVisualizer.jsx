import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createSortingIterator } from '../../algorithms/sorting.js'
import { sleep } from '../../utils/sleep.js'

function barClass(i, action, fixed) {
  if (fixed.has(i)) return 'bg-emerald-500/90'
  if (action?.type === 'compare' && (i === action.i || i === action.j)) return 'bg-amber-300'
  if (action?.type === 'swap' && (i === action.i || i === action.j)) return 'bg-rose-500'
  if (action?.type === 'pivot' && i === action.i) return 'bg-fuchsia-400'
  if (action?.type === 'set' && i === action.i) return 'bg-cyan-400/80'
  return 'bg-indigo-500/90'
}

export function SortingVisualizer({ array, algorithm, speed, isRunning, isPaused, onRunningChange, onStats, resetKey }) {
  const [view, setView] = useState(() => array.slice())
  const [action, setAction] = useState({ type: 'idle' })
  const [fixed, setFixed] = useState(() => new Set())
  const abortRef = useRef(true)
  const pauseRef = useRef(false)
  const runningRef = useRef(false)
  const statsRef = useRef({ comparisons: 0, swaps: 0, t0: 0 })
  const speedRef = useRef(speed)
  const arrayRef = useRef(array)
  const algorithmRef = useRef(algorithm)
  const onRunningChangeRef = useRef(onRunningChange)
  const onStatsRef = useRef(onStats)

  useEffect(() => {
    speedRef.current = speed
  }, [speed])
  useEffect(() => {
    arrayRef.current = array
  }, [array])
  useEffect(() => {
    algorithmRef.current = algorithm
  }, [algorithm])
  useEffect(() => {
    onRunningChangeRef.current = onRunningChange
  }, [onRunningChange])
  useEffect(() => {
    onStatsRef.current = onStats
  }, [onStats])

  const runSort = useCallback(async () => {
    if (runningRef.current) return
    runningRef.current = true
    abortRef.current = false
    onRunningChangeRef.current(true)
    statsRef.current = { comparisons: 0, swaps: 0, t0: performance.now() }
    onStatsRef.current({ comparisons: 0, swaps: 0, elapsed: 0 })
    setFixed(new Set())
    const sortArray = arrayRef.current.slice()
    const it = createSortingIterator(algorithmRef.current, sortArray)
    try {
      for (;;) {
        while (pauseRef.current) {
          await sleep(50)
          if (abortRef.current) break
        }
        if (abortRef.current) break
        const { value, done } = await it.next()
        if (done) break
        if (!value) break
        const a = value.action
        if (a?.type === 'compare') statsRef.current.comparisons += 1
        if (a?.type === 'swap') statsRef.current.swaps += 1
        setView(value.array)
        setAction(a || { type: 'idle' })
        setFixed(new Set(value.fixed))
        onStatsRef.current({
          comparisons: statsRef.current.comparisons,
          swaps: statsRef.current.swaps,
          elapsed: performance.now() - statsRef.current.t0,
        })
        await sleep(speedRef.current)
      }
    } finally {
      runningRef.current = false
      onRunningChangeRef.current(false)
      onStatsRef.current({
        comparisons: statsRef.current.comparisons,
        swaps: statsRef.current.swaps,
        elapsed: performance.now() - statsRef.current.t0,
      })
    }
  }, [])

  useEffect(() => {
    pauseRef.current = isPaused
  }, [isPaused])

  useEffect(() => {
    if (!isRunning) return
    void runSort()
    return () => {
      abortRef.current = true
    }
  }, [isRunning, resetKey, runSort])

  useEffect(() => {
    if (!isRunning) {
      setView(arrayRef.current.slice())
      setAction({ type: 'idle' })
      setFixed(new Set())
    }
  }, [array, isRunning, resetKey])

  const maxV = view.length ? Math.max(...view) : 1

  return (
    <div className="w-full">
      <div
        className="flex h-64 items-end justify-center gap-px rounded-lg border border-slate-600/50 bg-slate-900/40 p-2 sm:h-80"
        style={{ minHeight: 240 }}
      >
        <AnimatePresence initial={false}>
          {view.map((v, i) => (
            <motion.div
              key={i}
              layout
              initial={false}
              animate={{ height: `${(v / maxV) * 100}%` }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className={`w-full max-w-[8px] min-w-0 flex-1 rounded-t ${barClass(i, action, fixed)} shadow`}
              style={{ minHeight: 4 }}
              title={String(v)}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}
