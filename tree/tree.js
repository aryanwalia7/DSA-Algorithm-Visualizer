/* ==========================================================================
   tree.js
   Steps snapshot the whole tree's node classification each time:
   { tree, current, found, path, insertedKey, deletedKey, text }
   The renderer lays the tree out fresh from `tree` every step (simple,
   robust, and trivially supports step-back).
   ========================================================================== */

const els = {
  buildMode: document.getElementById('buildMode'),
  nodesField: document.getElementById('nodesField'),
  nodesInput: document.getElementById('nodesInput'),
  preInField: document.getElementById('preInField'),
  preInput: document.getElementById('preInput'),
  inInField: document.getElementById('inInField'),
  inInput: document.getElementById('inInput'),
  postInField: document.getElementById('postInField'),
  postInput: document.getElementById('postInput'),
  inIn2Field: document.getElementById('inIn2Field'),
  inInput2: document.getElementById('inInput2'),
  buildBtn: document.getElementById('buildBtn'),
  opSelect: document.getElementById('opSelect'),
  keyField: document.getElementById('keyField'),
  keyInput: document.getElementById('keyInput'),
  traversalNote: document.getElementById('traversalNote'),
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

let root = null;
const player = new StepPlayer({ baseDelay: 700, onStep: renderStep, onDone: () => setPlayingUI(false) });

/* --------------------------------------------------------------- model */

function insertPlain(node, key) {
  if (!node) return { key, left: null, right: null };
  if (key < node.key) node.left = insertPlain(node.left, key);
  else if (key > node.key) node.right = insertPlain(node.right, key);
  return node;
}

function cloneTree(node) {
  if (!node) return null;
  return { key: node.key, left: cloneTree(node.left), right: cloneTree(node.right) };
}

function buildFromNodes(keys) {
  let r = null;
  for (const k of keys) r = insertPlain(r, k);
  return r;
}

function buildFromPreIn(pre, ino) {
  if (!pre.length) return null;
  const rootVal = pre[0];
  const mid = ino.indexOf(rootVal);
  if (mid === -1) return null;
  const node = { key: rootVal, left: null, right: null };
  node.left = buildFromPreIn(pre.slice(1, 1 + mid), ino.slice(0, mid));
  node.right = buildFromPreIn(pre.slice(1 + mid), ino.slice(mid + 1));
  return node;
}

function buildFromPostIn(post, ino) {
  if (!post.length) return null;
  const rootVal = post[post.length - 1];
  const mid = ino.indexOf(rootVal);
  if (mid === -1) return null;
  const node = { key: rootVal, left: null, right: null };
  node.left = buildFromPostIn(post.slice(0, mid), ino.slice(0, mid));
  node.right = buildFromPostIn(post.slice(mid, post.length - 1), ino.slice(mid + 1));
  return node;
}

/* -------------------------------------------------------------- layout */

function layout(node) {
  const positions = new Map();
  let x = 0;
  function inorder(n, depth) {
    if (!n) return;
    inorder(n.left, depth + 1);
    positions.set(n, { x: x++, depth, node: n });
    inorder(n.right, depth + 1);
  }
  inorder(node, 0);
  return positions;
}

function renderTree(node, { current = null, found = null, path = [], insertedKey = null, deletedKey = null } = {}) {
  if (!node) { els.stage.innerHTML = '<div class="stage-empty">Empty tree.</div>'; return; }
  const positions = layout(node);
  const count = positions.size;
  const width = Math.max(440, count * 56);
  const xUnit = width / (count + 1);
  const svgNS = 'http://www.w3.org/2000/svg';
  let svg = `<svg viewBox="0 0 ${width} 260" width="100%" height="260" xmlns="${svgNS}">`;

  const coords = new Map();
  let i = 0;
  for (const [n, info] of positions) { coords.set(n, { x: (i + 1) * xUnit, y: 46 * info.depth + 30 }); i++; }

  function edges(n) {
    if (!n) return;
    const p = coords.get(n);
    if (n.left) { const c = coords.get(n.left); svg += `<line x1="${p.x}" y1="${p.y}" x2="${c.x}" y2="${c.y}" stroke="#2a3441" stroke-width="2" />`; edges(n.left); }
    if (n.right) { const c = coords.get(n.right); svg += `<line x1="${p.x}" y1="${p.y}" x2="${c.x}" y2="${c.y}" stroke="#2a3441" stroke-width="2" />`; edges(n.right); }
  }
  edges(node);

  function nodes(n) {
    if (!n) return;
    const p = coords.get(n);
    let fill = '#3a4658';
    if (path.includes(n.key)) fill = 'var(--good)';
    if (current === n.key) fill = 'var(--warn)';
    if (found === n.key) fill = 'var(--accent-2)';
    if (insertedKey === n.key) fill = 'var(--accent)';
    if (deletedKey === n.key) fill = 'var(--bad)';
    svg += `<circle cx="${p.x}" cy="${p.y}" r="17" fill="${fill}" stroke="#1a212c" stroke-width="1.5" />`;
    svg += `<text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="11" font-weight="700" font-family="IBM Plex Mono, monospace" fill="#06131a">${n.key}</text>`;
    nodes(n.left); nodes(n.right);
  }
  nodes(node);
  svg += `</svg>`;
  els.stage.innerHTML = svg;
}

function renderStep(step, index, total) {
  renderTree(step.tree, step);
  logLine(els.log, step.text);
  els.progress.textContent = `Step ${index + 1} / ${total}`;
}

/* -------------------------------------------------------- step builders */

function traversalSteps(node, order) {
  const steps = [];
  const visitedPath = [];
  function visitPre(n) {
    if (!n) return;
    visitedPath.push(n.key);
    steps.push({ tree: cloneTree(node), current: n.key, path: [...visitedPath], text: `Visit ${n.key} (preorder: node → left → right).` });
    visitPre(n.left); visitPre(n.right);
  }
  function visitIn(n) {
    if (!n) return;
    visitIn(n.left);
    visitedPath.push(n.key);
    steps.push({ tree: cloneTree(node), current: n.key, path: [...visitedPath], text: `Visit ${n.key} (inorder: left → node → right).` });
    visitIn(n.right);
  }
  function visitPost(n) {
    if (!n) return;
    visitPost(n.left); visitPost(n.right);
    visitedPath.push(n.key);
    steps.push({ tree: cloneTree(node), current: n.key, path: [...visitedPath], text: `Visit ${n.key} (postorder: left → right → node).` });
  }
  if (order === 'pre') visitPre(node);
  if (order === 'in') visitIn(node);
  if (order === 'post') visitPost(node);
  steps.push({ tree: cloneTree(node), path: [...visitedPath], text: `Traversal order: ${visitedPath.join(', ')}` });
  return steps;
}

function searchSteps(node, key) {
  const steps = []; let cur = node; const path = [];
  while (cur) {
    steps.push({ tree: cloneTree(node), current: cur.key, path: [...path], text: `Compare ${key} with ${cur.key}.` });
    path.push(cur.key);
    if (key === cur.key) { steps.push({ tree: cloneTree(node), found: cur.key, path: [...path], text: `Found ${key}!` }); return steps; }
    cur = key < cur.key ? cur.left : cur.right;
  }
  steps.push({ tree: cloneTree(node), path: [...path], text: `${key} is not in the tree.` });
  return steps;
}

function insertSteps(node, key) {
  const steps = []; let cur = node, parent = null; const path = [];
  while (cur) {
    steps.push({ tree: cloneTree(node), current: cur.key, path: [...path], text: `Compare ${key} with ${cur.key}.` });
    path.push(cur.key);
    if (key === cur.key) { steps.push({ tree: cloneTree(node), current: cur.key, text: `${key} already exists — no insertion.` }); return { steps, tree: node }; }
    parent = cur; cur = key < cur.key ? cur.left : cur.right;
  }
  const treeCopy = cloneTree(node);
  const target = { key, left: null, right: null };
  if (!parent) { steps.push({ tree: target, insertedKey: key, text: `Tree was empty — ${key} becomes the root.` }); return { steps, tree: target }; }
  function attach(n) {
    if (!n) return n;
    if (n.key === parent.key) { if (key < n.key) n.left = target; else n.right = target; return n; }
    n.left = attach(n.left); n.right = attach(n.right);
    return n;
  }
  const newTree = attach(treeCopy);
  steps.push({ tree: newTree, insertedKey: key, path, text: `Insert ${key} as a child of ${parent.key}.` });
  return { steps, tree: newTree };
}

function deleteSteps(node, key) {
  const steps = []; let cur = node; const path = [];
  while (cur && cur.key !== key) {
    steps.push({ tree: cloneTree(node), current: cur.key, path: [...path], text: `Compare ${key} with ${cur.key}.` });
    path.push(cur.key);
    cur = key < cur.key ? cur.left : cur.right;
  }
  if (!cur) { steps.push({ tree: cloneTree(node), path, text: `${key} not found — nothing to delete.` }); return { steps, tree: node }; }
  steps.push({ tree: cloneTree(node), deletedKey: key, path, text: `Found ${key}. Removing it.` });

  function del(n, k) {
    if (!n) return null;
    if (k < n.key) { n.left = del(n.left, k); return n; }
    if (k > n.key) { n.right = del(n.right, k); return n; }
    if (!n.left) return n.right;
    if (!n.right) return n.left;
    let succ = n.right; while (succ.left) succ = succ.left;
    n.key = succ.key;
    n.right = del(n.right, succ.key);
    return n;
  }
  const newTree = del(cloneTree(node), key);
  steps.push({ tree: newTree, text: `${key} removed. Tree rebalanced by BST rules.` });
  return { steps, tree: newTree };
}

/* -------------------------------------------------------------- events */

function updateOpUI() {
  const op = els.opSelect.value;
  els.keyField.style.display = ['search', 'insert', 'delete'].includes(op) ? 'flex' : 'none';
  els.traversalNote.style.display = ['pre', 'in', 'post'].includes(op) ? 'block' : 'none';

  const CODE_BY_OP = {
    pre: {
      js: `<span class="kw">function</span> preorder(n) {
  <span class="kw">if</span> (!n) <span class="kw">return</span>;
  visit(n);
  preorder(n.left);
  preorder(n.right);
}`,
      python: `def preorder(n):
    if n is None:
        return
    visit(n)
    preorder(n.left)
    preorder(n.right)`,
      java: `static void preorder(Node n) {
    if (n == null) return;
    visit(n);
    preorder(n.left);
    preorder(n.right);
}`,
      cpp: `void preorder(Node* n) {
    if (!n) return;
    visit(n);
    preorder(n->left);
    preorder(n->right);
}`,
      c: `void preorder(Node* n) {
    if (n == NULL) return;
    visit(n);
    preorder(n->left);
    preorder(n->right);
}`,
    },
    in: {
      js: `<span class="kw">function</span> inorder(n) {
  <span class="kw">if</span> (!n) <span class="kw">return</span>;
  inorder(n.left);
  visit(n);
  inorder(n.right);
}`,
      python: `def inorder(n):
    if n is None:
        return
    inorder(n.left)
    visit(n)
    inorder(n.right)`,
      java: `static void inorder(Node n) {
    if (n == null) return;
    inorder(n.left);
    visit(n);
    inorder(n.right);
}`,
      cpp: `void inorder(Node* n) {
    if (!n) return;
    inorder(n->left);
    visit(n);
    inorder(n->right);
}`,
      c: `void inorder(Node* n) {
    if (n == NULL) return;
    inorder(n->left);
    visit(n);
    inorder(n->right);
}`,
    },
    post: {
      js: `<span class="kw">function</span> postorder(n) {
  <span class="kw">if</span> (!n) <span class="kw">return</span>;
  postorder(n.left);
  postorder(n.right);
  visit(n);
}`,
      python: `def postorder(n):
    if n is None:
        return
    postorder(n.left)
    postorder(n.right)
    visit(n)`,
      java: `static void postorder(Node n) {
    if (n == null) return;
    postorder(n.left);
    postorder(n.right);
    visit(n);
}`,
      cpp: `void postorder(Node* n) {
    if (!n) return;
    postorder(n->left);
    postorder(n->right);
    visit(n);
}`,
      c: `void postorder(Node* n) {
    if (n == NULL) return;
    postorder(n->left);
    postorder(n->right);
    visit(n);
}`,
    },
    search: {
      js: `<span class="kw">function</span> search(n, key) {
  <span class="kw">if</span> (!n || n.key === key) <span class="kw">return</span> n;
  <span class="kw">return</span> key &lt; n.key ? search(n.left, key) : search(n.right, key);
}`,
      python: `def search(n, key):
    if n is None or n.key == key:
        return n
    if key < n.key:
        return search(n.left, key)
    return search(n.right, key)`,
      java: `static Node search(Node n, int key) {
    if (n == null || n.key == key) return n;
    return key < n.key ? search(n.left, key) : search(n.right, key);
}`,
      cpp: `Node* search(Node* n, int key) {
    if (!n || n->key == key) return n;
    return key < n->key ? search(n->left, key) : search(n->right, key);
}`,
      c: `Node* search(Node* n, int key) {
    if (n == NULL || n->key == key) return n;
    return key < n->key ? search(n->left, key) : search(n->right, key);
}`,
    },
    insert: {
      js: `<span class="kw">function</span> insert(n, key) {
  <span class="kw">if</span> (!n) <span class="kw">return</span> { key, left: null, right: null };
  <span class="kw">if</span> (key &lt; n.key) n.left = insert(n.left, key);
  <span class="kw">else if</span> (key &gt; n.key) n.right = insert(n.right, key);
  <span class="kw">return</span> n;
}`,
      python: `def insert(n, key):
    if n is None:
        return Node(key)
    if key < n.key:
        n.left = insert(n.left, key)
    elif key > n.key:
        n.right = insert(n.right, key)
    return n`,
      java: `static Node insert(Node n, int key) {
    if (n == null) return new Node(key);
    if (key < n.key) n.left = insert(n.left, key);
    else if (key > n.key) n.right = insert(n.right, key);
    return n;
}`,
      cpp: `Node* insert(Node* n, int key) {
    if (!n) return new Node(key);
    if (key < n->key) n->left = insert(n->left, key);
    else if (key > n->key) n->right = insert(n->right, key);
    return n;
}`,
      c: `Node* insert(Node* n, int key) {
    if (n == NULL) return newNode(key);
    if (key < n->key) n->left = insert(n->left, key);
    else if (key > n->key) n->right = insert(n->right, key);
    return n;
}`,
    },
    delete: {
      js: `<span class="kw">function</span> remove(n, key) {
  <span class="kw">if</span> (!n) <span class="kw">return</span> null;
  <span class="kw">if</span> (key &lt; n.key) { n.left = remove(n.left, key); <span class="kw">return</span> n; }
  <span class="kw">if</span> (key &gt; n.key) { n.right = remove(n.right, key); <span class="kw">return</span> n; }
  <span class="kw">if</span> (!n.left) <span class="kw">return</span> n.right;
  <span class="kw">if</span> (!n.right) <span class="kw">return</span> n.left;
  <span class="kw">let</span> s = n.right; <span class="kw">while</span> (s.left) s = s.left;
  n.key = s.key;
  n.right = remove(n.right, s.key);
  <span class="kw">return</span> n;
}`,
      python: `def remove(n, key):
    if n is None:
        return None
    if key < n.key:
        n.left = remove(n.left, key)
        return n
    if key > n.key:
        n.right = remove(n.right, key)
        return n
    if n.left is None:
        return n.right
    if n.right is None:
        return n.left
    successor = n.right
    while successor.left:
        successor = successor.left
    n.key = successor.key
    n.right = remove(n.right, successor.key)
    return n`,
      java: `static Node remove(Node n, int key) {
    if (n == null) return null;
    if (key < n.key) { n.left = remove(n.left, key); return n; }
    if (key > n.key) { n.right = remove(n.right, key); return n; }
    if (n.left == null) return n.right;
    if (n.right == null) return n.left;
    Node s = n.right;
    while (s.left != null) s = s.left;
    n.key = s.key;
    n.right = remove(n.right, s.key);
    return n;
}`,
      cpp: `Node* remove(Node* n, int key) {
    if (!n) return nullptr;
    if (key < n->key) { n->left = remove(n->left, key); return n; }
    if (key > n->key) { n->right = remove(n->right, key); return n; }
    if (!n->left) return n->right;
    if (!n->right) return n->left;
    Node* s = n->right;
    while (s->left) s = s->left;
    n->key = s->key;
    n->right = remove(n->right, s->key);
    return n;
}`,
      c: `Node* removeNode(Node* n, int key) {
    if (n == NULL) return NULL;
    if (key < n->key) { n->left = removeNode(n->left, key); return n; }
    if (key > n->key) { n->right = removeNode(n->right, key); return n; }
    if (n->left == NULL) return n->right;
    if (n->right == NULL) return n->left;
    Node* s = n->right;
    while (s->left) s = s->left;
    n->key = s->key;
    n->right = removeNode(n->right, s->key);
    return n;
}`,
    },
  };

  renderCodeBlock(els.code, CODE_BY_OP[op], els.lang.value);
  els.codeFileLabel.textContent = LANG_EXT[els.lang.value];
  window.__TREE_CODE_BY_OP = CODE_BY_OP; // cached so the language selector can re-render without rebuilding

  const complexity = { pre: 'O(n)', in: 'O(n)', post: 'O(n)', search: 'O(h)', insert: 'O(h)', delete: 'O(h)' }[op];
  renderBadges(els.badges, [
    { label: 'Time', value: complexity, tier: 'warn' },
    { label: 'Space', value: 'O(h)', tier: 'good' },
  ]);
}

function buildTree() {
  const mode = els.buildMode.value;
  els.log.innerHTML = '';
  if (mode === 'values') {
    const keys = parseNumberList(els.nodesInput.value, { min: -9999, max: 9999 });
    if (keys.length === 0) { alert('Enter at least one node value.'); return; }
    root = buildFromNodes(keys);
    logLine(els.log, `<span class="tag">tree</span> Built a BST from: ${keys.join(', ')}.`);
  } else if (mode === 'preIn') {
    const pre = parseNumberList(els.preInput.value, { min: -9999, max: 9999 });
    const ino = parseNumberList(els.inInput.value, { min: -9999, max: 9999 });
    if (pre.length !== ino.length || pre.length === 0) { alert('Preorder and inorder lists must be the same non-zero length.'); return; }
    root = buildFromPreIn(pre, ino);
    if (!root) { alert('Could not reconstruct a tree from those traversals — check that both lists contain the same values.'); return; }
    logLine(els.log, `<span class="tag">tree</span> Reconstructed from preorder + inorder.`);
  } else if (mode === 'postIn') {
    const post = parseNumberList(els.postInput.value, { min: -9999, max: 9999 });
    const ino = parseNumberList(els.inInput2.value, { min: -9999, max: 9999 });
    if (post.length !== ino.length || post.length === 0) { alert('Postorder and inorder lists must be the same non-zero length.'); return; }
    root = buildFromPostIn(post, ino);
    if (!root) { alert('Could not reconstruct a tree from those traversals — check that both lists contain the same values.'); return; }
    logLine(els.log, `<span class="tag">tree</span> Reconstructed from postorder + inorder.`);
  }
  renderTree(root, {});
  els.progress.textContent = 'Step 0 / 0';
}

function updateBuildModeUI() {
  const mode = els.buildMode.value;
  els.nodesField.style.display = mode === 'values' ? 'flex' : 'none';
  els.preInField.style.display = mode === 'preIn' ? 'flex' : 'none';
  els.inInField.style.display = mode === 'preIn' ? 'flex' : 'none';
  els.postInField.style.display = mode === 'postIn' ? 'flex' : 'none';
  els.inIn2Field.style.display = mode === 'postIn' ? 'flex' : 'none';
}

function runOperation() {
  if (!root) { alert('Build a tree first.'); return; }
  const op = els.opSelect.value;
  let steps;
  if (['pre', 'in', 'post'].includes(op)) {
    steps = traversalSteps(root, op);
  } else if (op === 'search') {
    const key = clampInt(els.keyInput.value, -9999, 9999, root.key);
    steps = searchSteps(root, key);
  } else if (op === 'insert') {
    const key = clampInt(els.keyInput.value, -9999, 9999, 0);
    const { steps: s, tree } = insertSteps(root, key);
    steps = s; root = tree;
  } else if (op === 'delete') {
    const key = clampInt(els.keyInput.value, -9999, 9999, root.key);
    const { steps: s, tree } = deleteSteps(root, key);
    steps = s; root = tree;
  }
  player.setSteps(steps);
  els.log.innerHTML = '';
  logLine(els.log, `<span class="tag">running</span> ${els.opSelect.options[els.opSelect.selectedIndex].text}`);
  els.progress.textContent = `Step 0 / ${steps.length}`;
  setPlayingUI(false);
}

function setPlayingUI(isPlaying) { els.play.textContent = isPlaying ? '⏸ Pause' : '▶ Play'; }

els.buildMode.addEventListener('change', updateBuildModeUI);
els.buildBtn.addEventListener('click', buildTree);
els.opSelect.addEventListener('change', updateOpUI);
els.lang.addEventListener('change', () => {
  if (window.__TREE_CODE_BY_OP) {
    renderCodeBlock(els.code, window.__TREE_CODE_BY_OP[els.opSelect.value], els.lang.value);
    els.codeFileLabel.textContent = LANG_EXT[els.lang.value];
  }
});
els.runBtn.addEventListener('click', runOperation);
els.play.addEventListener('click', () => { if (player.playing) { player.pause(); setPlayingUI(false); } else { player.play(); setPlayingUI(true); } });
els.step.addEventListener('click', () => { player.pause(); setPlayingUI(false); player.stepForward(); });
els.back.addEventListener('click', () => { player.pause(); setPlayingUI(false); player.stepBack(); if (player.index === -1 && root) renderTree(root, {}); });
els.reset.addEventListener('click', () => { if (root) runOperation(); });
els.speed.addEventListener('input', () => player.setSpeed(Number(els.speed.value)));

updateOpUI();
updateBuildModeUI();
buildTree();
