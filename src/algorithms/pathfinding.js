const ROWS = 25
const COLS = 25
const WALL = 1
const OPEN = 0

export const bfsMeta = {
  name: 'BFS (Breadth-First Search)',
  timeComplexity: { best: 'O(V+E)', avg: 'O(V+E)', worst: 'O(V+E)' },
  spaceComplexity: 'O(V)',
  description: 'Explores level by level; guarantees the shortest unweighted path.',
}

export const dfsMeta = {
  name: 'DFS (Depth-First Search)',
  timeComplexity: { best: 'O(V+E)', avg: 'O(V+E)', worst: 'O(V+E)' },
  spaceComplexity: 'O(h)',
  description: 'Explores as far as possible before backtracking; not guaranteed to be shortest.',
}

export const dijkstraMeta = {
  name: "Dijkstra's Algorithm",
  timeComplexity: { best: 'O((V+E) log V)', avg: 'O((V+E) log V)', worst: 'O((V+E) log V)' },
  spaceComplexity: 'O(V)',
  description: "Single-source shortest paths on a graph with non-negative edge weights. On a uniform grid with cost 1, it behaves like BFS.",
}

export const aStarMeta = {
  name: "A* Search",
  timeComplexity: { best: 'O((V+E) log V)', avg: 'O((V+E) log V)', worst: 'O(2^V) with bad heuristic' },
  spaceComplexity: 'O(V)',
  description: 'Informed best-first search using a heuristic (Manhattan) + path cost. Often faster than Dijkstra on grids.',
}

export { ROWS, COLS, WALL, OPEN }

const DR = [1, -1, 0, 0]
const DC = [0, 0, 1, -1]
const IN_ROW = (r) => r >= 0 && r < ROWS
const IN_COL = (c) => c >= 0 && c < COLS

function inBounds(r, c) {
  return IN_ROW(r) && IN_COL(c)
}

function key(r, c) {
  return `${r},${c}`
}

function manhattan(r, c, endR, endC) {
  return Math.abs(r - endR) + Math.abs(c - endC)
}

/**
 * @param {number[][]} grid
 * @param {number} sr
 * @param {number} sc
 * @param {number} er
 * @param {number} ec
 */
function reconstructPath(came, sr, sc, er, ec) {
  return reconstructPathFromParent(came, sr, sc, er, ec)
}

function reconstructPathFromParent(came, sr, sc, er, ec) {
  const path = []
  let r = er
  let c = ec
  for (let i = 0; i < ROWS * COLS + 2; i++) {
    path.push([r, c])
    if (r === sr && c === sc) break
    const p = came.get(key(r, c))
    if (p == null) break
    r = p[0]
    c = p[1]
  }
  path.reverse()
  if (path[0] && path[0][0] === sr && path[0][1] === sc) return path
  return []
}

/**
 * @param {number[][]} grid
 * @param {[number, number]} start
 * @param {[number, number]} end
 * @yields {object}
 */
export function* bfsSteps(grid, start, end) {
  const [sr, sc] = start
  const [er, ec] = end
  if (sr === er && sc === ec) {
    yield { type: 'visit', r: sr, c: sc, phase: 'visited', order: 1 }
    const path = [[sr, sc]]
    for (const [pr, pc] of path) {
      yield { type: 'path', r: pr, c: pc }
    }
    yield { type: 'complete', path, visitedCount: 1 }
    return
  }
  const vis = new Set()
  const q = [[sr, sc]]
  const came = new Map()
  vis.add(key(sr, sc))
  let visitedCount = 0
  while (q.length) {
    const [r, c] = q.shift()
    visitedCount++
    yield { type: 'visit', r, c, phase: 'visited', order: visitedCount }
    if (r === er && c === ec) {
      const path = reconstructPath(came, sr, sc, er, ec)
      for (const [pr, pc] of path) {
        yield { type: 'path', r: pr, c: pc }
      }
      yield { type: 'complete', path, visitedCount }
      return
    }
    for (let d = 0; d < 4; d++) {
      const nr = r + DR[d]
      const nc = c + DC[d]
      if (!inBounds(nr, nc) || vis.has(key(nr, nc)) || grid[nr][nc] === WALL) continue
      vis.add(key(nr, nc))
      came.set(key(nr, nc), [r, c])
      q.push([nr, nc])
    }
  }
  yield { type: 'complete', path: [], visitedCount, failed: true }
}

/**
 * @param {number[][]} grid
 * @param {[number, number]} start
 * @param {[number, number]} end
 * @yields {object}
 */
export function* dfsSteps(grid, start, end) {
  const [sr, sc] = start
  const [er, ec] = end
  if (sr === er && sc === ec) {
    yield { type: 'visit', r: sr, c: sc, phase: 'visited', order: 1 }
    for (const [pr, pc] of [[sr, sc]]) {
      yield { type: 'path', r: pr, c: pc }
    }
    yield { type: 'complete', path: [[sr, sc]], visitedCount: 1 }
    return
  }
  const st = [[sr, sc]]
  const parent = new Map()
  const visited = new Set()
  parent.set(key(sr, sc), null)
  let visitedCount = 0
  while (st.length) {
    const [r, c] = st.pop()
    const k = key(r, c)
    if (visited.has(k)) continue
    visited.add(k)
    visitedCount++
    yield { type: 'visit', r, c, phase: 'visited', order: visitedCount }
    if (r === er && c === ec) {
      const path = reconstructPathFromParent(parent, sr, sc, er, ec)
      for (const [pr, pc] of path) {
        yield { type: 'path', r: pr, c: pc }
      }
      yield { type: 'complete', path, visitedCount }
      return
    }
    for (let d = 0; d < 4; d++) {
      const nr = r + DR[d]
      const nc = c + DC[d]
      if (!inBounds(nr, nc) || grid[nr][nc] === WALL) continue
      const nk = key(nr, nc)
      if (parent.has(nk)) continue
      parent.set(nk, [r, c])
      st.push([nr, nc])
    }
  }
  yield { type: 'complete', path: [], visitedCount, failed: true }
}

function minHeap() {
  const arr = []
  return {
    push([dist, r, c]) {
      arr.push([dist, r, c])
      let i = arr.length - 1
      while (i > 0) {
        const p = (i - 1) >> 1
        if (arr[p][0] > arr[i][0]) {
          ;[arr[p], arr[i]] = [arr[i], arr[p]]
          i = p
        } else break
      }
    },
    pop() {
      if (!arr.length) return null
      const res = arr[0]
      const last = arr.pop()
      if (arr.length) {
        arr[0] = last
        let i = 0
        for (;;) {
          const a = 2 * i + 1
          const b = 2 * i + 2
          let s = i
          if (a < arr.length && arr[a][0] < arr[s][0]) s = a
          if (b < arr.length && arr[b][0] < arr[s][0]) s = b
          if (s === i) break
          ;[arr[i], arr[s]] = [arr[s], arr[i]]
          i = s
        }
      }
      return res
    },
    get size() {
      return arr.length
    },
  }
}

/**
 * @param {number[][]} grid
 * @param {[number, number]} start
 * @param {[number, number]} end
 * @yields {object}
 */
export function* dijkstraSteps(grid, start, end) {
  const [sr, sc] = start
  const [er, ec] = end
  if (sr === er && sc === ec) {
    yield { type: 'visit', r: sr, c: sc, phase: 'visited', order: 1, priority: 0 }
    for (const [pr, pc] of [[sr, sc]]) {
      yield { type: 'path', r: pr, c: pc }
    }
    yield { type: 'complete', path: [[sr, sc]], visitedCount: 1, distance: 0 }
    return
  }
  const dist = new Map()
  const came = new Map()
  const pq = minHeap()
  const seen = new Set()
  const sk = key(sr, sc)
  dist.set(sk, 0)
  pq.push([0, sr, sc])
  let visitedCount = 0
  while (pq.size) {
    const node = pq.pop()
    if (!node) break
    const [d, r, c] = node
    const k = key(r, c)
    if (seen.has(k)) continue
    seen.add(k)
    visitedCount++
    yield { type: 'visit', r, c, phase: 'visited', order: visitedCount, priority: d }
    if (r === er && c === ec) {
      const path = reconstructPath(came, sr, sc, er, ec)
      for (const [pr, pc] of path) {
        yield { type: 'path', r: pr, c: pc }
      }
      yield { type: 'complete', path, visitedCount, distance: d }
      return
    }
    for (let t = 0; t < 4; t++) {
      const nr = r + DR[t]
      const nc = c + DC[t]
      if (!inBounds(nr, nc) || grid[nr][nc] === WALL) continue
      const w = 1
      const nk = key(nr, nc)
      const nd = d + w
      const prev = dist.get(nk)
      if (prev == null || nd < prev) {
        dist.set(nk, nd)
        came.set(nk, [r, c])
        pq.push([nd, nr, nc])
      }
    }
  }
  yield { type: 'complete', path: [], visitedCount, failed: true }
}

/**
 * @param {number[][]} grid
 * @param {[number, number]} start
 * @param {[number, number]} end
 * @yields {object}
 */
export function* aStarSteps(grid, start, end) {
  const [sr, sc] = start
  const [er, ec] = end
  if (sr === er && sc === ec) {
    yield { type: 'visit', r: sr, c: sc, phase: 'frontier', order: 1, f: 0, g: 0 }
    for (const [pr, pc] of [[sr, sc]]) {
      yield { type: 'path', r: pr, c: pc }
    }
    yield { type: 'complete', path: [[sr, sc]], visitedCount: 1, distance: 0 }
    return
  }
  const gScore = new Map()
  const came = new Map()
  const open = minHeap()
  const closed = new Set()
  const sk = key(sr, sc)
  gScore.set(sk, 0)
  open.push([manhattan(sr, sc, er, ec), sr, sc])
  let visitedCount = 0
  while (open.size) {
    const node = open.pop()
    if (!node) break
    const [f, r, c] = node
    const k = key(r, c)
    const g0 = gScore.get(k) ?? 0
    const h0 = manhattan(r, c, er, ec)
    if (Math.abs(f - (g0 + h0)) > 1e-6) {
      // stale open entry
      continue
    }
    if (closed.has(k)) continue
    closed.add(k)
    visitedCount++
    yield { type: 'visit', r, c, phase: 'frontier', order: visitedCount, f, g: g0 }
    if (r === er && c === ec) {
      const path = reconstructPath(came, sr, sc, er, ec)
      for (const [pr, pc] of path) {
        yield { type: 'path', r: pr, c: pc }
      }
      yield { type: 'complete', path, visitedCount, distance: g0 }
      return
    }
    for (let t = 0; t < 4; t++) {
      const nr = r + DR[t]
      const nc = c + DC[t]
      if (!inBounds(nr, nc) || grid[nr][nc] === WALL) continue
      const nk = key(nr, nc)
      const tent = g0 + 1
      const gPrev = gScore.get(nk)
      if (gPrev == null || tent < gPrev) {
        came.set(nk, [r, c])
        gScore.set(nk, tent)
        const h = manhattan(nr, nc, er, ec)
        open.push([tent + h, nr, nc])
      }
    }
  }
  yield { type: 'complete', path: [], visitedCount, failed: true }
}

export const pathAlgos = {
  bfs: bfsMeta,
  dfs: dfsMeta,
  dijkstra: dijkstraMeta,
  aStar: aStarMeta,
}

/**
 * @param {string} id
 * @param {number[][]} grid
 * @param {[number, number]} start
 * @param {[number, number]} end
 */
export function getPathAlgorithmSteps(id, grid, start, end) {
  if (id === 'bfs') return bfsSteps(grid, start, end)
  if (id === 'dfs') return dfsSteps(grid, start, end)
  if (id === 'dijkstra') return dijkstraSteps(grid, start, end)
  if (id === 'aStar') return aStarSteps(grid, start, end)
  throw new Error(`Unknown path algo: ${id}`)
}

/**
 * @param {number} rows
 * @param {number} cols
 * @returns {number[][]} grid with 0 path, 1 wall
 */
export function generateMazeDepthFirst(rows, cols) {
  const g = Array.from({ length: rows }, () => Array(cols).fill(WALL))
  const stack = [[1, 1]]
  g[1][1] = OPEN
  const dirs = [
    [0, 2],
    [0, -2],
    [2, 0],
    [-2, 0],
  ]
  const shuffle = (arr) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
  }
  while (stack.length) {
    const [r, c] = stack[stack.length - 1]
    const neighbors = shuffle([...dirs])
      .map(([dr, dc]) => [r + dr, c + dc])
      .filter(([nr, nc]) => nr > 0 && nr < rows - 1 && nc > 0 && nc < cols - 1 && g[nr][nc] === WALL)
    if (neighbors.length) {
      const [nr, nc] = neighbors[Math.floor(Math.random() * neighbors.length)]
      g[nr][nc] = OPEN
      g[(r + nr) >> 1][(c + nc) >> 1] = OPEN
      stack.push([nr, nc])
    } else {
      stack.pop()
    }
  }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (g[r][c] === WALL) g[r][c] = WALL
  }
  return g
}

/**
 * @param {number[][]} baseGrid
 * @param {[number, number]} [sr, sc]
 * @param {[number, number]} [er, ec]
 * @returns {{ grid: number[][], start: [number, number], end: [number, number] }}
 */
export function findOpenPlacement(baseGrid, start, end) {
  const rows = baseGrid.length
  const cols = baseGrid[0].length
  const open = (r, c) => inBounds(r, c) && baseGrid[r][c] === OPEN
  if (
    open(start[0], start[1]) &&
    open(end[0], end[1]) &&
    (start[0] !== end[0] || start[1] !== end[1])
  ) {
    return { grid: baseGrid, start, end }
  }
  const cells = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (open(r, c)) cells.push([r, c])
    }
  }
  if (cells.length < 2) {
    return { grid: baseGrid, start, end }
  }
  return { grid: baseGrid, start: cells[0], end: cells[cells.length - 1] }
}

export function toAsyncIterator(gen) {
  return {
    async next() {
      return gen.next()
    },
    [Symbol.asyncIterator]() {
      return this
    },
  }
}
