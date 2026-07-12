/* ==========================================================================
   common.js — shared across every module page.
   - mobile nav toggle
   - StepPlayer: a tiny engine that plays an array of "steps" with
     play / pause / step-forward / step-back / speed / reset controls.
     Every visualizer (sorting, graph, tree, real-world) builds a list of
     step objects up-front, then hands them to a StepPlayer instead of
     re-implementing setInterval/setTimeout logic each time.
   ========================================================================== */

(function () {
  const toggle = document.querySelector('.nav__toggle');
  const links = document.querySelector('.nav__links');
  if (toggle && links) {
    toggle.addEventListener('click', () => links.classList.toggle('open'));
  }
})();

/**
 * StepPlayer plays through an array of step objects.
 * Each step is whatever shape the caller wants; `onStep(step, index)` is
 * called every time the player lands on a step (moving forward or back).
 *
 * options:
 *   steps:    array of step objects
 *   onStep:   (step, index, total) => void
 *   onDone:   () => void                 (called once, when playback reaches the end)
 *   baseDelay: ms delay at speed = 1x (default 650)
 */
class StepPlayer {
  constructor({ steps = [], onStep = () => {}, onDone = () => {}, baseDelay = 650 } = {}) {
    this.steps = steps;
    this.onStep = onStep;
    this.onDone = onDone;
    this.baseDelay = baseDelay;
    this.index = -1;
    this.timer = null;
    this.playing = false;
    this.speed = 1;
  }

  setSteps(steps) {
    this.pause();
    this.steps = steps;
    this.index = -1;
  }

  get total() { return this.steps.length; }
  get delay() { return Math.max(40, this.baseDelay / this.speed); }

  setSpeed(mult) {
    this.speed = mult;
    if (this.playing) { this.pause(); this.play(); }
  }

  _emit() {
    if (this.index >= 0 && this.index < this.steps.length) {
      this.onStep(this.steps[this.index], this.index, this.steps.length);
    }
  }

  stepForward() {
    if (this.index >= this.steps.length - 1) { this.pause(); this.onDone(); return false; }
    this.index++;
    this._emit();
    if (this.index === this.steps.length - 1) { this.pause(); this.onDone(); }
    return true;
  }

  stepBack() {
    if (this.index <= 0) { this.index = -1; return; }
    this.index--;
    this._emit();
  }

  play() {
    if (this.playing || this.steps.length === 0) return;
    this.playing = true;
    const tick = () => {
      if (!this.playing) return;
      const more = this.stepForward();
      if (more && this.playing) this.timer = setTimeout(tick, this.delay);
    };
    tick();
  }

  pause() {
    this.playing = false;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  reset() {
    this.pause();
    this.index = -1;
  }
}

/** Small helper: render a row of complexity badges into a container. */
function renderBadges(container, entries) {
  // entries: [{ label: 'Best', value: 'O(n)', tier: 'good' }, ...]
  container.innerHTML = entries.map(e =>
    `<span class="badge ${e.tier || ''}">${e.label}<b>${e.value}</b></span>`
  ).join('');
}

/** Small helper: append a line to a .log panel and auto-scroll. */
function logLine(container, html, { replace = false } = {}) {
  if (replace) container.innerHTML = '';
  const p = document.createElement('p');
  p.innerHTML = html;
  container.appendChild(p);
  container.scrollTop = container.scrollHeight;
  return p;
}

function clampInt(value, min, max, fallback) {
  const n = parseInt(value, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function parseNumberList(str, { min = -999, max = 999 } = {}) {
  return str
    .split(',')
    .map(s => s.trim())
    .filter(s => s.length > 0)
    .map(Number)
    .filter(n => !Number.isNaN(n) && n >= min && n <= max);
}

function randomArray(n, min = 5, max = 99) {
  return Array.from({ length: n }, () => Math.floor(Math.random() * (max - min + 1)) + min);
}

/** Escape a plain-text code string for safe injection into a <pre>. */
function escapeCode(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Render a multi-language code block into a container.
 * `codeObj` looks like { js: '<span class="kw">...</span>...', python: 'raw text', java: 'raw text', cpp: 'raw text', c: 'raw text' }.
 * The `js` entry is pre-highlighted HTML (kept for visual consistency with
 * existing content); every other language is escaped plain source.
 */
function renderCodeBlock(container, codeObj, lang) {
  if (!codeObj) { container.innerHTML = ''; return; }
  const entry = codeObj[lang] || codeObj.js || '';
  container.innerHTML = lang === 'js' ? entry : escapeCode(entry);
}

const LANG_LABELS = { js: 'JavaScript', python: 'Python', java: 'Java', cpp: 'C++', c: 'C' };
const LANG_EXT = { js: 'algorithm.js', python: 'algorithm.py', java: 'Algorithm.java', cpp: 'algorithm.cpp', c: 'algorithm.c' };
