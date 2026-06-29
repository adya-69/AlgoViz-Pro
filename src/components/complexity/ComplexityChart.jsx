import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { makeBigOChartData } from '../../utils/complexity.js'

const colors = {
  'O(1)': '#94a3b8',
  'O(log n)': '#22d3ee',
  'O(n)': '#34d399',
  'O(n log n)': '#a78bfa',
  'O(n²)': '#f472b6',
  'O(2ⁿ) (capped)': '#fbbf24',
}

const keys = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ) (capped)']

export function ComplexityChart() {
  const data = makeBigOChartData(1, 1000, 5)
  return (
    <div className="h-[420px] w-full min-w-0 rounded-xl border border-slate-600/50 bg-slate-900/40 p-2 dark:bg-slate-900/30">
      <h3 className="mb-2 px-2 text-lg font-semibold text-slate-100">Theoretical growth (n = 1…1000)</h3>
      <ResponsiveContainer width="100%" height="90%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="n" type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={(v) => (v > 1e5 ? v.toExponential(0) : v)} width={50} />
          <Tooltip
            contentStyle={{ background: '#0f172a', border: '1px solid #4f46e5' }}
            labelStyle={{ color: '#e2e8f0' }}
            formatter={(v) => (typeof v === 'number' ? v.toFixed(2) : v)}
          />
          <Legend />
          {keys.map((k) => (
            <Line key={k} type="monotone" dataKey={k} dot={false} strokeWidth={1.6} isAnimationActive={false} stroke={colors[k] || '#fff'} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
