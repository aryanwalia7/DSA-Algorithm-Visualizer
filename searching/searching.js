const els = {
  input: document.getElementById('arrayInput'),
  target: document.getElementById('targetInput'),
  algo: document.getElementById('algoSelect'),
  applyBtn: document.getElementById('applyBtn'),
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
  result: document.getElementById('resultLabel'),
};

let baseArray = parseNumberList(els.input.value, { min: -999, max: 999 }).sort((a, b) => a - b);
els.input.value = baseArray.join(', ');

const player = new StepPlayer({ baseDelay: 750, onStep: renderStep, onDone: () => setPlayingUI(false) });

function linearSearchSteps(arr, target) {
  const steps = [];
  for (let i = 0; i < arr.length; i++) {
    steps.push({ check: i, found: -1, text: `Check index ${i}: is ${arr[i]} === ${target}?` });
    if (arr[i] === target) {
      steps.push({ found: i, text: `Found ${target} at index ${i}.` });
      return steps;
    }
  }
  steps.push({ found: -2, text: `${target} is not in the array.` });
  return steps;
}

function binarySearchSteps(arr, target) {
  const steps = [];
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    steps.push({ range: [lo, hi], check: mid, found: -1, text: `Range [${lo}, ${hi}] → mid = ${mid} (value ${arr[mid]})` });
    if (arr[mid] === target) { steps.push({ found: mid, text: `Found ${target} at index ${mid}.` }); return steps; }
    if (arr[mid] < target) { steps.push({ range: [mid + 1, hi], text: `${arr[mid]} < ${target} → search right half.` }); lo = mid + 1; }
    else { steps.push({ range: [lo, mid - 1], text: `${arr[mid]} > ${target} → search left half.` }); hi = mid - 1; }
  }
  steps.push({ found: -2, text: `${target} is not in the array.` });
  return steps;
}

const ALGORITHMS = {
  linear: {
    name: 'Linear Search', fn: linearSearchSteps, best: 'O(1)', avg: 'O(n)', worst: 'O(n)', needsSorted: false,
    code: {
      js: `<span class="kw">function</span> linearSearch(a, target) {
  <span class="kw">for</span> (<span class="kw">let</span> i = 0; i &lt; a.length; i++) {
    <span class="kw">if</span> (a[i] === target) <span class="kw">return</span> i;
  }
  <span class="kw">return</span> -1;
}`,
      python: `def linear_search(a, target):
    for i, value in enumerate(a):
        if value == target:
            return i
    return -1`,
      java: `static int linearSearch(int[] a, int target) {
    for (int i = 0; i < a.length; i++) {
        if (a[i] == target) return i;
    }
    return -1;
}`,
      cpp: `int linearSearch(vector<int>& a, int target) {
    for (int i = 0; i < (int)a.size(); i++) {
        if (a[i] == target) return i;
    }
    return -1;
}`,
      c: `int linearSearch(int a[], int n, int target) {
    for (int i = 0; i < n; i++) {
        if (a[i] == target) return i;
    }
    return -1;
}`,
    },
  },
  binary: {
    name: 'Binary Search', fn: binarySearchSteps, best: 'O(1)', avg: 'O(log n)', worst: 'O(log n)', needsSorted: true,
    code: {
      js: `<span class="kw">function</span> binarySearch(a, target) {
  <span class="kw">let</span> lo = 0, hi = a.length - 1;
  <span class="kw">while</span> (lo &lt;= hi) {
    <span class="kw">const</span> mid = (lo + hi) &gt;&gt; 1;
    <span class="kw">if</span> (a[mid] === target) <span class="kw">return</span> mid;
    <span class="kw">if</span> (a[mid] &lt; target) lo = mid + 1;
    <span class="kw">else</span> hi = mid - 1;
  }
  <span class="kw">return</span> -1;
}`,
      python: `def binary_search(a, target):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
      java: `static int binarySearch(int[] a, int target) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
      cpp: `int binarySearch(vector<int>& a, int target) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
      c: `int binarySearch(int a[], int n, int target) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
    },
  },
};

function tierFor(bigO) {
  if (bigO === 'O(1)' || bigO === 'O(log n)') return 'good';
  if (bigO === 'O(n log n)') return 'warn';
  return bigO === 'O(n)' ? 'warn' : 'bad';
}

function renderCells(arr, { range: rng = null, check = -1, found = -1 } = {}) {
  els.stage.innerHTML = `<div class="bars" style="align-items:stretch; height:auto;">${arr.map((v, i) => {
    let cls = 'bar';
    const inRange = rng ? (i >= rng[0] && i <= rng[1]) : true;
    if (found === i) cls += ' sorted';
    else if (check === i) cls += ' swap';
    else if (!inRange) cls += ''; // dim via opacity below
    const style = `height:64px; display:flex; align-items:center; justify-content:center; flex:0 0 42px; opacity:${inRange ? 1 : 0.25};`;
    return `<div class="${cls}" style="${style}"><span class="bar__label" style="position:static; color:#06131a;">${v}</span></div>`;
  }).join('')}</div><div class="mono" style="margin-top:10px; color:var(--text-faint); font-size:0.78rem;">index: ${arr.map((_, i) => String(i).padStart(2, ' ')).join(' ')}</div>`;
}

function renderStep(step, index, total) {
  renderCells(baseArray, step);
  logLine(els.log, step.text);
  els.progress.textContent = `Step ${index + 1} / ${total}`;
  if (step.found !== undefined && step.found >= -1 === false) return;
  if (step.found === undefined) return;
  if (step.found >= 0) els.result.textContent = `✓ Found at index ${step.found}`;
  else if (step.found === -2) els.result.textContent = `✗ Not found`;
  else els.result.textContent = '';
}

function loadAlgorithm() {
  const key = els.algo.value;
  const algo = ALGORITHMS[key];
  renderCodeBlock(els.code, algo.code, els.lang.value);
  els.codeFileLabel.textContent = LANG_EXT[els.lang.value];
  renderBadges(els.badges, [
    { label: 'Best', value: algo.best, tier: tierFor(algo.best) },
    { label: 'Average', value: algo.avg, tier: tierFor(algo.avg) },
    { label: 'Worst', value: algo.worst, tier: tierFor(algo.worst) },
  ]);
  buildSteps();
}

function buildSteps() {
  const key = els.algo.value;
  const algo = ALGORITHMS[key];
  if (algo.needsSorted) baseArray = [...baseArray].sort((a, b) => a - b);
  els.input.value = baseArray.join(', ');
  const target = clampInt(els.target.value, -999, 999, baseArray[0] ?? 0);
  const steps = algo.fn(baseArray, target);
  player.setSteps(steps);
  els.log.innerHTML = '';
  els.result.textContent = '';
  logLine(els.log, `<span class="tag">ready</span> ${algo.name} for target ${target} over ${baseArray.length} elements.`);
  renderCells(baseArray, {});
  els.progress.textContent = `Step 0 / ${steps.length}`;
  setPlayingUI(false);
}

function setPlayingUI(isPlaying) { els.play.textContent = isPlaying ? '⏸ Pause' : '▶ Play'; }

els.applyBtn.addEventListener('click', () => {
  const parsed = parseNumberList(els.input.value, { min: -999, max: 999 });
  if (parsed.length < 1) { alert('Enter at least 1 number.'); return; }
  baseArray = parsed;
  buildSteps();
});
els.algo.addEventListener('change', loadAlgorithm);
els.lang.addEventListener('change', () => {
  const algo = ALGORITHMS[els.algo.value];
  renderCodeBlock(els.code, algo.code, els.lang.value);
  els.codeFileLabel.textContent = LANG_EXT[els.lang.value];
});
els.play.addEventListener('click', () => { if (player.playing) { player.pause(); setPlayingUI(false); } else { player.play(); setPlayingUI(true); } });
els.step.addEventListener('click', () => { player.pause(); setPlayingUI(false); player.stepForward(); });
els.back.addEventListener('click', () => { player.pause(); setPlayingUI(false); player.stepBack(); if (player.index === -1) renderCells(baseArray, {}); });
els.reset.addEventListener('click', () => buildSteps());
els.speed.addEventListener('input', () => player.setSpeed(Number(els.speed.value)));

loadAlgorithm();
