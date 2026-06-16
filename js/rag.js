import { updateThemeUI } from './app.js';

function buildGraph(edges) {
  const nodes = new Set();
  edges.forEach(([from, to]) => { nodes.add(from); nodes.add(to); });
  const rows = [...nodes].map(node => `<tr><td>${node}</td><td>${edges.filter(([from]) => from === node).map(([, to]) => to).join(', ') || 'None'}</td></tr>`).join('');
  return `
    <h3>Resource Allocation Graph</h3>
    <div class="table-wrap"><table><thead><tr><th>Node</th><th>Outgoing Edges</th></tr></thead><tbody>${rows}</tbody></table></div>
  `;
}

function detectCycle(edges) {
  const graph = {};
  edges.forEach(([from, to]) => {
    if (!graph[from]) graph[from] = [];
    graph[from].push(to);
  });
  const visited = new Set();
  const stack = new Set();
  function dfs(node) {
    if (stack.has(node)) return true;
    if (visited.has(node)) return false;
    visited.add(node);
    stack.add(node);
    const neighbors = graph[node] || [];
    for (const neighbor of neighbors) {
      if (dfs(neighbor)) return true;
    }
    stack.delete(node);
    return false;
  }
  return [...new Set(edges.flatMap(([from,to])=>[from,to]))].some(node => dfs(node));
}

function initRAG() {
  updateThemeUI();
  const form = document.getElementById('rag-form');
  const resultPanel = document.getElementById('algorithm-result');
  if (!form || !resultPanel) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const edges = document.getElementById('edges').value.trim().split('\n').map(line => line.trim()).filter(Boolean).map(line => line.split('->').map(part => part.trim()));
    const hasCycle = detectCycle(edges);
    resultPanel.innerHTML = `
      ${buildGraph(edges)}
      <div class="notification" style="margin-top:16px; background: rgba(239,77,107,0.1); border-color: rgba(239,77,107,0.2);">
        <h4>${hasCycle ? 'Deadlock Detected' : 'No Deadlock Detected'}</h4>
        <p>Graph cycle analysis indicates ${hasCycle ? 'one or more cycles' : 'no cycles found'} in the resource allocation graph.</p>
      </div>
    `;
  });
}

initRAG();
