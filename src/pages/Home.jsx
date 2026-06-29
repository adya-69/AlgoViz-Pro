import { Link } from 'react-router-dom'
import { BarChart2, Map, LineChart, Trophy, Grid3X3, Sun, Moon } from 'lucide-react'
import { motion } from 'framer-motion'
import { useTheme } from '../context/ThemeContext.jsx'

const cards = [
  { to: '/sorting', title: 'Sorting visualizer', desc: 'See comparisons, swaps, and Big-O for six classic sorts.', icon: BarChart2 },
  { to: '/pathfinding', title: 'Pathfinding', desc: 'BFS, DFS, Dijkstra, and A* on a live grid with mazes.', icon: Map },
  { to: '/complexity', title: 'Complexity', desc: 'Theory curves plus live JavaScript benchmarks you can time.', icon: LineChart },
  { to: '/dp', title: 'Dynamic programming', desc: 'Fibonacci call trees vs memoization, and 0/1 knapsack tables.', icon: Grid3X3 },
  { to: '/race', title: 'Algorithm race', desc: 'Run two or three sorters in parallel on the same data.', icon: Trophy },
]

export function Home() {
  const { dark, toggle } = useTheme()
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <section className="text-center">
        <motion.h1
          className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          AlgoViz <span className="text-indigo-500 dark:text-indigo-400">Pro</span>
        </motion.h1>
        <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">Visualize. Analyze. Understand.</p>
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={toggle}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-500/50 px-4 py-2 text-sm text-slate-700 dark:text-slate-200"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {dark ? 'Light' : 'Dark'} mode
          </button>
        </div>
      </section>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {cards.map((c, i) => (
          <li key={c.to}>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Link
                to={c.to}
                className="block h-full rounded-2xl border border-indigo-500/20 bg-white/80 p-5 shadow-sm transition hover:border-indigo-500/50 hover:shadow-md dark:border-slate-700/80 dark:bg-slate-800/50 dark:hover:border-indigo-400/40"
              >
                <c.icon className="h-8 w-8 text-indigo-500 dark:text-indigo-400" />
                <h2 className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-100">{c.title}</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{c.desc}</p>
              </Link>
            </motion.div>
          </li>
        ))}
      </ul>
      <section className="mt-12 rounded-2xl border border-slate-300/50 bg-slate-100/80 p-6 text-center dark:border-slate-600/30 dark:bg-slate-800/30">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">At a glance</h3>
        <p className="mt-2 text-slate-800 dark:text-slate-200">
          6 sorting algorithms &nbsp;|&nbsp; 4 pathfinding algorithms &nbsp;|&nbsp; Real-time complexity analysis
        </p>
      </section>
    </div>
  )
}
