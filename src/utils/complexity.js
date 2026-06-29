import { createSortingIterator } from '../algorithms/sorting.js'

export const INPUT_SIZES = [100, 500, 1000, 2000, 5000, 10000]

/**
 * O(1), O(log n), O(n), O(n log n), O(n^2), O(2^n) — cap 2^n at n=20
 * @param {number} n
 */
export function bigOSamples(n) {
  const c2n = n <= 20 ? Math.pow(2, n) : Math.pow(2, 20) * (n - 20 + 1)
  return {
    n,
    o1: 1,
    oLogN: Math.log2(Math.max(1, n)),
    oN: n,
    oNlogN: n * Math.log2(Math.max(2, n)),
    oN2: n * n,
    o2n: c2n,
  }
}

/**
 * @param {number} from
 * @param {number} to
 * @param {number} step
 */
export function makeBigOChartData(from = 1, to = 1000, step = 5) {
  const rows = []
  for (let n = from; n <= to; n += step) {
    const s = bigOSamples(n)
    rows.push({
      n: s.n,
      'O(1)': s.o1,
      'O(log n)': s.oLogN,
      'O(n)': s.oN,
      'O(n log n)': s.oNlogN,
      'O(n²)': s.oN2,
      'O(2ⁿ) (capped)': s.o2n,
    })
  }
  return rows
}

/**
 * @param {number} size
 * @param {() => number} [rng=Math.random]
 */
export function randomArray(size, rng = Math.random) {
  return Array.from({ length: size }, () => Math.floor(rng() * 500) + 1)
}

/**
 * @param {string} algoId
 * @param {number} size
 * @param {number[]} [arr] optional fixed array
 * @returns {{ timeMs: number, operations: number, done: boolean }}
 */
export async function timeSortingOne(algoId, size, arr) {
  const input = arr ?? randomArray(size)
  const a = input.slice()
  const it = createSortingIterator(algoId, a)
  const t0 = performance.now()
  let ops = 0
  for (;;) {
    const { value, done } = await it.next()
    if (done) break
    ops += 1
  }
  const t1 = performance.now()
  return { timeMs: t1 - t0, operations: ops, done: true }
}

/**
 * @param {string} algoId
 * @param {number[]} sizes
 * @param {(progress: { current: number, total: number, size: number }) => void} [onProgress]
 */
export async function runSortBenchmarkSizes(algoId, sizes, onProgress) {
  const out = []
  for (let i = 0; i < sizes.length; i++) {
    const s = sizes[i]
    onProgress?.({ current: i + 1, total: sizes.length, size: s })
    const { timeMs, operations } = await timeSortingOne(algoId, s, undefined)
    out.push({ size: s, timeMs, operations: Math.round(operations) })
  }
  return out
}

/**
 * Two algorithms, same array per size
 * @param {string} aId
 * @param {string} bId
 * @param {number[]} sizes
 */
export async function compareTwoSortsOnSameData(aId, bId, sizes) {
  const aOut = []
  const bOut = []
  for (const s of sizes) {
    const base = randomArray(s)
    const tA0 = performance.now()
    const itA = createSortingIterator(aId, base.slice())
    for (;;) {
      const { done } = await itA.next()
      if (done) break
    }
    const tA1 = performance.now()
    aOut.push({ size: s, timeMs: tA1 - tA0 })
    const tB0 = performance.now()
    const itB = createSortingIterator(bId, base.slice())
    for (;;) {
      const { done } = await itB.next()
      if (done) break
    }
    const tB1 = performance.now()
    bOut.push({ size: s, timeMs: tB1 - tB0 })
  }
  return { a: aOut, b: bOut, sizes }
}
