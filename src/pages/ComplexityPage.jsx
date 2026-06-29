import { ComplexityChart } from '../components/complexity/ComplexityChart.jsx'
import { BenchmarkRunner } from '../components/complexity/BenchmarkRunner.jsx'

export function ComplexityPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <h1 className="text-2xl font-bold text-indigo-600 dark:text-indigo-300">Complexity analyzer</h1>
      <p className="text-slate-400">Big-O growth curves and measured runtimes in your browser (same machine, for relative comparison).</p>
      <div className="grid gap-6 lg:grid-cols-2">
        <ComplexityChart />
        <BenchmarkRunner />
      </div>
    </div>
  )
}
