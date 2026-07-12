<<<<<<< HEAD
# Algorithm Visualizer

An interactive, dependency-free web app for visualizing core data structures
and algorithms — built with vanilla HTML, CSS, and JavaScript (no framework,
no build step, no external runtime dependencies besides Google Fonts).

**[Live modules]** Sorting · Searching · Graph · Binary Search Tree · Classic Problems

## Why this project

Most "algorithm visualizer" toy projects either (a) just dump the final
result on screen with no animation, or (b) hard-code one example input.
This one is built around a single reusable idea — a **step generator +
step player** — so every module supports:

- ▶ Play / ⏸ Pause with an adjustable speed slider
- Step forward **and step backward**, one operation at a time
- Arbitrary user input (your own array, graph, tree, or item list — not a fixed demo)
- A live complexity readout (best / average / worst case) and the exact
  annotated source for the algorithm currently running

## Modules

| Module | Algorithms | Notes |
|---|---|---|
| **Sorting** | Bubble, Selection, Insertion, Merge, Quick, Heap | Bars are colored live: comparing (amber), swapping (rose), pivot (violet), sorted (green). |
| **Searching** | Linear Search, Binary Search | Switching to Binary Search auto-sorts the array, since it requires sorted input. |
| **Graph** | BFS, DFS, Dijkstra's shortest path, Prim's MST, Kruskal's MST | Graphs are entered as an edge list, e.g. `1-2(4), 2-3(5)`; supports directed and weighted edges. Traversal tree / shortest path / MST is drawn live and the final path is highlighted. |
| **Tree** | Preorder / Inorder / Postorder traversal, BST Search / Insert / Delete, tree reconstruction from **Preorder+Inorder** or **Postorder+Inorder** pairs | |
| **Classic Problems** | Tower of Hanoi (recursion), 0/1 Knapsack (DP table, fully rendered), Traveling Salesman (nearest-neighbor heuristic) | Knapsack renders the actual DP table cell-by-cell and reconstructs the chosen items at the end. |

## Architecture

```
index.html                 Landing page with module cards + a live ambient demo
assets/css/main.css         Shared design system (colors, layout, components)
assets/js/common.js         Shared StepPlayer engine + small DOM helpers
sorting/                    Sorting module (page + logic)
searching/                  Searching module
graph/                      Graph module
tree/                       Tree module
realworld/                  Classic problems module
```

Each module follows the same pattern:

1. A pure function builds an array of **step objects** describing every
   state the algorithm passes through (e.g. `{ array, compare: [i, j], text }`).
2. A shared `StepPlayer` (in `common.js`) walks through that array —
   handling play/pause/speed/step-forward/step-back generically, so no
   module reimplements timer logic.
3. A renderer repaints the visualization from whatever the *current* step
   contains, which is what makes stepping backward trivial and bug-free.

This separation (generate steps → play steps → render steps) is the same
shape used by real algorithm-visualization tools and is what makes adding
a **new algorithm** to any module a matter of writing one step-generator
function, not touching the player or renderer.

## Running locally

No build step or server required — it's static HTML/CSS/JS.

```bash
# from the project root
python3 -m http.server 8000
# then open http://localhost:8000
```

Or just open `index.html` directly in a browser.

## Possible next steps

- Persist a "recently used" input in `localStorage` per module
- A/B animation timing presets (e.g. "presentation mode" vs "fast")
- Add A* / Bellman-Ford to the Graph module
- Add AVL/Red-Black tree rotations to the Tree module

## License

MIT — see [LICENSE](LICENSE).
=======
DSA Algorithm Visualizer

DSA Algorithm Visualizer is a web-based educational project that helps users understand **Data Structures and Algorithms** through interactive and visual demonstrations. Instead of relying only on theoretical explanations or dry code, this project visually shows how algorithms operate step-by-step, making complex concepts easier to grasp.

---

 📖 Project Overview

Data Structures and Algorithms are core subjects in computer science, but many students struggle to understand them because most explanations remain abstract. This project addresses that problem by converting algorithm logic into **real-time visual animations**.

The visualizer allows users to observe:
- How data elements are compared and swapped
- How algorithms progress step-by-step
- How data structures like trees and graphs are built and traversed
- How algorithm execution flow changes with each operation

By visualizing internal operations, learners can build strong conceptual clarity instead of memorizing algorithms.

---

⚙️ How the Project Works

1. The user selects an algorithm or data structure from the interface.
2. Sample input data is generated or predefined.
3. JavaScript implements the algorithm logic internally.
4. Each logical step (comparison, swap, traversal, movement) is translated into visual changes using DOM manipulation.
5. CSS animations and styling highlight active elements, helping users track the algorithm flow.
6. The algorithm runs step-by-step, allowing users to clearly see how the final output is achieved.

The entire project runs on the frontend, making it lightweight and easy to execute in any browser.

---

✨ Key Features

- Step-by-step algorithm visualization
- Animated sorting algorithms
- Interactive tree visualizations
- Graph structure representation
- Random walk simulations
- Clean and beginner-friendly UI
- No backend or external libraries used

---

🧠 Algorithms and Concepts Covered

- Sorting Algorithms (Bubble Sort, Selection Sort, etc.)
- Tree data structure operations and traversal
- Graph visualization
- Random Walk simulations

The project is designed in a modular way, allowing new algorithms to be added easily in the future.

---

🛠️ Tech Stack

- HTML – Structure of the application
- CSS – Styling and animations
- JavaScript – Algorithm logic and DOM manipulation

This is a fully static project with no backend or framework dependencies.

---

## 📂 Project Structure

```text
DSA-Algorithm-Visualizer/
│── assets/                 # Images, icons, CSS, shared resources
│── graph/                  # Graph algorithms visualizer
│── realworld/              # Real-world algorithm demonstrations
│── searching/              # Searching algorithms
│── sorting/                # Sorting algorithms
│── tree/                   # Tree algorithms
│── index.html              # Landing page
│── README.md               # Project documentation
│── LICENSE                 # MIT License
```
>>>>>>> 9fc3edca6bef69d88da666c83052822d90abe819
