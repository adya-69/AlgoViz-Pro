import { useCallback, useState } from 'react'
import { knapsack01Steps, randomKnapsackInstance } from '../../algorithms/dp.js'
import { sleep } from '../../utils/sleep.js'

export function KnapsackVisualizer() {
  const [count, setCount] = useState(4)
  const [cap, setCap] = useState(10)
  const [weights, setWeights] = useState([2, 3, 4, 5])
  const [values, setValues] = useState([10, 20, 30, 40])
  const [table, setTable] = useState(null)
  const [cur, setCur] = useState({ i: -1, w: -1 })
  const [path, setPath] = useState(new Set())
  const [result, setResult] = useState(null)
  const [running, setRunning] = useState(false)
  const [speed, setSpeed] = useState(80)

  const regen = useCallback(() => {
    const c = Math.min(8, Math.max(1, count))
    const { weights: w, values: v, capacity } = randomKnapsackInstance(c, cap)
    setWeights(w)
    setValues(v)
    if (capacity !== cap) setCap(capacity)
  }, [count, cap])

  const run = useCallback(async () => {
    if (running) return
    setRunning(true)
    setResult(null)
    setPath(new Set())
    const c = count
    const w = Math.min(8, Math.max(1, c))
    const g = knapsack01Steps(w, cap, weights.slice(0, w), values.slice(0, w))
    setTable(Array.from({ length: w + 1 }, () => Array(cap + 1).fill(0)))
    for (const step of g) {
      if (step.type === 'cell') {
        setTable(step.table)
        setCur({ i: step.i, w: step.w })
        await sleep(speed)
      } else if (step.type === 'backtrack') {
        if (step.onPath) {
          setPath((prev) => {
            const n = new Set(prev)
            n.add(`${step.i},${step.w}`)
            return n
          })
        }
        setTable(step.table)
        await sleep(speed * 0.4)
      } else if (step.type === 'complete') {
        setResult(step)
        setCur({ i: w, w: cap })
        setTable(step.table)
      }
    }
    setRunning(false)
  }, [running, count, cap, weights, values, speed])

  const rows = Math.min(8, Math.max(1, count)) + 1
  const cols = cap + 1

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          Items (≤8)
          <input
            type="number"
            min={1}
            max={8}
            className="ml-1 w-16 rounded border border-slate-600 bg-slate-800 px-2 py-1"
            value={count}
            onChange={(e) => setCount(Number(e.target.value) || 1)}
            disabled={running}
          />
        </label>
        <label className="text-sm">
          Capacity
          <input
            type="number"
            min={1}
            max={30}
            className="ml-1 w-16 rounded border border-slate-600 bg-slate-800 px-2 py-1"
            value={cap}
            onChange={(e) => setCap(Number(e.target.value) || 1)}
            disabled={running}
          />
        </label>
        <label className="text-sm">
          Step ms: {speed}
          <input type="range" min={10} max={300} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="ml-1 w-32" />
        </label>
        <button type="button" onClick={regen} disabled={running} className="rounded-lg bg-slate-600 px-3 py-1.5 text-sm">
          Random items
        </button>
        <button type="button" onClick={run} disabled={running} className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-medium">
          {running ? 'Running…' : 'Animate DP'}
        </button>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-600/50 p-2">
        <p className="mb-1 text-sm text-slate-400">Weights: [{weights.map((w) => w).join(', ')}] · Values: [{values.map((v) => v).join(', ')}]</p>
        {table && (
          <div className="inline-block">
            {Array.from({ length: rows }, (_, i) => (
              <div key={i} className="flex gap-0.5">
                {Array.from({ length: cols }, (_, w) => {
                  const inPath = path.has(`${i},${w}`)
                  const active = i === cur.i && w === cur.w
                  return (
                    <div
                      key={w}
                      className={`flex h-8 w-9 items-center justify-center border text-xs font-mono ${
                        inPath ? 'border-emerald-400 bg-emerald-500/40' : active ? 'border-violet-400 bg-violet-500/20' : 'border-slate-600/40 bg-slate-800/50'
                      }`}
                    >
                      {table[i] ? table[i][w] : ''}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        )}
      </div>
      {result && (
        <div className="rounded-xl border border-emerald-500/30 bg-slate-900/40 p-3">
          <p className="font-semibold text-emerald-300">Optimal value: {result.totalValue}</p>
          <p className="text-sm text-slate-300">Total weight: {result.totalWeight} · Item indices: {result.selected.map((i) => i + 1).join(', ')} (1-based)</p>
        </div>
      )}
    </div>
  )
}
