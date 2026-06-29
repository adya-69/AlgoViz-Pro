import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { buildFibonacciCallTree, fibMemoSteps } from '../../algorithms/dp.js'
import { sleep } from '../../utils/sleep.js'

function NodeBox({ id, label, active, isRepeat, small }) {
  return (
    <motion.div
      layout
      animate={{
        scale: active ? 1.08 : 1,
        boxShadow: active ? '0 0 0 2px #a5b4fc' : '0 0 0 0px transparent',
        backgroundColor: isRepeat ? 'rgba(248, 113, 113, 0.5)' : active ? 'rgba(99, 102, 241, 0.9)' : 'rgba(30, 41, 59, 0.9)',
      }}
      className={`rounded-md px-1.5 py-0.5 text-center font-mono text-xs sm:text-sm ${small ? 'min-w-0' : 'min-w-10'}`}
    >
      {label}
    </motion.div>
  )
}

function TreeView({ node, n, currentId, callCounts, repeatedIds }) {
  if (!node) return null
  if (n <= 1) {
    const k = `f(${n})`
    return (
      <div className="flex justify-center p-1">
        <NodeBox
          id={k}
          label={k}
          active={currentId === k}
          isRepeat={repeatedIds.has(k) && (callCounts.get(k) ?? 0) > 1}
        />
      </div>
    )
  }
  return (
    <div className="flex flex-col items-center gap-1">
      <NodeBox
        id={node.id}
        label={node.id}
        active={currentId === node.id}
        isRepeat={repeatedIds.has(node.id) && (callCounts.get(node.id) ?? 0) > 1}
      />
      <div className="mx-auto h-2 w-px bg-slate-500" />
      <div className="flex flex-wrap justify-center gap-2">
        {node.left && <TreeView node={node.left} n={n - 1} currentId={currentId} callCounts={callCounts} repeatedIds={repeatedIds} />}
        {node.right && <TreeView node={node.right} n={n - 2} currentId={currentId} callCounts={callCounts} repeatedIds={repeatedIds} />}
      </div>
    </div>
  )
}

export function FibonacciVisualizer({ n, speed = 200 }) {
  const [index, setIndex] = useState(0)
  const [currentId, setCurrentId] = useState(null)
  const [memo, setMemo] = useState(null)
  const [memoI, setMemoI] = useState(-1)
  const [recOps, setRecOps] = useState(0)
  const [dpOps, setDpOps] = useState(0)
  const [mode, setMode] = useState('done')

  const tree = buildFibonacciCallTree(Math.min(20, Math.max(0, n)))
  const useTree = n <= 6
  const seq = tree.allCallSequence

  useEffect(() => {
    let go = true
    ;(async () => {
      if (n < 0) return
      setMode('recursive')
      setIndex(0)
      setRecOps(0)
      for (let i = 0; i < seq.length; i++) {
        if (!go) break
        setIndex(i)
        setCurrentId(seq[i])
        setRecOps((o) => o + 1)
        await sleep(speed)
      }
      setMode('dp')
      setMemo(null)
      setMemoI(-1)
      setDpOps(0)
      for (const step of fibMemoSteps(Math.min(20, Math.max(0, n)))) {
        if (!go) break
        if (step.type === 'cell') {
          setMemo(step.table)
          setMemoI(step.i)
          setDpOps(step.opCount)
          await sleep(speed * 0.6)
        }
        if (step.type === 'complete') {
          setMemo(step.table)
          setMemoI(n)
        }
      }
      setMode('done')
    })()
    return () => {
      go = false
    }
  }, [n, speed])

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-indigo-300">Naive recursive (call order)</h3>
        {useTree ? (
          <div className="max-h-80 overflow-auto rounded-xl border border-slate-600/50 bg-slate-900/30 p-3">
            <TreeView
              node={tree.root}
              n={n}
              currentId={currentId}
              callCounts={tree.callCounts}
              repeatedIds={tree.repeatedIds}
            />
          </div>
        ) : (
          <p className="text-sm text-slate-400">n &gt; 6: use the call strip below. Full tree is too large to render.</p>
        )}
        <div className="flex max-h-32 flex-wrap gap-1 overflow-y-auto rounded-lg border border-slate-600/30 p-2 text-xs">
          <AnimatePresence>
            {seq.map((id, i) => (
              <span
                key={`${i}-${id}`}
                className={`rounded px-1 py-0.5 ${
                  i === index
                    ? 'bg-indigo-500 text-white'
                    : tree.repeatedIds.has(id)
                      ? 'bg-rose-500/40'
                      : 'bg-slate-700/50'
                }`}
              >
                {id}
              </span>
            ))}
          </AnimatePresence>
        </div>
        <p className="text-sm text-slate-400">Recursive &quot;calls&quot; (steps): {recOps} · Recomputed subproblems: {tree.repeatedIds.size}</p>
      </div>
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-violet-300">DP (memo, fill left → right)</h3>
        <div className="flex max-w-md flex-wrap gap-1">
          {memo
            ? memo.map((v, i) => (
                <div
                  key={i}
                  className={`min-w-10 rounded border px-2 py-1 text-center font-mono ${
                    i === memoI ? 'border-violet-400 bg-violet-500/30' : 'border-slate-600/50'
                  }`}
                >
                  <div className="text-xs text-slate-500">{i}</div>
                  <div>{v}</div>
                </div>
              ))
            : (
              <span className="text-slate-500">…</span>
            )}
        </div>
        <p className="text-sm text-slate-400">DP table writes: {dpOps === 0 ? '—' : dpOps}</p>
        {mode === 'done' && memo && <p className="text-emerald-400">Result f({n}) = {memo[Math.min(n, memo.length - 1)]}</p>}
      </div>
    </div>
  )
}
