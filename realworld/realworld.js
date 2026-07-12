/* ==========================================================================
   realworld.js — Tower of Hanoi, 0/1 Knapsack (DP table), and a real
   (not simulated) nearest-neighbor TSP heuristic.
   ========================================================================== */

const els = {
  problem: document.getElementById('problemSelect'),
  hanoiField: document.getElementById('hanoiField'),
  hanoiDisks: document.getElementById('hanoiDisks'),
  knapsackField: document.getElementById('knapsackField'),
  knapsackCapacityField: document.getElementById('knapsackCapacityField'),
  knapsackItems: document.getElementById('knapsackItems'),
  knapsackCapacity: document.getElementById('knapsackCapacity'),
  tspField: document.getElementById('tspField'),
  tspCities: document.getElementById('tspCities'),
  buildBtn: document.getElementById('buildBtn'),
  play: document.getElementById('playBtn'),
  step: document.getElementById('stepBtn'),
  back: document.getElementById('backBtn'),
  reset: document.getElementById('resetBtn'),
  speed: document.getElementById('speedRange'),
  stage: document.getElementById('stage'),
  log: document.getElementById('log'),
  code: document.getElementById('codeBlock'),
  badges: document.getElementById('badges'),
  progress: document.getElementById('progressLabel'),
  extra: document.getElementById('extra'),
};

let problemData = null;
const player = new StepPlayer({ baseDelay: 550, onStep: renderStep, onDone: onPlaybackDone });

const CODE = {
  hanoi: `<span class="kw">function</span> hanoi(n, from, to, aux) {
  <span class="kw">if</span> (n === 1) { move(from, to); <span class="kw">return</span>; }
  hanoi(n - 1, from, aux, to);
  move(from, to);
  hanoi(n - 1, aux, to, from);
}`,
  knapsack: `<span class="kw">function</span> knapsack(items, capacity) {
  <span class="kw">const</span> dp = Array(items.length + 1)
    .fill(null).map(() => Array(capacity + 1).fill(0));
  <span class="kw">for</span> (<span class="kw">let</span> i = 1; i &lt;= items.length; i++)
    <span class="kw">for</span> (<span class="kw">let</span> w = 0; w &lt;= capacity; w++) {
      <span class="kw">const</span> it = items[i - 1];
      dp[i][w] = it.weight &lt;= w
        ? Math.max(dp[i-1][w], dp[i-1][w-it.weight] + it.value)
        : dp[i-1][w];
    }
  <span class="kw">return</span> dp[items.length][capacity];
}`,
  tsp: `<span class="kw">function</span> nearestNeighborTSP(cities, start = 0) {
  <span class="kw">const</span> visited = <span class="kw">new</span> Set([start]);
  <span class="kw">const</span> route = [start];
  <span class="kw">while</span> (visited.size &lt; cities.length) {
    <span class="kw">const</span> last = route[route.length - 1];
    <span class="kw">let</span> next = -1, best = Infinity;
    <span class="kw">for</span> (<span class="kw">let</span> j = 0; j &lt; cities.length; j++) {
      <span class="kw">if</span> (visited.has(j)) <span class="kw">continue</span>;
      <span class="kw">const</span> d = dist(cities[last], cities[j]);
      <span class="kw">if</span> (d &lt; best) { best = d; next = j; }
    }
    visited.add(next); route.push(next);
  }
  <span class="kw">return</span> route;
}`,
};

const COMPLEXITY = {
  hanoi:    [{ label: 'Time', value: 'O(2ⁿ)', tier: 'bad' }, { label: 'Space', value: 'O(n)', tier: 'good' }],
  knapsack: [{ label: 'Time', value: 'O(n·W)', tier: 'warn' }, { label: 'Space', value: 'O(n·W)', tier: 'warn' }],
  tsp:      [{ label: 'Time', value: 'O(n²)', tier: 'warn' }, { label: 'Note', value: 'heuristic, not optimal', tier: '' }],
};

function updateProblemUI() {
  const p = els.problem.value;
  els.hanoiField.style.display = p === 'hanoi' ? 'flex' : 'none';
  els.knapsackField.style.display = p === 'knapsack' ? 'flex' : 'none';
  els.knapsackCapacityField.style.display = p === 'knapsack' ? 'flex' : 'none';
  els.tspField.style.display = p === 'tsp' ? 'flex' : 'none';
  els.code.innerHTML = CODE[p];
  renderBadges(els.badges, COMPLEXITY[p]);
}

/* --------------------------------------------------------------- Hanoi */

function buildHanoi() {
  const n = clampInt(els.hanoiDisks.value, 1, 8, 4);
  const pegs = [Array.from({ length: n }, (_, i) => n - i), [], []];
  const steps = [];
  function solve(count, from, to, aux, state) {
    if (count === 0) return;
    solve(count - 1, from, aux, to, state);
    const disk = state[from].pop();
    state[to].push(disk);
    steps.push({ pegs: state.map(p => [...p]), text: `Move disk ${disk} from peg ${['A', 'B', 'C'][from]} to peg ${['A', 'B', 'C'][to]}.` });
    solve(count - 1, aux, to, from, state);
  }
  const state = pegs.map(p => [...p]);
  steps.unshift({ pegs: state.map(p => [...p]), text: `Start: ${n} disks stacked on peg A.` });
  solve(n, 0, 2, 1, state);
  problemData = { type: 'hanoi', n, steps };
  player.setSteps(steps);
  els.log.innerHTML = '';
  logLine(els.log, `<span class="tag">hanoi</span> Solving Tower of Hanoi with ${n} disks — minimum moves: ${2 ** n - 1}.`);
  renderHanoi(pegs);
  els.progress.textContent = `Step 0 / ${steps.length}`;
  els.extra.innerHTML = '';
}

function renderHanoi(pegs) {
  const pegX = [90, 260, 430];
  const baseY = 260, pegHeight = 160;
  let svg = `<svg viewBox="0 0 520 300" width="100%" height="300" xmlns="http://www.w3.org/2000/svg">`;
  svg += `<line x1="20" y1="${baseY + 8}" x2="500" y2="${baseY + 8}" stroke="#2a3441" stroke-width="3" />`;
  pegX.forEach((x, i) => {
    svg += `<rect x="${x - 4}" y="${baseY - pegHeight}" width="8" height="${pegHeight}" fill="#2a3441" rx="3" />`;
    svg += `<text x="${x}" y="${baseY + 26}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" fill="#5b6779">${['A','B','C'][i]}</text>`;
  });
  const colors = ['var(--accent)', 'var(--accent-2)', 'var(--good)', 'var(--warn)', 'var(--bad)', '#67e8f9', '#f472b6', '#a3e635'];
  pegs.forEach((peg, i) => {
    peg.forEach((disk, stackIdx) => {
      const w = 20 + disk * 16;
      const x = pegX[i] - w / 2;
      const y = baseY - (stackIdx + 1) * 20;
      svg += `<rect x="${x}" y="${y}" width="${w}" height="16" rx="4" fill="${colors[(disk - 1) % colors.length]}" />`;
      svg += `<text x="${pegX[i]}" y="${y + 12}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="700" fill="#06131a">${disk}</text>`;
    });
  });
  svg += `</svg>`;
  els.stage.innerHTML = svg;
}

/* ------------------------------------------------------------ Knapsack */

function parseItems(str) {
  return str.split(',').map(s => s.trim()).filter(Boolean).map((s, i) => {
    const [w, v] = s.split('-').map(x => parseInt(x.trim(), 10));
    return { id: i + 1, weight: w, value: v };
  }).filter(it => !Number.isNaN(it.weight) && !Number.isNaN(it.value));
}

function buildKnapsack() {
  const items = parseItems(els.knapsackItems.value);
  const capacity = clampInt(els.knapsackCapacity.value, 1, 40, 10);
  if (items.length === 0) { alert('Enter items as weight-value pairs, e.g. 2-3,3-4'); return; }
  const rows = items.length + 1, cols = capacity + 1;
  const dp = Array.from({ length: rows }, () => Array(cols).fill(0));
  const steps = [];
  steps.push({ dp: dp.map(r => [...r]), items, capacity, text: `DP table initialized: dp[i][w] = best value using first i items within capacity w.` });
  for (let i = 1; i < rows; i++) {
    for (let w = 0; w < cols; w++) {
      const it = items[i - 1];
      if (it.weight <= w) dp[i][w] = Math.max(dp[i - 1][w], dp[i - 1][w - it.weight] + it.value);
      else dp[i][w] = dp[i - 1][w];
      steps.push({ dp: dp.map(r => [...r]), items, capacity, activeCell: [i, w], text: `dp[${i}][${w}] considering item ${it.id} (w=${it.weight}, v=${it.value}) → ${dp[i][w]}` });
    }
  }
  steps.push({ dp: dp.map(r => [...r]), items, capacity, text: `Optimal value: ${dp[items.length][capacity]}.` });
  problemData = { type: 'knapsack', items, capacity, dp, steps };
  player.setSteps(steps);
  els.log.innerHTML = '';
  logLine(els.log, `<span class="tag">knapsack</span> ${items.length} items, capacity ${capacity}.`);
  renderKnapsack(Array.from({ length: rows }, () => Array(cols).fill(0)), items, capacity, null);
  els.progress.textContent = `Step 0 / ${steps.length}`;
  els.extra.innerHTML = '';
}

function renderKnapsack(dp, items, capacity, activeCell) {
  let html = '<div style="overflow-x:auto;"><table style="border-collapse:collapse; font-family:var(--font-mono); font-size:12px;">';
  html += '<tr><td></td>' + Array.from({ length: capacity + 1 }, (_, w) => `<td style="padding:4px 8px; color:var(--text-faint);">${w}</td>`).join('') + '</tr>';
  for (let i = 0; i < dp.length; i++) {
    html += `<tr><td style="padding:4px 8px; color:var(--text-faint);">${i === 0 ? '∅' : 'i' + i}</td>`;
    for (let w = 0; w < dp[i].length; w++) {
      const isActive = activeCell && activeCell[0] === i && activeCell[1] === w;
      html += `<td style="padding:4px 8px; text-align:center; border:1px solid var(--border); ${isActive ? 'background:var(--warn); color:#06131a; font-weight:700;' : 'color:var(--text-dim);'}">${dp[i][w]}</td>`;
    }
    html += '</tr>';
  }
  html += '</table></div>';
  els.stage.innerHTML = html;
}

function showKnapsackResult() {
  const { dp, items, capacity } = problemData;
  let w = capacity;
  const chosen = [];
  for (let i = items.length; i > 0; i--) {
    if (dp[i][w] !== dp[i - 1][w]) { chosen.push(items[i - 1]); w -= items[i - 1].weight; }
  }
  chosen.reverse();
  els.extra.innerHTML = `<div class="panel"><b style="color:var(--good);">Optimal value: ${dp[items.length][capacity]}</b><br/>Selected items: ${chosen.map(it => `#${it.id} (w=${it.weight}, v=${it.value})`).join(', ') || 'none'}</div>`;
}

/* ----------------------------------------------------------------- TSP */

function buildTSP() {
  const n = clampInt(els.tspCities.value, 3, 15, 6);
  const R = 170, cx = 220, cy = 200;
  const cities = Array.from({ length: n }, (_, i) => {
    const angleJitter = (Math.random() - 0.5) * 0.35;
    const radiusJitter = R * (0.65 + Math.random() * 0.35);
    const angle = (2 * Math.PI * i) / n + angleJitter;
    return { x: cx + radiusJitter * Math.cos(angle), y: cy + radiusJitter * Math.sin(angle) };
  });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const visited = new Set([0]);
  const route = [0];
  const steps = [];
  steps.push({ cities, route: [0], text: `Start at city 1.` });
  while (visited.size < cities.length) {
    const last = route[route.length - 1];
    let best = Infinity, next = -1;
    for (let j = 0; j < cities.length; j++) {
      if (visited.has(j)) continue;
      steps.push({ cities, route: [...route], considering: j, text: `From city ${last + 1}, consider city ${j + 1} (distance ${dist(cities[last], cities[j]).toFixed(0)}).` });
      const d = dist(cities[last], cities[j]);
      if (d < best) { best = d; next = j; }
    }
    visited.add(next); route.push(next);
    steps.push({ cities, route: [...route], text: `Nearest unvisited city is ${next + 1} — travel there.` });
  }
  route.push(0);
  steps.push({ cities, route: [...route], text: `Return to start. Total tour: ${route.map(i => i + 1).join(' → ')}.` });
  problemData = { type: 'tsp', cities, steps };
  player.setSteps(steps);
  els.log.innerHTML = '';
  logLine(els.log, `<span class="tag">tsp</span> Nearest-neighbor heuristic over ${n} cities (not guaranteed optimal).`);
  renderTSP(cities, [], -1);
  els.progress.textContent = `Step 0 / ${steps.length}`;
  els.extra.innerHTML = '';
}

function renderTSP(cities, route, considering) {
  let svg = `<svg viewBox="0 0 440 400" width="100%" height="400" xmlns="http://www.w3.org/2000/svg">`;
  for (let i = 0; i < route.length - 1; i++) {
    const a = cities[route[i]], b = cities[route[i + 1]];
    svg += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="var(--good)" stroke-width="2.5" />`;
  }
  if (considering >= 0 && route.length) {
    const a = cities[route[route.length - 1]], b = cities[considering];
    svg += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="var(--warn)" stroke-width="2" stroke-dasharray="4 4" />`;
  }
  cities.forEach((c, i) => {
    const visited = route.includes(i);
    const fill = considering === i ? 'var(--warn)' : visited ? 'var(--good)' : '#3a4658';
    svg += `<circle cx="${c.x}" cy="${c.y}" r="15" fill="${fill}" stroke="#1a212c" stroke-width="1.5" />`;
    svg += `<text x="${c.x}" y="${c.y + 4}" text-anchor="middle" font-size="11" font-weight="700" font-family="IBM Plex Mono, monospace" fill="#06131a">${i + 1}</text>`;
  });
  svg += `</svg>`;
  els.stage.innerHTML = svg;
}

/* -------------------------------------------------------------- render */

function renderStep(step, index, total) {
  if (problemData.type === 'hanoi') renderHanoi(step.pegs);
  else if (problemData.type === 'knapsack') renderKnapsack(step.dp, step.items, step.capacity, step.activeCell);
  else if (problemData.type === 'tsp') renderTSP(step.cities, step.route, step.considering ?? -1);
  logLine(els.log, step.text);
  els.progress.textContent = `Step ${index + 1} / ${total}`;
}

function onPlaybackDone() {
  setPlayingUI(false);
  if (problemData && problemData.type === 'knapsack') showKnapsackResult();
}

function setPlayingUI(isPlaying) { els.play.textContent = isPlaying ? '⏸ Pause' : '▶ Play'; }

function build() {
  const p = els.problem.value;
  if (p === 'hanoi') buildHanoi();
  else if (p === 'knapsack') buildKnapsack();
  else if (p === 'tsp') buildTSP();
}

els.problem.addEventListener('change', () => { updateProblemUI(); build(); });
els.buildBtn.addEventListener('click', build);
els.play.addEventListener('click', () => { if (player.playing) { player.pause(); setPlayingUI(false); } else { player.play(); setPlayingUI(true); } });
els.step.addEventListener('click', () => { player.pause(); setPlayingUI(false); player.stepForward(); });
els.back.addEventListener('click', () => { player.pause(); setPlayingUI(false); player.stepBack(); });
els.reset.addEventListener('click', build);
els.speed.addEventListener('input', () => player.setSpeed(Number(els.speed.value)));

updateProblemUI();
build();
