import { updateThemeUI } from './app.js';

function buildResult(allocations, blocks, totalBlockMemory, totalFragment) {
  return `
    <h3>Worst Fit Allocation</h3>
    <p><strong>Memory Utilization:</strong> ${((totalBlockMemory - totalFragment) / totalBlockMemory * 100).toFixed(1)}%</p>
    <p><strong>Total Fragmentation:</strong> ${totalFragment} units</p>
    <div class="table-wrap"><table><thead><tr><th>Process</th><th>Size</th><th>Block Assigned</th><th>Fragmentation</th></tr></thead><tbody>${allocations.map(item => `<tr><td>P${item.processIndex + 1}</td><td>${item.processSize}</td><td>${item.blockIndex === -1 ? 'Unallocated' : 'B' + (item.blockIndex + 1)}</td><td>${item.fragment}</td></tr>`).join('')}</tbody></table></div>
    <div class="result-panel"><h4>Memory Blocks</h4>${blocks.map((block, idx) => `<div class="notification"><strong>B${idx + 1}</strong> Size: ${block.size} | Free: ${block.free}</div>`).join('')}</div>
  `;
}

function initWorstFit() {
  updateThemeUI();
  const form = document.getElementById('worstfit-form');
  const resultPanel = document.getElementById('algorithm-result');
  if (!form || !resultPanel) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const blocks = document.getElementById('worstfit-blocks').value.split(',').map(v => ({ size: Number(v.trim()), free: Number(v.trim()) }));
    const processes = document.getElementById('worstfit-processes').value.split(',').map(v => Number(v.trim()));
    let totalFragment = 0;
    const allocations = processes.map((size, processIndex) => {
      let worstIndex = -1;
      let worstFit = -1;
      blocks.forEach((block, index) => {
        if (block.free >= size && block.free - size > worstFit) {
          worstFit = block.free - size;
          worstIndex = index;
        }
      });
      if (worstIndex !== -1) {
        blocks[worstIndex].free -= size;
        const fragment = blocks[worstIndex].free;
        totalFragment += fragment;
        return { processIndex, processSize: size, blockIndex: worstIndex, fragment };
      }
      return { processIndex, processSize: size, blockIndex: -1, fragment: 0 };
    });
    const totalBlockMemory = blocks.reduce((sum, block) => sum + block.size, 0);
    resultPanel.innerHTML = buildResult(allocations, blocks, totalBlockMemory, totalFragment);
  });
}

initWorstFit();
