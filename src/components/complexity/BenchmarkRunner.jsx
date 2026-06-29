import { useState } from 'react'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend, CartesianGrid } from 'recharts'
import { INPUT_SIZES, runSortBenchmarkSizes, compareTwoSortsOnSameData } from '../../utils/complexity.js'
import { ALGOS } from '../sorting/SortingControls.jsx'

export function BenchmarkRunner() {
  const [algo, setAlgo] = useState('merge')
  const [a2, setA2] = useState('quick')
  const [compare, setCompare] = useState(false)
  const [rows, setRows] = useState([])
  const [barData, setBarData] = useState([])
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState('')

  const run = async () => {
    setLoading(true)
    setRows([])
    setBarData([])
    setProgress('')
    try {
      if (compare) {
        setProgress('Comparing on identical inputs…')
        const { a, b } = await compareTwoSortsOnSameData(algo, a2, INPUT_SIZES)
        const merged = INPUT_SIZES.map((s, i) => ({
          size: s,
          [nameOf(algo)]: Number(a[i].timeMs.toFixed(3)),
          [nameOf(a2)]: Number(b[i].timeMs.toFixed(3)),
        }))
        setBarData(merged)
        setRows(
          INPUT_SIZES.map((s, i) => ({
            size: s,
            timeA: a[i].timeMs,
            timeB: b[i].timeMs,
            ops: '—',
          })),
        )
      } else {
        const r = await runSortBenchmarkSizes(algo, INPUT_SIZES, ({ current, total, size: sz }) => {
          setProgress(`Size ${sz}… (${current}/${total})`)
        })
        setRows(
          r.map((x) => ({
            size: x.size,
            timeA: x.timeMs,
            timeB: null,
            ops: x.operations,
          })),
        )
        setBarData(
          r.map((x) => ({
            size: x.size,
            [nameOf(algo)]: Number(x.timeMs.toFixed(3)),
          })),
        )
      }
    } finally {
      setLoading(false)
      setProgress('Done')
    }
  }

  return (
    <div className="space-y-4 rounded-xl border border-slate-600/50 bg-slate-900/30 p-4">
      <h3 className="text-lg font-semibold">Live benchmark</h3>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={compare} onChange={(e) => setCompare(e.target.checked)} />
        Compare two algorithms on the same random arrays
      </label>
      <div className="flex flex-wrap gap-3">
        <label className="text-sm">
          Algorithm A
          <select
            className="ml-1 rounded border border-slate-600 bg-slate-800 px-2 py-1"
            value={algo}
            onChange={(e) => setAlgo(e.target.value)}
            disabled={loading}
          >
            {ALGOS.map((x) => (
              <option key={x.id} value={x.id}>
                {x.label}
              </option>
            ))}
          </select>
        </label>
        {compare && (
          <label className="text-sm">
            Algorithm B
            <select
              className="ml-1 rounded border border-slate-600 bg-slate-800 px-2 py-1"
              value={a2}
              onChange={(e) => setA2(e.target.value)}
              disabled={loading}
            >
              {ALGOS.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.label}
                </option>
              ))}
            </select>
          </label>
        )}
        <button
          type="button"
          onClick={run}
          disabled={loading}
          className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-medium disabled:opacity-50"
        >
          {loading ? 'Running…' : 'Run benchmark'}
        </button>
      </div>
      {progress && <p className="text-sm text-slate-400">{progress}</p>}
      {barData.length > 0 && (
        <div className="h-72 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="size" tick={{ fill: '#94a3b8' }} />
              <YAxis tick={{ fill: '#94a3b8' }} tickFormatter={(v) => v.toFixed(0)} width={50} />
              <Tooltip
                contentStyle={{ background: '#0f172a' }}
                formatter={(v) => (typeof v === 'number' ? v.toFixed(2) : v)}
              />
              {compare && <Legend />}
              {compare ? (
                <>
                  <Bar dataKey={nameOf(algo)} fill="#6366f1" name={nameOf(algo)} />
                  <Bar dataKey={nameOf(a2)} fill="#a855f7" name={nameOf(a2)} />
                </>
              ) : (
                <Bar dataKey={nameOf(algo)} fill="#6366f1" name="Time (ms)" />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
      {rows.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-600/50 text-slate-400">
                <th className="py-1 pr-4">Input size</th>
                <th className="py-1 pr-4">Time (ms)</th>
                {!compare && <th className="py-1">Operations</th>}
                {compare && <th className="py-1 pr-4">A (ms)</th>}
                {compare && <th className="py-1">B (ms)</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.size} className="border-b border-slate-700/40">
                  <td className="py-1">{r.size}</td>
                  {!compare && <td className="py-1">{r.timeA.toFixed(2)}</td>}
                  {!compare && <td className="py-1">{r.ops}</td>}
                  {compare && <td className="py-1">{r.timeA.toFixed(2)}</td>}
                  {compare && <td className="py-1">{(r.timeB ?? 0).toFixed(2)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function nameOf(id) {
  const a = ALGOS.find((x) => x.id === id)
  return a ? a.label : id
}
