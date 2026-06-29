import { useState } from 'react'
import { FibonacciVisualizer } from '../components/dp/FibonacciVisualizer.jsx'
import { KnapsackVisualizer } from '../components/dp/KnapsackVisualizer.jsx'
import { fibonacciMeta, knapsackMeta } from '../algorithms/dp.js'

export function DPPage() {
  const [n, setN] = useState(6)
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8">
      <h1 className="text-2xl font-bold text-indigo-600 dark:text-indigo-300">Dynamic programming</h1>
      <section>
        <h2 className="text-xl font-semibold text-violet-300">{fibonacciMeta.name}</h2>
        <p className="text-sm text-slate-400">n (1–20): {n}</p>
        <input type="range" min={1} max={20} className="mt-2 w-full max-w-sm accent-violet-500" value={n} onChange={(e) => setN(+e.target.value)} />
        <div className="mt-4">
          <FibonacciVisualizer n={n} speed={100} key={n} />
        </div>
      </section>
      <section>
        <h2 className="text-xl font-semibold text-violet-300">{knapsackMeta.name}</h2>
        <p className="text-sm text-slate-500">{knapsackMeta.description}</p>
        <div className="mt-4">
          <KnapsackVisualizer />
        </div>
      </section>
    </div>
  )
}
