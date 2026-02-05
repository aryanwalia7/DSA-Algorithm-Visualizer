// tree.js

let currentTreeData = null;
let currentAlgorithm = null;
let traversalResult = [];
let nodeIdCounter = 0;
const algorithmCodeDisplay = document.getElementById("algorithm-code");

const algorithmsCode = {
  Preorder: `
  ALGORITHM 

Step 1 -> The root node of the subtree is visited first.
Step 2 -> Then the left subtree  is traversed.
Step3 -> At last, the right subtree is traversed.

CODE

// Structure of a Binary Tree Node
class Node {
  constructor(v) {
    this.data = v;
    this.left = null;
    this.right = null;
  }
}

// Function to print preorder traversal
function printPreorder(node) {
  if (node === null) {
    return;
  }

  // Deal with the node
  console.log(node.data);

  // Recur on left subtree
  printPreorder(node.left);

  // Recur on right subtree
  printPreorder(node.right);
}

// Driver code
function main() {
  const root = new Node(1);
  root.left = new Node(2);
  root.right = new Node(3);
  root.left.left = new Node(4);
  root.left.right = new Node(5);
  root.right.right = new Node(6);

  // Function call
  console.log("Preorder traversal of binary tree is:");
  printPreorder(root);
}

main();
TIME COMPLEXITY

Average case time complexity: O(n)
Worst-case time complexity: O(n)
Best case time complexity: O(n)



  `,
  selection: `
ALGORITHM

Initialization: Start with an unsorted array or list. 
Iteration: Iterate over the array. 
Find the minimum element: Find the smallest value in the unsorted portion of the array. 
Swap elements: Swap the minimum element with the first element in the unsorted portion of the array. 
Reduce the unsorted portion: The sorted portion of the array grows by one element. 
Repeat: Repeat the process until there are no more elements left in the unsorted portion of the array. 
Completion: The array is sorted

CODE

  void selectionSort(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx]) {
                minIdx = j;
            }
        }
        swap(arr[i], arr[minIdx]);
    }
}

TIME COMPLEXITY

Average case time complexity: O(n2)
Worst-case time complexity: O(n2)
Best case time complexity: O(n2)


  `,
  insertion: `

ALGORITHM

Step 1 -> Mark the first element as sorted: Consider the first element to be the beginning of the sorted subarray. 
Step 2 -> Compare the next element: Compare the next element with the elements in the sorted part of the array. 
Step 3 -> Shift larger elements: Shift all larger elements in the sorted part one position to the right. 
Step 4 -> Insert the element: Insert the element into its correct position in the sorted part. 
Step 5 -> Repeat: Repeat the process until all elements are sorted

CODE

void insertionSort(int arr[], int n) {
    for (int i = 1; i < n; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
}
TIME COMPLEXITY

Best case time complexity: O(n)
Average and worst-case time complexity: O(n2)

  `,
  merge: `

ALGORITHM

Divide: Split the unsorted array into two sub-arrays of roughly equal size. 
Repeat: Continue to divide the sub-arrays until each sub-array has only one element. 
Merge: Compare the smallest elements from each sub-array and copy the smaller one to a temporary array. Move the pointer of the sub-array with the smaller element forward. 
Repeat: Repeat step 3 until one of the sub-arrays is empty. 
Copy: Copy the remaining elements from the non-empty sub-array to the temporary array. 
Copy back: Copy the elements back from the temporary array to the original list.

CODE

void merge(int arr[], int left, int mid, int right) {
    int n1 = mid - left + 1;
    int n2 = right - mid;
    int leftArr[n1], rightArr[n2];

    for (int i = 0; i < n1; i++) leftArr[i] = arr[left + i];
    for (int j = 0; j < n2; j++) rightArr[j] = arr[mid + 1 + j];

    int i = 0, j = 0, k = left;
    while (i < n1 && j < n2) {
        if (leftArr[i] <= rightArr[j]) {
            arr[k] = leftArr[i];
            i++;
        } else {
            arr[k] = rightArr[j];
            j++;
        }
        k++;
    }

    while (i < n1) {
        arr[k] = leftArr[i];
        i++;
        k++;
    }

    while (j < n2) {
        arr[k] = rightArr[j];
        j++;
        k++;
    }
}

void mergeSort(int arr[], int left, int right) {
    if (left < right) {
        int mid = left + (right - left) / 2;
        mergeSort(arr, left, mid);
        mergeSort(arr, mid + 1, right);
        merge(arr, left, mid, right);
    }
}

TIME COMPLEXITY

Best and Average time complexity: O(n log n)
Worst-case time complexity: O(n log n)



  `,
  quick: `

  ALGORITHM

Select a pivot: Choose an element from the array to use as a pivot. The pivot can be the first, last, or a random element, or the median of a few elements. 
Partition the array: Split the array into two parts, with elements smaller than the pivot on the left and elements larger than the pivot on the right. 
Repeat: Apply Quick Sort to each sub-array until they are sorted.


CODE

  int partition(int arr[], int low, int high) {
    int pivot = arr[high];
    int i = low - 1;
    for (int j = low; j < high; j++) {
        if (arr[j] <= pivot) {
            i++;
            swap(arr[i], arr[j]);
        }
    }
    swap(arr[i + 1], arr[high]);
    return i + 1;
}

void quickSort(int arr[], int low, int high) {
    if (low < high) {
        int pi = partition(arr, low, high);
        quickSort(arr, low, pi - 1);
        quickSort(arr, pi + 1, high);
    }
}
TIME COMPLEXITY

Best and Average time complexity: O(n log n)
Worst-case time complexity: (n2)

    `
  
};


// Event listener to display algorithm code
document.getElementById("algorithmSelect").addEventListener("change", (e) => {
  const selectedAlgorithm = e.target.value;
  algorithmCodeDisplay.textContent = algorithmsCode[selectedAlgorithm] || "Code not available.";
});

// Event Listeners
document.getElementById("visualizeBtn").addEventListener("click", visualizeTree);
document.getElementById("runAlgoBtn").addEventListener("click", runWithRefresh);
document.getElementById("algorithmSelect").addEventListener("change", updateInputVisibility);

// Initialize Input Visibility
updateInputVisibility();

// Global Delay Function for Animations
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Update Input Fields Based on Selected Algorithm
function updateInputVisibility() {
  const algo = document.getElementById("algorithmSelect").value;
  // Hide all extra inputs initially
  document.getElementById("search-block").style.display = "none";
  document.getElementById("insert-block").style.display = "none";
  document.getElementById("delete-block").style.display = "none";
  document.getElementById("construct-pre-in-block").style.display = "none";
  document.getElementById("construct-post-in-block").style.display = "none";
  document.getElementById("nodes-block").style.display = "block";

  if (algo === "BSTSearch") {
    document.getElementById("search-block").style.display = "block";
  } else if (algo === "BSTInsert") {
    document.getElementById("insert-block").style.display = "block";
  } else if (algo === "BSTDelete") {
    document.getElementById("delete-block").style.display = "block";
  } 
  else if (algo === "FromPreIn") {
    document.getElementById("nodes-block").style.display = "none";
    document.getElementById("construct-pre-in-block").style.display = "block";
  } else if (algo === "FromPostIn") {
    document.getElementById("nodes-block").style.display = "none";
    document.getElementById("construct-post-in-block").style.display = "block";
  }
}

// Run Algorithm with a slight delay to re-render tree first
function runWithRefresh() {
  visualizeTree();
  setTimeout(runAlgorithm, 500);
}

// Visualize Tree Based on Input
async function visualizeTree() {
  const algo = document.getElementById("algorithmSelect").value;
  
  let nodes;
  if (algo === "FromPreIn") {
    const preorder = document.getElementById("preInput").value.trim().split(",").map(x=>x.trim()).map(Number);
    const inorder = document.getElementById("inInput").value.trim().split(",").map(x=>x.trim()).map(Number);
    if (!preorder.length || !inorder.length) {
      alert("Please provide valid preorder and inorder inputs.");
      return;
    }
    document.getElementById("explanationText").innerHTML = "Constructing the tree from Preorder and Inorder...";
    // Animate construction
    currentTreeData = { root: null };
    const root = await animateBuildFromPreIn(preorder, inorder);
    currentTreeData.root = root;
    addExplanationStep("Tree construction from Pre/In completed.");
    renderTree(currentTreeData.root);
    return;
  } else if (algo === "FromPostIn") {
    const postorder = document.getElementById("postInput").value.trim().split(",").map(x=>x.trim()).map(Number);
    const inorder = document.getElementById("inInput2").value.trim().split(",").map(x=>x.trim()).map(Number);
    if (!postorder.length || !inorder.length) {
      alert("Please provide valid postorder and inorder inputs.");
      return;
    }
    document.getElementById("explanationText").innerHTML = "Constructing the tree from Postorder and Inorder...";
    // No animation requested for post-in (but could be done similarly)
    let root = buildTreeFromPostIn(postorder, inorder);
    currentTreeData = { root };
    renderTree(currentTreeData.root);
    addExplanationStep("Tree construction from Post/In completed.");
    return;
  } else {
    const nodesInput = document.getElementById("nodesInput").value;
    nodes = nodesInput.split(",").map(x => x.trim()).map(Number).filter(x=>!isNaN(x));

    if (!nodes || nodes.length === 0) {
      alert("Please provide valid node input.");
      return;
    }

    let root = null;
    for (let val of nodes) {
      root = insertNode(root, val);
    }

    currentTreeData = { root };
    renderTree(currentTreeData.root);
    document.getElementById("explanationText").innerHTML = `BST visualized. Select an algorithm and run it.`;
  }
}

// Basic BST Insert (Non-animated, used for initial tree build)
function insertNode(root, key) {
  if (root == null) {
    return { key, left: null, right: null };
  }
  if (key < root.key) {
    root.left = insertNode(root.left, key);
  } else if (key > root.key) {
    root.right = insertNode(root.right, key);
  }
  return root;
}

// Animated Construction from Pre/In
async function animateBuildFromPreIn(preorder, inorder) {
  // This function will recursively build and animate
  // We'll define a helper that returns a subtree
  async function build(pre, ino) {
    if (!pre.length || !ino.length) return null;
    let rootVal = pre[0];
    let mid = ino.indexOf(rootVal);
    if (mid === -1) {
      alert("Invalid Preorder and Inorder traversal inputs.");
      return null;
    }

    // Highlight the root selection step
    addExplanationStep(`Current Preorder: [${pre.join(", ")}], Inorder: [${ino.join(", ")}]`);
    addExplanationStep(`Root is chosen from Preorder: ${rootVal}`);

    // Splitting inorder
    let leftIn = ino.slice(0, mid);
    let rightIn = ino.slice(mid+1);
    addExplanationStep(`Inorder is split into left subtree: [${leftIn.join(", ")}] and right subtree: [${rightIn.join(", ")}]`);

    // Splitting preorder (excluding the root)
    let leftPre = pre.slice(1, 1+leftIn.length);
    let rightPre = pre.slice(1+leftIn.length);

    addExplanationStep(`Preorder for left subtree: [${leftPre.join(", ")}], Preorder for right subtree: [${rightPre.join(", ")}]`);

    // Create the root node
    let root = { key: rootVal, left: null, right: null };
    // Render partial tree (just root for now)
    // We'll render after each insertion to visualize the construction steps:
    renderTree(root);
    highlightNodeByKey(rootVal, 'node-final');
    addExplanationStep(`Placing node ${rootVal} as the root (highlighted).`);
    await delay(1000);
    clearHighlights('node-final');

    // Recursively build left and right subtree
    root.left = await build(leftPre, leftIn);
    renderTree(root);
    await delay(500);

    root.right = await build(rightPre, rightIn);
    renderTree(root);
    await delay(500);

    // Return the built subtree
    return root;
  }

  return await build(preorder, inorder);
}

// Build Tree from Postorder and Inorder Traversals (No animation requested)
function buildTreeFromPostIn(postorder, inorder) {
  if (!postorder.length || !inorder.length) return null;
  let rootVal = postorder[postorder.length-1];
  let mid = inorder.indexOf(rootVal);
  if (mid === -1) {
    alert("Invalid Postorder and Inorder traversal inputs.");
    return null;
  }
  let leftIn = inorder.slice(0, mid);
  let rightIn = inorder.slice(mid+1);
  let leftPost = postorder.slice(0, leftIn.length);
  let rightPost = postorder.slice(leftIn.length, postorder.length-1);
  let root = { key: rootVal, left: null, right: null };
  root.left = buildTreeFromPostIn(leftPost, leftIn);
  root.right = buildTreeFromPostIn(rightPost, rightIn);
  return root;
}

// Render Tree with Animations and Unique IDs
function renderTree(root) {
  const visualizer = document.getElementById("visualizer");
  visualizer.innerHTML = "";
  if (!root) return;

  const svgNS = "http://www.w3.org/2000/svg";
  const width = visualizer.clientWidth || 800;
  const height = visualizer.clientHeight || 600;
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("width", width);
  svg.setAttribute("height", height);
  visualizer.appendChild(svg);

  let layout = getTreeLayout(root, width, height);

  // Assign unique IDs to nodes
  for (let i = 0; i < layout.length; i++) {
    layout[i].id = "node-" + (nodeIdCounter++);
  }

  // Draw Edges
  for (let nodeInfo of layout) {
    let n = nodeInfo.node;
    if (n.left) {
      let leftInfo = layout.find(x => x.node === n.left);
      drawEdge(svg, nodeInfo.x, nodeInfo.y, leftInfo.x, leftInfo.y, nodeInfo.id, leftInfo.id);
    }
    if (n.right) {
      let rightInfo = layout.find(x => x.node === n.right);
      drawEdge(svg, nodeInfo.x, nodeInfo.y, rightInfo.x, rightInfo.y, nodeInfo.id, rightInfo.id);
    }
  }

  // Draw Nodes
  for (let nodeInfo of layout) {
    drawNode(svg, nodeInfo);
  }
}

// Get Tree Layout Positions
function getTreeLayout(root, width, height) {
  let coords = [];
  function inorder(n, depth) {
    if (!n) return;
    inorder(n.left, depth + 1);
    coords.push({ node: n, depth });
    inorder(n.right, depth + 1);
  }
  inorder(root, 0);

  let count = coords.length;
  let xUnit = width / (count + 1);
  for (let i = 0; i < coords.length; i++) {
    coords[i].x = (i + 1) * xUnit;
    coords[i].y = 80 * (coords[i].depth + 1);
  }
  return coords;
}

// Draw Edge Between Nodes
function drawEdge(svg, x1, y1, x2, y2, parentId, childId) {
  const line = document.createElementNS(svg.namespaceURI, "line");
  line.setAttribute("x1", x1);
  line.setAttribute("y1", y1);
  line.setAttribute("x2", x2);
  line.setAttribute("y2", y2);
  line.setAttribute("class", "edge-line");
  line.dataset.parent = parentId;
  line.dataset.child = childId;
  svg.appendChild(line);
}

// Draw Individual Node
function drawNode(svg, info) {
  const r = 20;
  const circle = document.createElementNS(svg.namespaceURI, "circle");
  circle.setAttribute("cx", info.x);
  circle.setAttribute("cy", info.y);
  circle.setAttribute("r", r);
  circle.setAttribute("class", "node-circle");
  circle.setAttribute("id", info.id);
  circle.dataset.key = info.node.key; 
  svg.appendChild(circle);

  const text = document.createElementNS(svg.namespaceURI, "text");
  text.setAttribute("x", info.x);
  text.setAttribute("y", info.y + 5);
  text.setAttribute("text-anchor", "middle");
  text.setAttribute("class", "node-text");
  text.textContent = info.node.key;
  svg.appendChild(text);
}

// Highlight a Node by Its Key
function highlightNodeByKey(key, className) {
  const circle = [...document.querySelectorAll('.node-circle')]
                  .find(c => Number(c.dataset.key) === key);
  if (circle) {
    circle.classList.add(className);
  }
}

// Remove a Specific Highlight Class from All Nodes
function clearHighlights(className) {
  document.querySelectorAll('.' + className).forEach(el => el.classList.remove(className));
}

// Add Incremental Explanation Steps
function addExplanationStep(text) {
  const expl = document.getElementById("explanationText");
  expl.innerHTML += text + "<br/>";
  expl.scrollTop = expl.scrollHeight;
}

// Traversal Animations
async function animateInorder(node) {
  if (!node) return;
  await animateInorder(node.left);
  highlightNodeByKey(node.key, 'node-current');
  addExplanationStep("Visiting node " + node.key + " in inorder traversal");
  await delay(500); 
  highlightNodeByKey(node.key, 'node-visited');
  clearHighlights('node-current');
  await animateInorder(node.right);
}

async function animatePreorder(node) {
  if (!node) return;
  highlightNodeByKey(node.key, 'node-current');
  addExplanationStep("Visiting node " + node.key + " in preorder traversal");
  await delay(500);
  highlightNodeByKey(node.key, 'node-visited');
  clearHighlights('node-current');
  await animatePreorder(node.left);
  await animatePreorder(node.right);
}

async function animatePostorder(node) {
  if (!node) return;
  await animatePostorder(node.left);
  await animatePostorder(node.right);
  highlightNodeByKey(node.key, 'node-current');
  addExplanationStep("Visiting node " + node.key + " in postorder traversal");
  await delay(500);
  highlightNodeByKey(node.key, 'node-visited');
  clearHighlights('node-current');
}

// Animated BST Search with full path highlight on find
async function animateBSTSearch(node, key) {
  let current = node;
  let path = [];
  while (current) {
    highlightNodeByKey(current.key, 'node-current');
    addExplanationStep("Checking node " + current.key);
    await delay(500);
    clearHighlights('node-current');
    path.push(current.key);
    if (key === current.key) {
      addExplanationStep("Key " + key + " found!");
      // Highlight entire path
      for (let pKey of path) {
        highlightNodeByKey(pKey, 'node-final');
      }
      return true;
    } else if (key < current.key) {
      addExplanationStep("Going left");
      current = current.left;
    } else {
      addExplanationStep("Going right");
      current = current.right;
    }
  }
  addExplanationStep("Key " + key + " not found.");
  return false;
}

// Animated BST Insert
async function animateBSTInsert(node, key) {
  let current = node;
  let parent = null;
  while (current) {
    highlightNodeByKey(current.key, 'node-current');
    addExplanationStep("Comparing key " + key + " with node " + current.key);
    await delay(500);
    if (key < current.key) {
      addExplanationStep("Going left");
      parent = current;
      current = current.left;
    } else if (key > current.key) {
      addExplanationStep("Going right");
      parent = current;
      current = current.right;
    } else {
      addExplanationStep("Key " + key + " already exists. No insertion performed.");
      highlightNodeByKey(current.key, 'node-final');
      clearHighlights('node-current');
      return { inserted: false, newRoot: node };
    }
    clearHighlights('node-current');
  }
  // Insert the new node
  const newNode = { key, left: null, right: null };
  if (parent) {
    if (key < parent.key) {
      parent.left = newNode;
    } else {
      parent.right = newNode;
    }
    highlightNodeByKey(newNode.key, 'node-final');
    addExplanationStep("Inserted key " + key + " as a child of node " + parent.key);
  } else {
    // If no parent, the tree was empty
    node = newNode;
    highlightNodeByKey(newNode.key, 'node-final');
    addExplanationStep("Inserted key " + key + " as the root node.");
  }
  return { inserted: true, newRoot: node };
}

// Animated BST Delete
async function animateBSTDelete(node, key) {
  let current = node;
  let parent = null;
  while (current) {
    highlightNodeByKey(current.key, 'node-current');
    addExplanationStep("Searching for key " + key + " to delete.");
    await delay(500);
    if (key < current.key) {
      addExplanationStep("Going left");
      parent = current;
      current = current.left;
    } else if (key > current.key) {
      addExplanationStep("Going right");
      parent = current;
      current = current.right;
    } else {
      addExplanationStep("Found node " + key + ". Proceeding to delete.");
      highlightNodeByKey(current.key, 'node-final');
      await delay(500);
      // Handle deletion cases
      if (current.left == null && current.right == null) {
        if (parent == null) {
          node = null;
        } else if (parent.left === current) {
          parent.left = null;
        } else {
          parent.right = null;
        }
        addExplanationStep("Deleted leaf node " + key + ".");
      } else if (current.left == null) {
        if (parent == null) {
          node = current.right;
        } else if (parent.left === current) {
          parent.left = current.right;
        } else {
          parent.right = current.right;
        }
        addExplanationStep("Deleted node " + key + " with only right child.");
      } else if (current.right == null) {
        if (parent == null) {
          node = current.left;
        } else if (parent.left === current) {
          parent.left = current.left;
        } else {
          parent.right = current.left;
        }
        addExplanationStep("Deleted node " + key + " with only left child.");
      } else {
        // Node with two children: Find inorder successor
        let successorParent = current;
        let successor = current.right;
        while (successor.left) {
          highlightNodeByKey(successor.key, 'node-current');
          addExplanationStep("Finding inorder successor for node " + key + ".");
          await delay(500);
          successorParent = successor;
          successor = successor.left;
          clearHighlights('node-current');
        }
        addExplanationStep("Inorder successor found: " + successor.key + ".");
        current.key = successor.key;
        if (successorParent.left === successor) {
          successorParent.left = successor.right;
        } else {
          successorParent.right = successor.right;
        }
        addExplanationStep("Replaced node " + key + " with successor " + successor.key + ".");
      }
      return { deleted: true, newRoot: node };
    }
    clearHighlights('node-current');
  }
  addExplanationStep("Key " + key + " not found. No deletion performed.");
  return { deleted: false, newRoot: node };
}

// Run Algorithm Based on Selection
async function runAlgorithm() {
  if (!currentTreeData || !currentTreeData.root) {
    alert("Please visualize the tree first!");
    return;
  }
  const algo = document.getElementById("algorithmSelect").value;
  currentAlgorithm = algo;
  traversalResult = [];
  document.getElementById("explanationText").innerHTML = ""; // Clear previous explanation

  let root = currentTreeData.root;

  if (algo === "Preorder") {
    addExplanationStep("Starting Preorder Traversal");
    await animatePreorder(root);
    addExplanationStep("Preorder Traversal completed.");
  } else if (algo === "Inorder") {
    addExplanationStep("Starting Inorder Traversal");
    await animateInorder(root);
    addExplanationStep("Inorder Traversal completed.");
  } else if (algo === "Postorder") {
    addExplanationStep("Starting Postorder Traversal");
    await animatePostorder(root);
    addExplanationStep("Postorder Traversal completed.");
  } else if (algo === "BSTSearch") {
    const key = parseInt(document.getElementById("searchInput").value);
    if (isNaN(key)) { alert("Please enter a valid search key."); return; }
    addExplanationStep("Starting BST Search for key: " + key);
    const found = await animateBSTSearch(root, key);
    if (found) {
      addExplanationStep("BST Search completed. Key " + key + " found.");
    } else {
      addExplanationStep("BST Search completed. Key " + key + " not found.");
    }
  } else if (algo === "BSTInsert") {
    const key = parseInt(document.getElementById("insertInput").value);
    if (isNaN(key)) { alert("Please enter a valid insert key."); return; }
    addExplanationStep("Starting BST Insertion for key: " + key);
    const insertResult = await animateBSTInsert(root, key);
    if (insertResult.inserted) {
      currentTreeData.root = insertResult.newRoot;
      renderTree(currentTreeData.root);
      addExplanationStep("BST Insertion completed. Key " + key + " inserted.");
    } else {
      addExplanationStep("BST Insertion completed. Key " + key + " already exists.");
    }
  } else if (algo === "BSTDelete") {
    const key = parseInt(document.getElementById("deleteInput").value);
    if (isNaN(key)) { alert("Please enter a valid delete key."); return; }
    addExplanationStep("Starting BST Deletion for key: " + key);
    const deleteResult = await animateBSTDelete(root, key);
    if (deleteResult.deleted) {
      currentTreeData.root = deleteResult.newRoot;
      renderTree(currentTreeData.root);
      addExplanationStep("BST Deletion completed. Key " + key + " deleted.");
    } else {
      addExplanationStep("BST Deletion completed. Key " + key + " not found.");
    }
  } else if (algo === "FromPreIn" || algo==="FromPostIn") {
    addExplanationStep("Tree constructed from the given traversals. No further actions.");
  }
}

// Basic Traversal Functions (Without Animation)
function preorderTraversal(node, result) {
  if (!node) return;
  result.push(node.key);
  preorderTraversal(node.left, result);
  preorderTraversal(node.right, result);
}

function inorderTraversal(node, result) {
  if (!node) return;
  inorderTraversal(node.left, result);
  result.push(node.key);
  inorderTraversal(node.right, result);
}

function postorderTraversal(node, result) {
  if (!node) return;
  postorderTraversal(node.left, result);
  postorderTraversal(node.right, result);
  result.push(node.key);
}

// BST Search (Non-Animated)
function bstSearch(node, key) {
  let current = node;
  let path = [];
  while (current) {
    path.push(current.key);
    if (key === current.key) {
      return { found: true, path };
    } else if (key < current.key) {
      current = current.left;
    } else {
      current = current.right;
    }
  }
  return { found: false, path };
}

// Non-Animated Insert (not used for main animations)
function bstInsert(node, key) {
  if (node == null) {
    return { inserted: true, newRoot: { key, left: null, right: null } };
  }
  if (key < node.key) {
    const leftInsert = bstInsert(node.left, key);
    if (leftInsert.inserted) {
      node.left = leftInsert.newRoot;
      return { inserted: true, newRoot: node };
    } else {
      return { inserted: false, newRoot: node };
    }
  } else if (key > node.key) {
    const rightInsert = bstInsert(node.right, key);
    if (rightInsert.inserted) {
      node.right = rightInsert.newRoot;
      return { inserted: true, newRoot: node };
    } else {
      return { inserted: false, newRoot: node };
    }
  } else {
    return { inserted: false, newRoot: node };
  }
}

// Non-Animated Delete (not used for main animations)
function bstDelete(node, key) {
  if (node == null) {
    return { deleted: false, newRoot: null };
  }
  if (key < node.key) {
    const leftDelete = bstDelete(node.left, key);
    node.left = leftDelete.newRoot;
    return { deleted: leftDelete.deleted, newRoot: node };
  } else if (key > node.key) {
    const rightDelete = bstDelete(node.right, key);
    node.right = rightDelete.newRoot;
    return { deleted: rightDelete.deleted, newRoot: node };
  } else {
    // Node to be deleted found
    if (node.left == null && node.right == null) {
      return { deleted: true, newRoot: null };
    } else if (node.left == null) {
      return { deleted: true, newRoot: node.right };
    } else if (node.right == null) {
      return { deleted: true, newRoot: node.left };
    } else {
      // Node with two children: Get inorder successor
      let successor = getMin(node.right);
      node.key = successor.key;
      const rightDelete = bstDelete(node.right, successor.key);
      node.right = rightDelete.newRoot;
      return { deleted: true, newRoot: node };
    }
  }
}

// Get Minimum Value Node
function getMin(node) {
  while (node.left != null) {
    node = node.left;
  }
  return node;
}
