import { updateThemeUI } from './app.js';

function parseMatrix(value) {
  return value.trim().split('\n').map(line => {
    const parts = line.split(':');
    const values = parts[1].split(',').map(num => Number(num.trim()));
    return values;
  });
}

function parseVector(value) {
  return value.split(',').map(num => Number(num.trim()));
}

function buildResult(need, sequence, safe) {
  return `
    <h3>Banker's Algorithm Result</h3>
    <p><strong>Safe State:</strong> ${safe ? 'Yes' : 'No'}</p>
    <div class="table-wrap"><table><thead><tr><th>Process</th><th>Need Vector</th></tr></thead><tbody>${need.map((row, index) => `<tr><td>P${index + 1}</td><td>[${row.join(', ')}]</td></tr>`).join('')}</tbody></table></div>
    <p><strong>Safe Sequence:</strong> ${safe ? sequence.map(pid => `P${pid + 1}`).join(' → ') : 'None'}</p>
  `;
}

function initBanker() {
  updateThemeUI();
  const form = document.getElementById('banker-form');
  const resultPanel = document.getElementById('algorithm-result');
  if (!form || !resultPanel) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const allocation = parseMatrix(document.getElementById('allocation-matrix').value);
    const maximum = parseMatrix(document.getElementById('maximum-matrix').value);
    const available = parseVector(document.getElementById('available-resources').value);
    const n = allocation.length;
    const m = available.length;
    const need = allocation.map((row, i) => row.map((val, j) => maximum[i][j] - val));
    const work = [...available];
    const finish = new Array(n).fill(false);
    const sequence = [];
    let progress = true;
    while (sequence.length < n && progress) {
      progress = false;
      for (let i = 0; i < n; i++) {
        if (finish[i]) continue;
        const canProceed = need[i].every((needVal, j) => needVal <= work[j]);
        if (canProceed) {
          finish[i] = true;
          progress = true;
          sequence.push(i);
          for (let j = 0; j < m; j++) work[j] += allocation[i][j];
        }
      }
    }
    const safe = sequence.length === n;
    resultPanel.innerHTML = buildResult(need, sequence, safe);
  });
}

initBanker();
