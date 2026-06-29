/**
 * Async sorting generators — each yield is one animation frame.
 * Shape: { array, action: { type, i?, j? }, fixed: number[] (sorted indices) }
 */

export const bubbleSortMeta = {
  name: 'Bubble Sort',
  timeComplexity: { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)' },
  spaceComplexity: 'O(1)',
  description: 'Repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order.',
}

export const selectionSortMeta = {
  name: 'Selection Sort',
  timeComplexity: { best: 'O(n²)', avg: 'O(n²)', worst: 'O(n²)' },
  spaceComplexity: 'O(1)',
  description: 'Finds the minimum element in the unsorted part and places it at the beginning.',
}

export const insertionSortMeta = {
  name: 'Insertion Sort',
  timeComplexity: { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)' },
  spaceComplexity: 'O(1)',
  description: 'Builds the sorted array one item at a time by inserting each element into its correct position.',
}

export const mergeSortMeta = {
  name: 'Merge Sort',
  timeComplexity: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)' },
  spaceComplexity: 'O(n)',
  description: 'Divide-and-conquer: split in half, sort recursively, merge two sorted halves.',
}

export const quickSortMeta = {
  name: 'Quick Sort',
  timeComplexity: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)' },
  spaceComplexity: 'O(log n)',
  description: 'Picks a pivot, partitions the array, and recurses. Very fast in practice on average.',
}

export const heapSortMeta = {
  name: 'Heap Sort',
  timeComplexity: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)' },
  spaceComplexity: 'O(1)',
  description: 'Builds a max-heap, then repeatedly extracts the maximum to the end.',
}

function cloneFixed(fixed) {
  return new Set(fixed)
}

/**
 * @param {number[]} input
 * @param {Set<number>} fixed
 */
function* bubbleSort(input, fixed = new Set()) {
  if (input.length <= 1) {
    for (let i = 0; i < input.length; i++) fixed.add(i)
    yield { array: input.slice(), action: { type: 'done' }, fixed: cloneFixed(fixed) }
    return
  }
  const a = input.slice()
  const n = a.length
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      yield { array: a.slice(), action: { type: 'compare', i: j, j: j + 1 }, fixed: cloneFixed(fixed) }
      if (a[j] > a[j + 1]) {
        ;[a[j], a[j + 1]] = [a[j + 1], a[j]]
        yield { array: a.slice(), action: { type: 'swap', i: j, j: j + 1 }, fixed: cloneFixed(fixed) }
      }
    }
    fixed.add(n - 1 - i)
    yield { array: a.slice(), action: { type: 'done' }, fixed: cloneFixed(fixed) }
  }
  yield { array: a.slice(), action: { type: 'done' }, fixed: cloneFixed(fixed) }
}

function* selectionSort(input, fixed = new Set()) {
  if (input.length <= 1) {
    for (let i = 0; i < input.length; i++) fixed.add(i)
    yield { array: input.slice(), action: { type: 'done' }, fixed: cloneFixed(fixed) }
    return
  }
  const a = input.slice()
  const n = a.length
  for (let i = 0; i < n; i++) {
    let minI = i
    for (let j = i + 1; j < n; j++) {
      yield { array: a.slice(), action: { type: 'compare', i: minI, j }, fixed: cloneFixed(fixed) }
      if (a[j] < a[minI]) minI = j
    }
    if (minI !== i) {
      ;[a[i], a[minI]] = [a[minI], a[i]]
      yield { array: a.slice(), action: { type: 'swap', i, j: minI }, fixed: cloneFixed(fixed) }
    }
    fixed.add(i)
    yield { array: a.slice(), action: { type: 'done' }, fixed: cloneFixed(fixed) }
  }
  yield { array: a.slice(), action: { type: 'done' }, fixed: cloneFixed(fixed) }
}

function* insertionSort(input, fixed = new Set()) {
  if (input.length <= 1) {
    for (let i = 0; i < input.length; i++) fixed.add(i)
    yield { array: input.slice(), action: { type: 'done' }, fixed: cloneFixed(fixed) }
    return
  }
  const a = input.slice()
  const n = a.length
  fixed.add(0)
  yield { array: a.slice(), action: { type: 'done' }, fixed: cloneFixed(fixed) }
  for (let i = 1; i < n; i++) {
    const key = a[i]
    let j = i - 1
    yield { array: a.slice(), action: { type: 'compare', i, j: j }, fixed: cloneFixed(fixed) }
    while (j >= 0 && a[j] > key) {
      yield { array: a.slice(), action: { type: 'compare', i: j, j: j + 1 }, fixed: cloneFixed(fixed) }
      a[j + 1] = a[j]
      yield { array: a.slice(), action: { type: 'swap', i: j, j: j + 1 }, fixed: cloneFixed(fixed) }
      j--
    }
    a[j + 1] = key
    if (j + 1 !== i) {
      yield { array: a.slice(), action: { type: 'set' }, fixed: cloneFixed(fixed) }
    }
    for (let k = 0; k <= i; k++) fixed.add(k)
    yield { array: a.slice(), action: { type: 'done' }, fixed: cloneFixed(fixed) }
  }
  yield { array: a.slice(), action: { type: 'done' }, fixed: cloneFixed(fixed) }
}

function* mergePart(a, l, m, r, fixed) {
  const left = a.slice(l, m + 1)
  const right = a.slice(m + 1, r + 1)
  let i = 0
  let j = 0
  let k = l
  while (i < left.length && j < right.length) {
    yield { array: a.slice(), action: { type: 'compare', i: l + i, j: m + 1 + j }, fixed: cloneFixed(fixed) }
    if (left[i] <= right[j]) {
      a[k] = left[i]
      i++
    } else {
      a[k] = right[j]
      j++
    }
    yield { array: a.slice(), action: { type: 'set', i: k }, fixed: cloneFixed(fixed) }
    k++
  }
  while (i < left.length) {
    a[k] = left[i]
    yield { array: a.slice(), action: { type: 'set', i: k }, fixed: cloneFixed(fixed) }
    i++
    k++
  }
  while (j < right.length) {
    a[k] = right[j]
    yield { array: a.slice(), action: { type: 'set', i: k }, fixed: cloneFixed(fixed) }
    j++
    k++
  }
}

function* mergeSortRange(a, l, r, fixed) {
  if (l >= r) {
    if (l === r) fixed.add(l)
    return
  }
  const m = (l + r) >> 1
  yield* mergeSortRange(a, l, m, fixed)
  yield* mergeSortRange(a, m + 1, r, fixed)
  yield* mergePart(a, l, m, r, fixed)
  for (let g = l; g <= r; g++) fixed.add(g)
  yield { array: a.slice(), action: { type: 'done' }, fixed: cloneFixed(fixed) }
}

function* mergeSort(input) {
  const fixed = new Set()
  if (input.length <= 1) {
    for (let i = 0; i < input.length; i++) fixed.add(i)
    yield { array: input.slice(), action: { type: 'done' }, fixed: cloneFixed(fixed) }
    return
  }
  const a = input.slice()
  yield* mergeSortRange(a, 0, a.length - 1, fixed)
  yield { array: a.slice(), action: { type: 'done' }, fixed: cloneFixed(fixed) }
}

function* partitionLomuto(a, lo, hi, fixed) {
  const pivot = a[hi]
  let i = lo
  for (let j = lo; j < hi; j++) {
    yield { array: a.slice(), action: { type: 'compare', i: j, j: hi }, fixed: cloneFixed(fixed) }
    if (a[j] < pivot) {
      if (i !== j) {
        ;[a[i], a[j]] = [a[j], a[i]]
        yield { array: a.slice(), action: { type: 'swap', i, j }, fixed: cloneFixed(fixed) }
      }
      i++
    }
  }
  if (i !== hi) {
    ;[a[i], a[hi]] = [a[hi], a[i]]
    yield { array: a.slice(), action: { type: 'swap', i, j: hi }, fixed: cloneFixed(fixed) }
  }
  return i
}

function* quickSortRange(a, lo, hi, fixed) {
  if (lo >= hi) {
    if (lo === hi) {
      fixed.add(lo)
      yield { array: a.slice(), action: { type: 'done' }, fixed: cloneFixed(fixed) }
    }
    return
  }
  const pi = yield* partitionLomuto(a, lo, hi, fixed)
  fixed.add(pi)
  yield { array: a.slice(), action: { type: 'pivot', i: pi }, fixed: cloneFixed(fixed) }
  yield* quickSortRange(a, lo, pi - 1, fixed)
  yield* quickSortRange(a, pi + 1, hi, fixed)
}

function* quickSort(input) {
  const fixed = new Set()
  if (input.length === 0) {
    yield { array: [], action: { type: 'done' }, fixed: new Set() }
    return
  }
  const a = input.slice()
  yield* quickSortRange(a, 0, a.length - 1, fixed)
  for (let i = 0; i < a.length; i++) fixed.add(i)
  yield { array: a.slice(), action: { type: 'done' }, fixed: cloneFixed(fixed) }
}

function* heapify(a, n, i, fixed) {
  const left = 2 * i + 1
  const right = 2 * i + 2
  let max = i
  if (left < n) {
    yield { array: a.slice(), action: { type: 'compare', i, j: left }, fixed: cloneFixed(fixed) }
    if (a[left] > a[max]) max = left
  }
  if (right < n) {
    yield { array: a.slice(), action: { type: 'compare', i: max, j: right }, fixed: cloneFixed(fixed) }
    if (a[right] > a[max]) max = right
  }
  if (max !== i) {
    ;[a[i], a[max]] = [a[max], a[i]]
    yield { array: a.slice(), action: { type: 'swap', i, j: max }, fixed: cloneFixed(fixed) }
    yield* heapify(a, n, max, fixed)
  }
}

function* heapSort(input) {
  const fixed = new Set()
  if (input.length <= 1) {
    for (let i = 0; i < input.length; i++) fixed.add(i)
    yield { array: input.slice(), action: { type: 'done' }, fixed: cloneFixed(fixed) }
    return
  }
  const a = input.slice()
  const n = a.length
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    yield* heapify(a, n, i, fixed)
  }
  for (let end = n - 1; end > 0; end--) {
    ;[a[0], a[end]] = [a[end], a[0]]
    yield { array: a.slice(), action: { type: 'swap', i: 0, j: end }, fixed: cloneFixed(fixed) }
    fixed.add(end)
    yield { array: a.slice(), action: { type: 'done' }, fixed: cloneFixed(fixed) }
    yield* heapify(a, end, 0, fixed)
  }
  fixed.add(0)
  yield { array: a.slice(), action: { type: 'done' }, fixed: cloneFixed(fixed) }
}

const generators = {
  bubble: (arr) => bubbleSort(arr),
  selection: (arr) => selectionSort(arr),
  insertion: (arr) => insertionSort(arr),
  merge: (arr) => mergeSort(arr),
  quick: (arr) => quickSort(arr),
  heap: (arr) => heapSort(arr),
}

const metas = {
  bubble: bubbleSortMeta,
  selection: selectionSortMeta,
  insertion: insertionSortMeta,
  merge: mergeSortMeta,
  quick: quickSortMeta,
  heap: heapSortMeta,
}

/**
 * @param {keyof typeof generators} id
 * @param {number[]} array
 * @returns {AsyncIterableIterator<SortStep>}
 */
export function createSortingIterator(id, array) {
  const gen = generators[id]
  if (!gen) throw new Error(`Unknown sorter: ${id}`)
  return toAsyncIterator(gen(array))
}

function toAsyncIterator(syncIter) {
  return {
    async next() {
      return syncIter.next()
    },
    [Symbol.asyncIterator]() {
      return this
    },
  }
}

export function getSortingMeta(id) {
  return metas[id]
}

export { generators as sortingGenerators, metas as sortingMetas }
export { bubbleSort, selectionSort, insertionSort, mergeSort, quickSort, heapSort }

/**
 * @typedef {object} SortStep
 * @property {number[]} array
 * @property {{ type: string, i?: number, j?: number }} action
 * @property {Set<number>} fixed
 */
