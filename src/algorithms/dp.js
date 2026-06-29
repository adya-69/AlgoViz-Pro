export const knapsackMeta = {
  name: '0/1 Knapsack (DP)',
  timeComplexity: { best: 'O(nW)', avg: 'O(nW)', worst: 'O(nW)' },
  spaceComplexity: 'O(nW)',
  description: 'For each number of items and each capacity, store the best total value you can get.',
}

export const fibonacciMeta = {
  name: 'Fibonacci',
  timeComplexity: { best: 'O(2ⁿ) naive', avg: 'O(2ⁿ) naive, O(n) memo' },
  spaceComplexity: 'O(2ⁿ) call stack naive, O(n) memo',
  description: 'Recursive naive recomputes subproblems; DP memoization fills the table in linear time.',
}

/**
 * @typedef {{ n: number, id: string, left?: FibNode, right?: FibNode }} FibNode
 */

/**
 * @param {number} n
 * @returns {FibNode}
 */
function buildFibNode(n) {
  if (n <= 1) {
    return { n, id: `f(${n})` }
  }
  return {
    n,
    id: `f(${n})`,
    left: buildFibNode(n - 1),
    right: buildFibNode(n - 2),
  }
}

/**
 * Naive recursive call order: enter f(n), then f(n-1), then f(n-2)
 * @param {number} n
 * @param {string[]} allCalls
 */
function collectCallOrder(n, allCalls) {
  allCalls.push(`f(${n})`)
  if (n <= 1) return
  collectCallOrder(n - 1, allCalls)
  collectCallOrder(n - 2, allCalls)
}

/**
 * @param {number} n
 */
export function buildFibonacciCallTree(n) {
  if (n < 0) n = 0
  if (n > 20) n = 20
  if (n === 0) {
    return { root: { n: 0, id: 'f(0)' }, order: ['f(0)'], callCounts: new Map([['f(0)', 1]]), totalCalls: 1, repeatedIds: new Set(), allCallSequence: ['f(0)'] }
  }
  const root = buildFibNode(n)
  const allCalls = []
  collectCallOrder(n, allCalls)
  const callCounts = new Map()
  for (const id of allCalls) {
    callCounts.set(id, (callCounts.get(id) ?? 0) + 1)
  }
  const repeatedIds = new Set()
  for (const [id, c] of callCounts) {
    if (c > 1) repeatedIds.add(id)
  }
  return {
    root,
    order: allCalls,
    callCounts,
    totalCalls: allCalls.length,
    repeatedIds,
    allCallSequence: allCalls,
  }
}

/**
 * @param {number} n
 * @yields {object}
 */
export function* fibMemoSteps(n) {
  if (n < 0) n = 0
  if (n > 20) n = 20
  if (n === 0) {
    const table = [0]
    yield { type: 'cell', i: 0, value: 0, opCount: 1, table: [...table] }
    yield { type: 'complete', n: 0, table, operations: 1 }
    return
  }
  if (n === 1) {
    const table = [0, 1]
    yield { type: 'cell', i: 0, value: 0, opCount: 1, table: [0, 0] }
    yield { type: 'cell', i: 1, value: 1, opCount: 2, table: [0, 1] }
    yield { type: 'complete', n: 1, table, operations: 2 }
    return
  }
  const table = Array(n + 1).fill(0)
  table[0] = 0
  table[1] = 1
  let op = 2
  yield { type: 'cell', i: 0, value: 0, opCount: op, table: [...table] }
  yield { type: 'cell', i: 1, value: 1, opCount: op, table: [...table] }
  for (let i = 2; i <= n; i++) {
    table[i] = table[i - 1] + table[i - 2]
    op += 1
    yield { type: 'cell', i, value: table[i], opCount: op, table: [...table] }
  }
  yield { type: 'complete', n, table, operations: op }
}

/**
 * @param {number} n
 * @param {number} capacity
 * @param {number[]} weights
 * @param {number[]} values
 * @yields {object}
 */
export function* knapsack01Steps(n, capacity, weights, values) {
  const dp = Array.from({ length: n + 1 }, () => Array(capacity + 1).fill(0))
  let op = 0
  for (let i = 0; i <= n; i++) {
    for (let w = 0; w <= capacity; w++) {
      if (i === 0 || w === 0) {
        op += 1
        yield { type: 'cell', i, w, value: 0, opCount: op, table: copyTable(dp) }
        continue
      }
      const wi = weights[i - 1]
      const vi = values[i - 1]
      const without = dp[i - 1][w]
      let best = without
      if (wi <= w) {
        best = Math.max(without, dp[i - 1][w - wi] + vi)
      }
      op += 1
      dp[i][w] = best
      yield { type: 'cell', i, w, value: best, opCount: op, table: copyTable(dp) }
    }
  }
  // backtrack – yield path
  const taken = []
  let w = capacity
  for (let i = n; i >= 1; i--) {
    if (dp[i][w] === dp[i - 1][w]) {
      yield { type: 'backtrack', i, w, onPath: false, table: copyTable(dp) }
    } else {
      taken.push(i - 1)
      w -= weights[i - 1]
      yield { type: 'backtrack', i, w, onPath: true, item: i - 1, table: copyTable(dp) }
    }
  }
  const selected = taken.reverse()
  const tw = selected.reduce((s, idx) => s + weights[idx], 0)
  const tv = selected.reduce((s, idx) => s + values[idx], 0)
  yield { type: 'complete', selected, totalWeight: tw, totalValue: tv, table: copyTable(dp) }
}

function copyTable(t) {
  return t.map((r) => r.slice())
}

/**
 * @param {number} count
 * @param {number} cap
 */
export function randomKnapsackInstance(count, cap) {
  const weights = Array.from({ length: count }, () => 1 + Math.floor(Math.random() * Math.max(1, cap)))
  const values = Array.from({ length: count }, () => 1 + Math.floor(Math.random() * 20))
  return { weights, values, capacity: cap }
}
