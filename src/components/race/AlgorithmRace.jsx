import { useCallback, useState } from 'react'
import { motion } from 'framer-motion'
import { Trophy } from 'lucide-react'
import { sortingGenerators, sortingMetas } from '../../algorithms/sorting.js'
import { sleep } from '../../utils/sleep.js'

const ID_LIST = Object.keys(sortingMetas)

export function AlgorithmRace() {
  const [selected, setSelected] = useState(['merge', 'quick', 'heap'].slice(0, 2))
  const [size, setSize] = useState(30)
  const [speed, setSpeed] = useState(8)
  const [racing, setRacing] = useState(false)
  const [bars, setBars] = useState(() => ({}))
  const [progress, setProgress] = useState({})
  const [times, setTimes] = useState({})
  const [done, setDone] = useState({})
  const [baseArray, setBaseArray] = useState(null)

  const toggleAlgo = (id) => {
    if (racing) return
    setSelected((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev
        return prev.filter((x) => x !== id)
      }
      if (prev.length >= 3) return prev
      return [...prev, id]
    })
  }

  const randomArray = (n) => Array.from({ length: n }, () => 10 + Math.floor(Math.random() * 200))

  const go = useCallback(async () => {
    if (racing) return
    if (selected.length < 2) return
    setRacing(true)
    setTimes({})
    setDone({})
    const arr = randomArray(size)
    setBaseArray(arr)
    const initBars = Object.fromEntries(selected.map((id) => [id, arr.slice()]))
    setBars(initBars)
    const nextDone = () => ({}) // not used
    setProgress(
      Object.fromEntries(
        selected.map((id) => [
          id,
          { p: 0, steps: 0, state: { action: { type: 'idle' }, fixed: new Set() } },
        ]),
      ),
    )
    const iterMap = Object.fromEntries(
      selected.map((id) => {
        const gen = sortingGenerators[id](arr.slice())
        return [id, gen]
      }),
    )
    const started = performance.now()
    const maxStepsEst = size * size * 4
    const active = new Set(selected)
    while (active.size) {
      await sleep(speed)
      for (const id of selected) {
        if (!active.has(id)) continue
        const { value, done: fin } = iterMap[id].next()
        if (fin) {
          const elapsed = performance.now() - started
          active.delete(id)
          setDone((d) => ({ ...d, [id]: true }))
          setTimes((t) => ({ ...t, [id]: elapsed }))
          setProgress((p) => ({ ...p, [id]: { ...p[id], p: 100 } }))
        } else if (value) {
          setBars((b) => ({ ...b, [id]: value.array }))
          setProgress((p) => {
            const st = p[id] || { steps: 0, p: 0 }
            const steps = st.steps + 1
            const pcent = Math.min(99, (steps * 100) / maxStepsEst)
            return {
              ...p,
              [id]: { steps, p: pcent, state: { action: value.action, fixed: value.fixed } },
            }
          })
        }
      }
    }
    for (const id of selected) {
      setProgress((p) => ({ ...p, [id]: { ...p[id], p: 100 } }))
    }
    setRacing(false)
  }, [racing, selected, size, speed])

  const maxV = (a) => (a && a.length ? Math.max(...a) : 1)

  const barClass = (i, state) => {
    const f = state?.fixed instanceof Set ? state.fixed : new Set(state?.fixed || [])
    const a = state?.action || { type: 'idle' }
    if (f.has(i)) return 'bg-emerald-500/90'
    if (a.type === 'compare' && (i === a.i || i === a.j)) return 'bg-amber-300'
    if (a.type === 'swap' && (i === a.i || i === a.j)) return 'bg-rose-500'
    return 'bg-indigo-500/90'
  }

  const sortedIds = selected.slice().filter((id) => times[id] != null).sort((a, b) => times[a] - times[b])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <div className="flex flex-wrap gap-2">
          {ID_LIST.map((id) => (
            <button
              type="button"
              key={id}
              onClick={() => toggleAlgo(id)}
              className={`rounded-lg px-3 py-1.5 text-sm ${
                selected.includes(id) ? 'bg-indigo-600' : 'bg-slate-700/80'
              }`}
            >
              {sortingMetas[id]?.name ?? id}
            </button>
          ))}
        </div>
        <label className="text-sm">
          Size: {size}
          <input type="range" min={10} max={100} className="ml-2" value={size} onChange={(e) => setSize(+e.target.value)} disabled={racing} />
        </label>
        <label className="text-sm">
          Frame ms: {speed}
          <input type="range" min={1} max={50} className="ml-2" value={speed} onChange={(e) => setSpeed(+e.target.value)} disabled={racing} />
        </label>
        <button type="button" onClick={go} disabled={racing || selected.length < 2} className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium">
          {racing ? 'Racing…' : 'Start race'}
        </button>
      </div>
      {baseArray && (
        <p className="text-xs text-slate-500">Shared seed array length {size} (all runners use a copy of the same values).</p>
      )}
      <div className={`grid gap-4 ${selected.length === 3 ? 'lg:grid-cols-3' : 'sm:grid-cols-1 md:grid-cols-2'}`}>
        {selected.map((id) => {
          const arr = bars[id] || (baseArray ? baseArray.slice() : [])
          const st = progress[id] || { p: 0, state: {} }
          return (
            <div key={id} className="rounded-xl border border-slate-600/50 bg-slate-900/30 p-3">
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-800 dark:text-slate-200">{sortingMetas[id]?.name}</span>
                {done[id] && (
                  <span className="flex items-center gap-1 text-amber-300">
                    <Trophy className="h-4 w-4" />
                    {times[id] != null ? times[id].toFixed(0) : '—'} ms
                  </span>
                )}
              </div>
              <div className="mb-1 h-1.5 w-full overflow-hidden rounded bg-slate-800">
                <motion.div
                  className="h-full bg-violet-500"
                  style={{ width: `${st.p ?? 0}%` }}
                />
              </div>
              <div className="flex h-40 items-end justify-center gap-px overflow-hidden">
                {arr.map((v, i) => (
                  <div
                    key={i}
                    className={`min-w-0 max-w-2 flex-1 rounded-t ${barClass(i, st.state)}`}
                    style={{ height: `${(v / maxV(arr)) * 100}%`, minHeight: 3 }}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </div>
      {sortedIds.length > 0 && !racing && (
        <div className="rounded-xl border border-amber-500/30 bg-slate-900/50 p-4">
          <h3 className="mb-2 text-lg font-semibold text-amber-200">Leaderboard</h3>
          <ol className="list-inside list-decimal space-y-1 text-slate-800 dark:text-slate-200">
            {sortedIds.map((id, idx) => (
              <li key={id} className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-400" />
                {idx + 1}. {sortingMetas[id]?.name} — {times[id] != null ? times[id].toFixed(0) : '—'} ms
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
