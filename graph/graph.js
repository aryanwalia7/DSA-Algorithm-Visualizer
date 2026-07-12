/* ==========================================================================
   graph.js
   Steps are self-contained snapshots: { visited, activeVertex, activeEdge,
   treeEdges, dist, finalPath, finalEdges, text }. The renderer repaints the
   whole graph from the current step every time, so step-back/forward and
   play/pause all just work via StepPlayer.
   ========================================================================== */

const els = {
  graphType: document.getElementById('graphType'),
  numVertices: document.getElementById('numVertices'),
  edgesInput: document.getElementById('edgesInput'),
  buildBtn: document.getElementById('buildBtn'),
  algo: document.getElementById('algoSelect'),
  startInput: document.getElementById('startVertex'),
  goalInput: document.getElementById('goalVertex'),
  goalField: document.getElementById('goalField'),
  runBtn: document.getElementById('runBtn'),
  play: document.getElementById('playBtn'),
  step: document.getElementById('stepBtn'),
  back: document.getElementById('backBtn'),
  reset: document.getElementById('resetBtn'),
  speed: document.getElementById('speedRange'),
  stage: document.getElementById('stage'),
  log: document.getElementById('log'),
  code: document.getElementById('codeBlock'),
  codeFileLabel: document.getElementById('codeFileLabel'),
  lang: document.getElementById('langSelect'),
  badges: document.getElementById('badges'),
  progress: document.getElementById('progressLabel'),
};

let graph = null; // { vertices, edges, directed, positions }
const player = new StepPlayer({ baseDelay: 750, onStep: renderStep, onDone: () => setPlayingUI(false) });

/* ------------------------------------------------------------- parsing */

function parseEdges(str, directed) {
  const edgeList = str.split(',').map(s => s.trim()).filter(Boolean);
  const edges = [];
  const vset = new Set();

  function extractWeight(v) {
    const m = v.match(/\((\d+(?:\.\d+)?)\)$/);
    if (m) return { v: v.replace(/\(\d+(?:\.\d+)?\)$/, '').trim(), w: parseFloat(m[1]) };
    return { v, w: null };
  }

  for (const raw of edgeList) {
    let start, end;
    if (raw.includes('->')) [start, end] = raw.split('->').map(s => s.trim());
    else if (raw.includes('<-')) { const p = raw.split('<-').map(s => s.trim()); start = p[1]; end = p[0]; }
    else if (raw.includes('-')) [start, end] = raw.split('-').map(s => s.trim());
    else continue;

    let weight = null;
    const endParsed = extractWeight(end); end = endParsed.v; if (endParsed.w != null) weight = endParsed.w;
    if (weight == null) { const startParsed = extractWeight(start); start = startParsed.v; if (startParsed.w != null) weight = startParsed.w; }
    if (weight == null) weight = 1;

    vset.add(start); vset.add(end);
    edges.push({ start, end, weight });
  }
  return { vertices: Array.from(vset), edges };
}

function buildAdjList(vertices, edges, directed) {
  const adj = {};
  vertices.forEach(v => adj[v] = []);
  edges.forEach(({ start, end, weight }) => {
    adj[start].push({ v: end, w: weight });
    if (!directed && start !== end) adj[end].push({ v: start, w: weight });
  });
  return adj;
}

function layoutCircle(vertices) {
  const positions = {};
  const R = 170, cx = 220, cy = 220;
  vertices.forEach((v, i) => {
    const angle = (2 * Math.PI * i) / vertices.length - Math.PI / 2;
    positions[v] = { x: cx + R * Math.cos(angle), y: cy + R * Math.sin(angle) };
  });
  return positions;
}

/* --------------------------------------------------------------- build */

function buildGraph() {
  const directed = els.graphType.value === 'directed';
  const { vertices, edges } = parseEdges(els.edgesInput.value, directed);
  if (vertices.length === 0) { alert('Enter at least one edge, e.g. "1-2(4), 2-3(5)"'); return; }
  graph = { vertices, edges, directed, positions: layoutCircle(vertices) };
  els.startInput.value = vertices[0];
  els.goalInput.value = vertices[Math.min(3, vertices.length - 1)];
  renderGraph({});
  logLine(els.log, `<span class="tag">graph</span> ${vertices.length} vertices, ${edges.length} edges (${directed ? 'directed' : 'undirected'}). Choose an algorithm and run it.`, { replace: true });
  els.progress.textContent = 'Step 0 / 0';
}

/* ------------------------------------------------------------- drawing */

function renderGraph(state) {
  const { vertices, edges, directed, positions } = graph;
  const visited = new Set(state.visited || []);
  const treeEdges = new Set((state.treeEdges || []).map(e => edgeKey(e[0], e[1])));
  const finalEdges = new Set((state.finalEdges || []).map(e => edgeKey(e[0], e[1])));
  const finalPath = new Set(state.finalPath || []);
  const active = state.activeVertex;
  const activeEdge = state.activeEdge;
  const dist = state.dist || {};

  const svgNS = 'http://www.w3.org/2000/svg';
  const W = 440, H = 440;
  let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="420" xmlns="${svgNS}">`;

  // edges
  for (const e of edges) {
    const a = positions[e.start], b = positions[e.end];
    const key = edgeKey(e.start, e.end);
    let stroke = '#2a3441', width = 2;
    if (finalEdges.has(key)) { stroke = 'var(--bad)'; width = 3.5; }
    else if (treeEdges.has(key)) { stroke = 'var(--good)'; width = 3; }
    if (activeEdge && edgeKey(activeEdge[0], activeEdge[1]) === key) { stroke = 'var(--warn)'; width = 3.5; }
    svg += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${stroke}" stroke-width="${width}" />`;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    svg += `<text x="${mx}" y="${my - 6}" text-anchor="middle" font-size="11" font-family="IBM Plex Mono, monospace" fill="#8b98a5">${e.weight}</text>`;
    if (directed) {
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const tipX = mx + 9 * ux, tipY = my + 9 * uy;
      const leftX = mx - 9 * uy - 5 * ux, leftY = my + 9 * ux - 5 * uy;
      const rightX = mx + 9 * uy - 5 * ux, rightY = my - 9 * ux - 5 * uy;
      svg += `<polygon points="${tipX},${tipY} ${leftX},${leftY} ${rightX},${rightY}" fill="${stroke}" />`;
    }
  }

  // vertices
  for (const v of vertices) {
    const p = positions[v];
    let fill = '#3a4658', stroke = '#4a5568';
    if (finalPath.has(v)) { fill = 'var(--bad)'; stroke = 'var(--bad)'; }
    else if (visited.has(v)) { fill = 'var(--good)'; stroke = 'var(--good)'; }
    if (active === v) { fill = 'var(--warn)'; stroke = 'var(--warn)'; }
    svg += `<circle cx="${p.x}" cy="${p.y}" r="19" fill="${fill}" stroke="${stroke}" stroke-width="1.5" />`;
    svg += `<text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="12" font-weight="700" font-family="IBM Plex Mono, monospace" fill="#06131a">${v}</text>`;
    if (dist[v] !== undefined) {
      const label = dist[v] === Infinity ? '∞' : dist[v];
      svg += `<text x="${p.x}" y="${p.y - 26}" text-anchor="middle" font-size="11" font-family="IBM Plex Mono, monospace" fill="var(--accent)">${label}</text>`;
    }
  }

  svg += `</svg>`;
  els.stage.innerHTML = svg;
}

function edgeKey(a, b) { return [a, b].sort().join('~'); }

function renderStep(step, index, total) {
  renderGraph(step);
  logLine(els.log, step.text);
  els.progress.textContent = `Step ${index + 1} / ${total}`;
}

/* --------------------------------------------------------- algorithms */

function runBFS(start, goal) {
  const adj = buildAdjList(graph.vertices, graph.edges, graph.directed);
  const visited = [start], queue = [start], parent = { [start]: null }, treeEdges = [];
  const steps = [];
  steps.push({ visited: [...visited], activeVertex: start, treeEdges: [], text: `Start BFS at ${start}. Enqueue ${start}.` });
  while (queue.length) {
    const cur = queue.shift();
    for (const { v: nb } of adj[cur]) {
      steps.push({ visited: [...visited], activeVertex: cur, activeEdge: [cur, nb], treeEdges: [...treeEdges], text: `From ${cur}, look at neighbor ${nb}.` });
      if (!visited.includes(nb)) {
        visited.push(nb); parent[nb] = cur; queue.push(nb); treeEdges.push([cur, nb]);
        steps.push({ visited: [...visited], activeVertex: nb, treeEdges: [...treeEdges], text: `${nb} discovered — enqueue it.` });
        if (nb === goal) return finalizePath(steps, parent, start, goal, visited, treeEdges);
      }
    }
  }
  if (goal && !visited.includes(goal)) steps.push({ visited, treeEdges, text: `Finished. ${goal} is not reachable from ${start}.` });
  else steps.push({ visited, treeEdges, text: `BFS complete. Visited: ${visited.join(', ')}.` });
  return steps;
}

function runDFS(start, goal) {
  const adj = buildAdjList(graph.vertices, graph.edges, graph.directed);
  const visited = [], parent = { [start]: null }, treeEdges = [];
  const steps = [];
  function visit(u) {
    visited.push(u);
    steps.push({ visited: [...visited], activeVertex: u, treeEdges: [...treeEdges], text: `Visit ${u}.` });
    if (u === goal) return true;
    for (const { v: nb } of adj[u]) {
      steps.push({ visited: [...visited], activeVertex: u, activeEdge: [u, nb], treeEdges: [...treeEdges], text: `From ${u}, look at neighbor ${nb}.` });
      if (!visited.includes(nb)) {
        parent[nb] = u; treeEdges.push([u, nb]);
        if (visit(nb)) return true;
      }
    }
    return false;
  }
  const found = visit(start);
  if (goal) {
    if (found) return finalizePath(steps, parent, start, goal, visited, treeEdges);
    steps.push({ visited, treeEdges, text: `Finished. ${goal} is not reachable from ${start}.` });
  } else {
    steps.push({ visited, treeEdges, text: `DFS complete. Visited: ${visited.join(', ')}.` });
  }
  return steps;
}

function runDijkstra(start, goal) {
  const adj = buildAdjList(graph.vertices, graph.edges, graph.directed);
  const dist = {}, parent = {}, done = [], treeEdges = [];
  graph.vertices.forEach(v => dist[v] = Infinity);
  dist[start] = 0;
  const steps = [];
  const remaining = new Set(graph.vertices);
  steps.push({ visited: [], dist: { ...dist }, activeVertex: start, text: `Initialize distances. dist[${start}] = 0.` });
  while (remaining.size) {
    let u = null, best = Infinity;
    for (const v of remaining) if (dist[v] < best) { best = dist[v]; u = v; }
    if (u === null) break;
    remaining.delete(u); done.push(u);
    steps.push({ visited: [...done], dist: { ...dist }, activeVertex: u, treeEdges: [...treeEdges], text: `Settle ${u} (distance ${dist[u]}).` });
    if (u === goal) break;
    for (const { v: nb, w } of adj[u]) {
      steps.push({ visited: [...done], dist: { ...dist }, activeVertex: u, activeEdge: [u, nb], treeEdges: [...treeEdges], text: `Check edge ${u} → ${nb} (weight ${w}).` });
      if (dist[u] + w < dist[nb]) {
        dist[nb] = dist[u] + w; parent[nb] = u;
        treeEdges.push([u, nb]);
        steps.push({ visited: [...done], dist: { ...dist }, activeVertex: nb, treeEdges: [...treeEdges], text: `Relax: dist[${nb}] = ${dist[nb]}.` });
      }
    }
  }
  if (dist[goal] === Infinity) { steps.push({ visited: done, dist, text: `No path from ${start} to ${goal}.` }); return steps; }
  return finalizePath(steps, parent, start, goal, done, treeEdges, `Shortest distance: ${dist[goal]}.`);
}

function runPrim(start) {
  const adj = buildAdjList(graph.vertices, graph.edges, false);
  const key = {}, parent = {}, inMst = {}, treeEdges = [];
  graph.vertices.forEach(v => { key[v] = Infinity; parent[v] = null; inMst[v] = false; });
  key[start] = 0;
  const steps = [];
  let count = graph.vertices.length;
  const visited = [];
  steps.push({ visited: [], text: `Start Prim's MST at ${start}.` });
  while (count > 0) {
    let u = null, best = Infinity;
    for (const v of graph.vertices) if (!inMst[v] && key[v] < best) { best = key[v]; u = v; }
    if (u === null) break;
    inMst[u] = true; visited.push(u); count--;
    steps.push({ visited: [...visited], activeVertex: u, treeEdges: [...treeEdges], text: `Add ${u} to the MST.` });
    for (const { v: nb, w } of adj[u]) {
      steps.push({ visited: [...visited], activeVertex: u, activeEdge: [u, nb], treeEdges: [...treeEdges], text: `Check edge ${u} - ${nb} (weight ${w}).` });
      if (!inMst[nb] && w < key[nb]) {
        key[nb] = w; parent[nb] = u;
        steps.push({ visited: [...visited], activeVertex: nb, treeEdges: [...treeEdges], text: `Update best connection for ${nb} (weight ${w}).` });
      }
    }
  }
  for (const v of graph.vertices) if (parent[v] != null) treeEdges.push([parent[v], v]);
  steps.push({ visited, finalEdges: treeEdges, text: 'MST complete — highlighted in red.' });
  return steps;
}

function runKruskal() {
  const parent = {}, rank = {};
  graph.vertices.forEach(v => { parent[v] = v; rank[v] = 0; });
  function find(x) { return parent[x] === x ? x : (parent[x] = find(parent[x])); }
  function union(a, b) { const ra = find(a), rb = find(b); if (ra === rb) return false; if (rank[ra] < rank[rb]) parent[ra] = rb; else if (rank[rb] < rank[ra]) parent[rb] = ra; else { parent[rb] = ra; rank[ra]++; } return true; }

  const sorted = [...graph.edges].sort((a, b) => a.weight - b.weight);
  const treeEdges = [];
  const steps = [];
  steps.push({ visited: [], text: 'Sort all edges by weight, ascending.' });
  for (const e of sorted) {
    steps.push({ visited: [], treeEdges: [...treeEdges], activeEdge: [e.start, e.end], text: `Consider edge ${e.start} - ${e.end} (weight ${e.weight}).` });
    if (union(e.start, e.end)) {
      treeEdges.push([e.start, e.end]);
      steps.push({ visited: [], treeEdges: [...treeEdges], text: `Accepted — no cycle formed.` });
    } else {
      steps.push({ visited: [], treeEdges: [...treeEdges], text: `Rejected — would form a cycle.` });
    }
  }
  steps.push({ visited: [], finalEdges: treeEdges, text: 'MST complete — highlighted in red.' });
  return steps;
}

function finalizePath(steps, parent, start, goal, visited, treeEdges, extra = '') {
  const path = []; let node = goal;
  while (node !== undefined && node !== null) { path.push(node); node = parent[node]; }
  path.reverse();
  for (let i = 1; i <= path.length; i++) {
    steps.push({
      visited, treeEdges,
      finalPath: path.slice(0, i),
      finalEdges: path.slice(0, i - 1).map((v, idx) => [v, path[idx + 1]]),
      text: i === path.length ? `Path found: ${path.join(' → ')}. ${extra}` : `Tracing shortest path… ${path.slice(0, i).join(' → ')}`,
    });
  }
  return steps;
}

/* -------------------------------------------------------------- meta */

const ALGORITHMS = {
  BFS: { name: 'Breadth-First Search', needsGoal: true, run: (s, g) => runBFS(s, g), best: 'O(V + E)', avg: 'O(V + E)', worst: 'O(V + E)',
    code: {
      js: `<span class="kw">function</span> bfs(start, goal) {
  <span class="kw">const</span> q = [start], visited = <span class="kw">new</span> Set([start]);
  <span class="kw">while</span> (q.length) {
    <span class="kw">const</span> u = q.shift();
    <span class="kw">if</span> (u === goal) <span class="kw">return</span> path(u);
    <span class="kw">for</span> (<span class="kw">const</span> v <span class="kw">of</span> adj[u])
      <span class="kw">if</span> (!visited.has(v)) { visited.add(v); q.push(v); }
  }
}`,
      python: `from collections import deque

def bfs(adj, start, goal):
    visited = {start}
    queue = deque([start])
    parent = {start: None}
    while queue:
        u = queue.popleft()
        if u == goal:
            return build_path(parent, goal)
        for v in adj[u]:
            if v not in visited:
                visited.add(v)
                parent[v] = u
                queue.append(v)
    return None`,
      java: `static List<String> bfs(Map<String, List<String>> adj, String start, String goal) {
    Queue<String> queue = new LinkedList<>();
    Set<String> visited = new HashSet<>();
    Map<String, String> parent = new HashMap<>();
    queue.add(start); visited.add(start);
    while (!queue.isEmpty()) {
        String u = queue.poll();
        if (u.equals(goal)) return buildPath(parent, goal);
        for (String v : adj.get(u)) {
            if (!visited.contains(v)) {
                visited.add(v); parent.put(v, u); queue.add(v);
            }
        }
    }
    return null;
}`,
      cpp: `vector<string> bfs(unordered_map<string, vector<string>>& adj, string start, string goal) {
    queue<string> q;
    unordered_set<string> visited;
    unordered_map<string, string> parent;
    q.push(start); visited.insert(start);
    while (!q.empty()) {
        string u = q.front(); q.pop();
        if (u == goal) return buildPath(parent, goal);
        for (auto& v : adj[u]) {
            if (!visited.count(v)) {
                visited.insert(v);
                parent[v] = u;
                q.push(v);
            }
        }
    }
    return {};
}`,
      c: `/* Adjacency list as arrays; queue implemented with a fixed-size buffer. */
int bfs(int adj[][MAX], int degree[], int start, int goal, int parent[]) {
    int visited[MAX] = {0};
    int queue[MAX], head = 0, tail = 0;
    queue[tail++] = start; visited[start] = 1; parent[start] = -1;
    while (head < tail) {
        int u = queue[head++];
        if (u == goal) return 1;
        for (int i = 0; i < degree[u]; i++) {
            int v = adj[u][i];
            if (!visited[v]) {
                visited[v] = 1;
                parent[v] = u;
                queue[tail++] = v;
            }
        }
    }
    return 0;
}`,
    } },
  DFS: { name: 'Depth-First Search', needsGoal: false, run: (s, g) => runDFS(s, g), best: 'O(V + E)', avg: 'O(V + E)', worst: 'O(V + E)',
    code: {
      js: `<span class="kw">function</span> dfs(u, visited = <span class="kw">new</span> Set()) {
  visited.add(u);
  <span class="kw">for</span> (<span class="kw">const</span> v <span class="kw">of</span> adj[u])
    <span class="kw">if</span> (!visited.has(v)) dfs(v, visited);
}`,
      python: `def dfs(adj, u, visited=None):
    if visited is None:
        visited = set()
    visited.add(u)
    for v in adj[u]:
        if v not in visited:
            dfs(adj, v, visited)
    return visited`,
      java: `static void dfs(Map<String, List<String>> adj, String u, Set<String> visited) {
    visited.add(u);
    for (String v : adj.get(u)) {
        if (!visited.contains(v)) dfs(adj, v, visited);
    }
}`,
      cpp: `void dfs(unordered_map<string, vector<string>>& adj, string u, unordered_set<string>& visited) {
    visited.insert(u);
    for (auto& v : adj[u]) {
        if (!visited.count(v)) dfs(adj, v, visited);
    }
}`,
      c: `void dfs(int adj[][MAX], int degree[], int u, int visited[]) {
    visited[u] = 1;
    for (int i = 0; i < degree[u]; i++) {
        int v = adj[u][i];
        if (!visited[v]) dfs(adj, degree, v, visited);
    }
}`,
    } },
  Dijkstra: { name: "Dijkstra's Algorithm", needsGoal: true, run: (s, g) => runDijkstra(s, g), best: 'O(E log V)', avg: 'O(E log V)', worst: 'O(E log V)',
    code: {
      js: `<span class="kw">function</span> dijkstra(start) {
  <span class="kw">const</span> dist = { [start]: 0 };
  <span class="kw">const</span> pq = <span class="kw">new</span> MinHeap([start]);
  <span class="kw">while</span> (!pq.empty()) {
    <span class="kw">const</span> u = pq.pop();
    <span class="kw">for</span> (<span class="kw">const</span> { v, w } <span class="kw">of</span> adj[u])
      <span class="kw">if</span> (dist[u] + w &lt; (dist[v] ?? Infinity)) {
        dist[v] = dist[u] + w; pq.push(v);
      }
  }
}`,
      python: `import heapq

def dijkstra(adj, start):
    dist = {start: 0}
    pq = [(0, start)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist.get(u, float('inf')):
            continue
        for v, w in adj[u]:
            nd = d + w
            if nd < dist.get(v, float('inf')):
                dist[v] = nd
                heapq.heappush(pq, (nd, v))
    return dist`,
      java: `static Map<String, Integer> dijkstra(Map<String, List<int[]>> adj, String start) {
    Map<String, Integer> dist = new HashMap<>();
    PriorityQueue<Object[]> pq = new PriorityQueue<>((a, b) -> (int) a[0] - (int) b[0]);
    dist.put(start, 0);
    pq.add(new Object[]{0, start});
    while (!pq.isEmpty()) {
        Object[] top = pq.poll();
        int d = (int) top[0]; String u = (String) top[1];
        if (d > dist.getOrDefault(u, Integer.MAX_VALUE)) continue;
        for (int[] edge : adj.get(u)) {
            // edge = { neighborIndex, weight } in a real impl
        }
    }
    return dist;
}`,
      cpp: `unordered_map<string, int> dijkstra(unordered_map<string, vector<pair<string,int>>>& adj, string start) {
    unordered_map<string, int> dist;
    priority_queue<pair<int,string>, vector<pair<int,string>>, greater<>> pq;
    dist[start] = 0;
    pq.push({0, start});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto& [v, w] : adj[u]) {
            int nd = d + w;
            if (!dist.count(v) || nd < dist[v]) {
                dist[v] = nd;
                pq.push({nd, v});
            }
        }
    }
    return dist;
}`,
      c: `/* Simplified O(V^2) Dijkstra without a priority queue — fine for small graphs. */
void dijkstra(int graph[][MAX], int n, int start, int dist[]) {
    int visited[MAX] = {0};
    for (int i = 0; i < n; i++) dist[i] = INT_MAX;
    dist[start] = 0;
    for (int count = 0; count < n - 1; count++) {
        int u = -1, best = INT_MAX;
        for (int i = 0; i < n; i++)
            if (!visited[i] && dist[i] < best) { best = dist[i]; u = i; }
        if (u == -1) break;
        visited[u] = 1;
        for (int v = 0; v < n; v++) {
            if (graph[u][v] && !visited[v] && dist[u] + graph[u][v] < dist[v]) {
                dist[v] = dist[u] + graph[u][v];
            }
        }
    }
}`,
    } },
  Prim: { name: "Prim's MST", needsGoal: false, run: (s) => runPrim(s), best: 'O(E log V)', avg: 'O(E log V)', worst: 'O(E log V)',
    code: {
      js: `<span class="kw">function</span> prim(start) {
  <span class="kw">const</span> key = { [start]: 0 }, inMst = <span class="kw">new</span> Set();
  <span class="kw">while</span> (inMst.size &lt; V) {
    <span class="kw">const</span> u = minKeyVertex(key, inMst);
    inMst.add(u);
    <span class="kw">for</span> (<span class="kw">const</span> { v, w } <span class="kw">of</span> adj[u])
      <span class="kw">if</span> (!inMst.has(v) && w &lt; key[v]) key[v] = w;
  }
}`,
      python: `def prim(adj, vertices, start):
    key = {v: float('inf') for v in vertices}
    parent = {v: None for v in vertices}
    key[start] = 0
    in_mst = set()
    while len(in_mst) < len(vertices):
        u = min((v for v in vertices if v not in in_mst), key=lambda v: key[v])
        in_mst.add(u)
        for v, w in adj[u]:
            if v not in in_mst and w < key[v]:
                key[v] = w
                parent[v] = u
    return parent`,
      java: `static Map<String, String> prim(Map<String, List<int[]>> adj, List<String> vertices, String start) {
    Map<String, Integer> key = new HashMap<>();
    Map<String, String> parent = new HashMap<>();
    Set<String> inMst = new HashSet<>();
    for (String v : vertices) key.put(v, Integer.MAX_VALUE);
    key.put(start, 0);
    while (inMst.size() < vertices.size()) {
        String u = minKeyVertex(key, inMst, vertices);
        inMst.add(u);
        // relax edges of u using adjacency list...
    }
    return parent;
}`,
      cpp: `unordered_map<string,string> prim(unordered_map<string, vector<pair<string,int>>>& adj, vector<string>& vertices, string start) {
    unordered_map<string,int> key;
    unordered_map<string,string> parent;
    unordered_set<string> inMst;
    for (auto& v : vertices) key[v] = INT_MAX;
    key[start] = 0;
    while (inMst.size() < vertices.size()) {
        string u = minKeyVertex(key, inMst, vertices);
        inMst.insert(u);
        for (auto& [v, w] : adj[u]) {
            if (!inMst.count(v) && w < key[v]) { key[v] = w; parent[v] = u; }
        }
    }
    return parent;
}`,
      c: `/* Adjacency-matrix Prim's, O(V^2) — simple and fine for small graphs. */
void prim(int graph[][MAX], int n, int parent[]) {
    int key[MAX], inMst[MAX] = {0};
    for (int i = 0; i < n; i++) key[i] = INT_MAX;
    key[0] = 0; parent[0] = -1;
    for (int count = 0; count < n - 1; count++) {
        int u = -1, best = INT_MAX;
        for (int i = 0; i < n; i++)
            if (!inMst[i] && key[i] < best) { best = key[i]; u = i; }
        inMst[u] = 1;
        for (int v = 0; v < n; v++) {
            if (graph[u][v] && !inMst[v] && graph[u][v] < key[v]) {
                key[v] = graph[u][v];
                parent[v] = u;
            }
        }
    }
}`,
    } },
  Kruskal: { name: "Kruskal's MST", needsGoal: false, run: () => runKruskal(), best: 'O(E log E)', avg: 'O(E log E)', worst: 'O(E log E)',
    code: {
      js: `<span class="kw">function</span> kruskal(edges) {
  edges.sort((a, b) => a.w - b.w);
  <span class="kw">const</span> dsu = <span class="kw">new</span> UnionFind(V);
  <span class="kw">const</span> mst = [];
  <span class="kw">for</span> (<span class="kw">const</span> e <span class="kw">of</span> edges)
    <span class="kw">if</span> (dsu.union(e.u, e.v)) mst.push(e);
  <span class="kw">return</span> mst;
}`,
      python: `def find(parent, x):
    if parent[x] != x:
        parent[x] = find(parent, parent[x])
    return parent[x]

def union(parent, rank, a, b):
    ra, rb = find(parent, a), find(parent, b)
    if ra == rb:
        return False
    if rank[ra] < rank[rb]:
        parent[ra] = rb
    elif rank[rb] < rank[ra]:
        parent[rb] = ra
    else:
        parent[rb] = ra
        rank[ra] += 1
    return True

def kruskal(vertices, edges):
    parent = {v: v for v in vertices}
    rank = {v: 0 for v in vertices}
    mst = []
    for u, v, w in sorted(edges, key=lambda e: e[2]):
        if union(parent, rank, u, v):
            mst.append((u, v, w))
    return mst`,
      java: `static List<int[]> kruskal(int n, List<int[]> edges) {
    edges.sort((a, b) -> a[2] - b[2]); // sort by weight
    UnionFind dsu = new UnionFind(n);
    List<int[]> mst = new ArrayList<>();
    for (int[] e : edges) {
        if (dsu.union(e[0], e[1])) mst.add(e);
    }
    return mst;
}`,
      cpp: `vector<Edge> kruskal(int n, vector<Edge> edges) {
    sort(edges.begin(), edges.end(), [](auto& a, auto& b) { return a.weight < b.weight; });
    UnionFind dsu(n);
    vector<Edge> mst;
    for (auto& e : edges) {
        if (dsu.unite(e.u, e.v)) mst.push_back(e);
    }
    return mst;
}`,
      c: `int find(int parent[], int x) {
    while (parent[x] != x) x = parent[x];
    return x;
}

void kruskal(Edge edges[], int m, int n) {
    qsort(edges, m, sizeof(Edge), compareByWeight);
    int parent[MAX];
    for (int i = 0; i < n; i++) parent[i] = i;
    for (int i = 0; i < m; i++) {
        int ru = find(parent, edges[i].u);
        int rv = find(parent, edges[i].v);
        if (ru != rv) {
            parent[ru] = rv;
            /* accept edges[i] into the MST */
        }
    }
}`,
    } },
};

function tierFor() { return 'warn'; }

function loadAlgorithm() {
  const key = els.algo.value;
  const algo = ALGORITHMS[key];
  renderCodeBlock(els.code, algo.code, els.lang.value);
  els.codeFileLabel.textContent = LANG_EXT[els.lang.value];
  els.goalField.style.display = algo.needsGoal ? 'flex' : 'none';
  renderBadges(els.badges, [
    { label: 'Best', value: algo.best, tier: 'warn' },
    { label: 'Average', value: algo.avg, tier: 'warn' },
    { label: 'Worst', value: algo.worst, tier: 'warn' },
  ]);
}

function runAlgorithm() {
  if (!graph) { alert('Build the graph first.'); return; }
  const key = els.algo.value;
  const algo = ALGORITHMS[key];
  const start = els.startInput.value.trim();
  const goal = els.goalInput.value.trim();
  if (!graph.vertices.includes(start)) { alert(`Start vertex "${start}" not found.`); return; }
  if (algo.needsGoal && !graph.vertices.includes(goal)) { alert(`Goal vertex "${goal}" not found.`); return; }

  const steps = algo.run(start, goal);
  player.setSteps(steps);
  els.log.innerHTML = '';
  logLine(els.log, `<span class="tag">running</span> ${algo.name} from ${start}${algo.needsGoal ? ' to ' + goal : ''}.`);
  renderGraph({});
  els.progress.textContent = `Step 0 / ${steps.length}`;
  setPlayingUI(false);
}

function setPlayingUI(isPlaying) { els.play.textContent = isPlaying ? '⏸ Pause' : '▶ Play'; }

/* -------------------------------------------------------------- events */

els.buildBtn.addEventListener('click', buildGraph);
els.algo.addEventListener('change', loadAlgorithm);
els.lang.addEventListener('change', () => {
  const algo = ALGORITHMS[els.algo.value];
  renderCodeBlock(els.code, algo.code, els.lang.value);
  els.codeFileLabel.textContent = LANG_EXT[els.lang.value];
});
els.runBtn.addEventListener('click', runAlgorithm);
els.play.addEventListener('click', () => { if (player.playing) { player.pause(); setPlayingUI(false); } else { player.play(); setPlayingUI(true); } });
els.step.addEventListener('click', () => { player.pause(); setPlayingUI(false); player.stepForward(); });
els.back.addEventListener('click', () => { player.pause(); setPlayingUI(false); player.stepBack(); if (player.index === -1 && graph) renderGraph({}); });
els.reset.addEventListener('click', () => { if (graph) runAlgorithm(); });
els.speed.addEventListener('input', () => player.setSpeed(Number(els.speed.value)));

loadAlgorithm();
buildGraph();
