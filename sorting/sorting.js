/* ==========================================================================
   sorting.js
   Each algorithm is a pure function: array -> array of "steps".
   A step looks like:
     { array, compare: [i,j]?, swap: [i,j]?, sorted: [i...]?, pivot: i?, text }
   The StepPlayer walks through these; the renderer just draws whatever the
   current step says, so play / pause / step-back all work for free.
   ========================================================================== */

const els = {
  input: document.getElementById('arrayInput'),
  size: document.getElementById('sizeRange'),
  sizeVal: document.getElementById('sizeVal'),
  randomBtn: document.getElementById('randomBtn'),
  applyBtn: document.getElementById('applyBtn'),
  algo: document.getElementById('algoSelect'),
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
};

let baseArray = parseNumberList(els.input.value, { min: 1, max: 999 });
if (baseArray.length === 0) baseArray = randomArray(20);

const player = new StepPlayer({
  baseDelay: 700,
  onStep: renderStep,
  onDone: () => setPlayingUI(false),
});

/* ------------------------------------------------------- step generators */

function bubbleSortSteps(arr) {
  const a = [...arr];
  const steps = [];
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let swappedAny = false;
    for (let j = 0; j < n - i - 1; j++) {
      steps.push({ array: [...a], compare: [j, j + 1], text: `Compare a[${j}]=${a[j]} and a[${j + 1}]=${a[j + 1]}` });
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swappedAny = true;
        steps.push({ array: [...a], swap: [j, j + 1], text: `Swap → ${a.join(', ')}` });
      }
    }
    steps.push({ array: [...a], sorted: range(n - i - 1, n), text: `Pass ${i + 1} done — largest of the unsorted range is in place.` });
    if (!swappedAny) break;
  }
  steps.push({ array: [...a], sorted: range(0, n), text: 'Array is sorted.' });
  return steps;
}

function selectionSortSteps(arr) {
  const a = [...arr];
  const steps = [];
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    for (let j = i + 1; j < n; j++) {
      steps.push({ array: [...a], compare: [min, j], sorted: range(0, i), text: `Compare current min a[${min}]=${a[min]} with a[${j}]=${a[j]}` });
      if (a[j] < a[min]) min = j;
    }
    if (min !== i) {
      [a[i], a[min]] = [a[min], a[i]];
      steps.push({ array: [...a], swap: [i, min], sorted: range(0, i), text: `Swap smallest (${a[i]}) into position ${i}` });
    }
    steps.push({ array: [...a], sorted: range(0, i + 1), text: `Position ${i} finalized.` });
  }
  steps.push({ array: [...a], sorted: range(0, n), text: 'Array is sorted.' });
  return steps;
}

function insertionSortSteps(arr) {
  const a = [...arr];
  const steps = [];
  const n = a.length;
  steps.push({ array: [...a], sorted: [0], text: 'First element is trivially sorted.' });
  for (let i = 1; i < n; i++) {
    let j = i;
    steps.push({ array: [...a], compare: [i], sorted: range(0, i), text: `Pick a[${i}]=${a[i]} to insert into the sorted left portion.` });
    while (j > 0 && a[j - 1] > a[j]) {
      [a[j - 1], a[j]] = [a[j], a[j - 1]];
      steps.push({ array: [...a], swap: [j - 1, j], sorted: range(0, i + 1), text: `Shift left: ${a.join(', ')}` });
      j--;
    }
    steps.push({ array: [...a], sorted: range(0, i + 1), text: `Inserted. First ${i + 1} elements sorted.` });
  }
  return steps;
}

function mergeSortSteps(arr) {
  const a = [...arr];
  const steps = [];
  function merge(lo, mid, hi) {
    const left = a.slice(lo, mid + 1);
    const right = a.slice(mid + 1, hi + 1);
    let i = 0, j = 0, k = lo;
    while (i < left.length && j < right.length) {
      steps.push({ array: [...a], compare: [lo + i, mid + 1 + j], text: `Merging: compare ${left[i]} and ${right[j]}` });
      if (left[i] <= right[j]) { a[k] = left[i]; i++; } else { a[k] = right[j]; j++; }
      steps.push({ array: [...a], swap: [k], text: `Place ${a[k]} at index ${k}` });
      k++;
    }
    while (i < left.length) { a[k] = left[i]; steps.push({ array: [...a], swap: [k], text: `Place remaining ${a[k]} at index ${k}` }); i++; k++; }
    while (j < right.length) { a[k] = right[j]; steps.push({ array: [...a], swap: [k], text: `Place remaining ${a[k]} at index ${k}` }); j++; k++; }
    steps.push({ array: [...a], sorted: range(lo, hi + 1), text: `Range [${lo}, ${hi}] merged.` });
  }
  function sort(lo, hi) {
    if (lo >= hi) return;
    const mid = Math.floor((lo + hi) / 2);
    steps.push({ array: [...a], pivot: mid, text: `Split [${lo}, ${hi}] at midpoint ${mid}` });
    sort(lo, mid);
    sort(mid + 1, hi);
    merge(lo, mid, hi);
  }
  sort(0, a.length - 1);
  steps.push({ array: [...a], sorted: range(0, a.length), text: 'Array is sorted.' });
  return steps;
}

function quickSortSteps(arr) {
  const a = [...arr];
  const steps = [];
  function partition(lo, hi) {
    const pivot = a[hi];
    steps.push({ array: [...a], pivot: hi, text: `Pivot = a[${hi}] = ${pivot}` });
    let i = lo - 1;
    for (let j = lo; j < hi; j++) {
      steps.push({ array: [...a], compare: [j], pivot: hi, text: `Compare a[${j}]=${a[j]} with pivot ${pivot}` });
      if (a[j] <= pivot) {
        i++;
        [a[i], a[j]] = [a[j], a[i]];
        steps.push({ array: [...a], swap: [i, j], pivot: hi, text: `Swap a[${i}] and a[${j}]` });
      }
    }
    [a[i + 1], a[hi]] = [a[hi], a[i + 1]];
    steps.push({ array: [...a], swap: [i + 1, hi], text: `Pivot ${pivot} placed at index ${i + 1}` });
    return i + 1;
  }
  function sort(lo, hi) {
    if (lo >= hi) { if (lo === hi) steps.push({ array: [...a], sorted: [lo], text: `Index ${lo} settled.` }); return; }
    const p = partition(lo, hi);
    sort(lo, p - 1);
    sort(p + 1, hi);
  }
  sort(0, a.length - 1);
  steps.push({ array: [...a], sorted: range(0, a.length), text: 'Array is sorted.' });
  return steps;
}

function heapSortSteps(arr) {
  const a = [...arr];
  const steps = [];
  const n = a.length;
  function heapify(size, root) {
    let largest = root, l = 2 * root + 1, r = 2 * root + 2;
    if (l < size) { steps.push({ array: [...a], compare: [largest, l], text: `Compare a[${largest}] with left child a[${l}]` }); if (a[l] > a[largest]) largest = l; }
    if (r < size) { steps.push({ array: [...a], compare: [largest, r], text: `Compare a[${largest}] with right child a[${r}]` }); if (a[r] > a[largest]) largest = r; }
    if (largest !== root) {
      [a[root], a[largest]] = [a[largest], a[root]];
      steps.push({ array: [...a], swap: [root, largest], text: `Swap a[${root}] and a[${largest}] to restore heap order` });
      heapify(size, largest);
    }
  }
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);
  steps.push({ array: [...a], text: 'Max-heap built from the array.' });
  for (let end = n - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]];
    steps.push({ array: [...a], swap: [0, end], sorted: range(end, n), text: `Move max (${a[end]}) to the end.` });
    heapify(end, 0);
  }
  steps.push({ array: [...a], sorted: range(0, n), text: 'Array is sorted.' });
  return steps;
}

function range(from, to) { const r = []; for (let i = from; i < to; i++) r.push(i); return r; }

const ALGORITHMS = {
  bubble:    { name: 'Bubble Sort',    fn: bubbleSortSteps,    best: 'O(n)',       avg: 'O(n²)',     worst: 'O(n²)',
    code: `<span class="kw">function</span> bubbleSort(a) {
  <span class="kw">for</span> (<span class="kw">let</span> i = 0; i &lt; a.length - 1; i++) {
    <span class="kw">for</span> (<span class="kw">let</span> j = 0; j &lt; a.length - i - 1; j++) {
      <span class="kw">if</span> (a[j] &gt; a[j + 1]) swap(a, j, j + 1);
    }
  }
  <span class="kw">return</span> a;
}` },
  selection: { name: 'Selection Sort', fn: selectionSortSteps, best: 'O(n²)',      avg: 'O(n²)',     worst: 'O(n²)',
    code: `<span class="kw">function</span> selectionSort(a) {
  <span class="kw">for</span> (<span class="kw">let</span> i = 0; i &lt; a.length - 1; i++) {
    <span class="kw">let</span> min = i;
    <span class="kw">for</span> (<span class="kw">let</span> j = i + 1; j &lt; a.length; j++)
      <span class="kw">if</span> (a[j] &lt; a[min]) min = j;
    swap(a, i, min);
  }
  <span class="kw">return</span> a;
}` },
  insertion: { name: 'Insertion Sort', fn: insertionSortSteps, best: 'O(n)',       avg: 'O(n²)',     worst: 'O(n²)',
    code: `<span class="kw">function</span> insertionSort(a) {
  <span class="kw">for</span> (<span class="kw">let</span> i = 1; i &lt; a.length; i++) {
    <span class="kw">let</span> j = i;
    <span class="kw">while</span> (j &gt; 0 &amp;&amp; a[j - 1] &gt; a[j]) {
      swap(a, j - 1, j);
      j--;
    }
  }
  <span class="kw">return</span> a;
}` },
  merge:     { name: 'Merge Sort',     fn: mergeSortSteps,     best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)',
    code: `<span class="kw">function</span> mergeSort(a, lo = 0, hi = a.length - 1) {
  <span class="kw">if</span> (lo &gt;= hi) <span class="kw">return</span> a;
  <span class="kw">const</span> mid = (lo + hi) &gt;&gt; 1;
  mergeSort(a, lo, mid);
  mergeSort(a, mid + 1, hi);
  merge(a, lo, mid, hi);
  <span class="kw">return</span> a;
}` },
  quick:     { name: 'Quick Sort',     fn: quickSortSteps,     best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)',
    code: `<span class="kw">function</span> quickSort(a, lo = 0, hi = a.length - 1) {
  <span class="kw">if</span> (lo &gt;= hi) <span class="kw">return</span> a;
  <span class="kw">const</span> p = partition(a, lo, hi);
  quickSort(a, lo, p - 1);
  quickSort(a, p + 1, hi);
  <span class="kw">return</span> a;
}` },
  heap:      { name: 'Heap Sort',      fn: heapSortSteps,      best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)',
    code: `<span class="kw">function</span> heapSort(a) {
  buildMaxHeap(a);
  <span class="kw">for</span> (<span class="kw">let</span> end = a.length - 1; end &gt; 0; end--) {
    swap(a, 0, end);
    heapify(a, end, 0);
  }
  <span class="kw">return</span> a;
}` },
};

/* -------------------------------------------------------------- render */

function tierFor(bigO) {
  if (bigO === 'O(n)' || bigO === 'O(log n)') return 'good';
  if (bigO === 'O(n log n)') return 'warn';
  return 'bad';
}

function renderBars(arr, { compare = [], swap = [], sorted = [], pivot = null } = {}) {
  const max = Math.max(...arr, 1);
  els.stage.innerHTML = `<div class="bars">${arr.map((v, i) => {
    let cls = 'bar';
    if (sorted.includes(i)) cls += ' sorted';
    else if (compare.includes(i)) cls += ' compare';
    else if (swap.includes(i)) cls += ' swap';
    else if (pivot === i) cls += ' pivot';
    const h = Math.max(4, Math.round((v / max) * 100));
    return `<div class="${cls}" style="height:${h}%">${arr.length <= 40 ? `<span class="bar__label">${v}</span>` : ''}</div>`;
  }).join('')}</div>`;
}

function renderStep(step, index, total) {
  renderBars(step.array, step);
  logLine(els.log, step.text, { replace: false });
  els.progress.textContent = `Step ${index + 1} / ${total}`;
}

function loadAlgorithm() {
  const key = els.algo.value;
  const algo = ALGORITHMS[key];
  els.code.innerHTML = algo.code;
  renderBadges(els.badges, [
    { label: 'Best', value: algo.best, tier: tierFor(algo.best) },
    { label: 'Average', value: algo.avg, tier: tierFor(algo.avg) },
    { label: 'Worst', value: algo.worst, tier: tierFor(algo.worst) },
  ]);
  buildSteps();
}

function buildSteps() {
  const key = els.algo.value;
  const steps = ALGORITHMS[key].fn(baseArray);
  player.setSteps(steps);
  els.log.innerHTML = '';
  logLine(els.log, `<span class="tag">ready</span> ${ALGORITHMS[key].name} — ${baseArray.length} elements. Press Play or Step.`);
  renderBars(baseArray, {});
  els.progress.textContent = `Step 0 / ${steps.length}`;
  setPlayingUI(false);
}

function setPlayingUI(isPlaying) {
  els.play.textContent = isPlaying ? '⏸ Pause' : '▶ Play';
}

/* -------------------------------------------------------------- events */

els.size.addEventListener('input', () => { els.sizeVal.textContent = els.size.value; });
els.randomBtn.addEventListener('click', () => {
  baseArray = randomArray(clampInt(els.size.value, 5, 100, 20));
  els.input.value = baseArray.join(', ');
  buildSteps();
});
els.applyBtn.addEventListener('click', () => {
  const parsed = parseNumberList(els.input.value, { min: 1, max: 999 });
  if (parsed.length < 2) { alert('Enter at least 2 numbers separated by commas.'); return; }
  baseArray = parsed;
  els.size.value = clampInt(baseArray.length, 5, 100, baseArray.length);
  els.sizeVal.textContent = els.size.value;
  buildSteps();
});
els.algo.addEventListener('change', loadAlgorithm);
els.play.addEventListener('click', () => {
  if (player.playing) { player.pause(); setPlayingUI(false); }
  else { player.play(); setPlayingUI(true); }
});
els.step.addEventListener('click', () => { player.pause(); setPlayingUI(false); player.stepForward(); });
els.back.addEventListener('click', () => { player.pause(); setPlayingUI(false); player.stepBack(); if (player.index === -1) renderBars(baseArray, {}); });
els.reset.addEventListener('click', () => buildSteps());
els.speed.addEventListener('input', () => player.setSpeed(Number(els.speed.value)));

/* --------------------------------------------------------------- init */
els.sizeVal.textContent = els.size.value;
loadAlgorithm();
