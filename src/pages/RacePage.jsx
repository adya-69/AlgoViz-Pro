import { AlgorithmRace } from '../components/race/AlgorithmRace.jsx'

export function RacePage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <h1 className="text-2xl font-bold text-indigo-600 dark:text-indigo-300">Algorithm race</h1>
      <p className="text-slate-400">Pick 2 or 3 algorithms. All receive the same random array. One async step is applied to each per frame.</p>
      <AlgorithmRace />
    </div>
  )
}
