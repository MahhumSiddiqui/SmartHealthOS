import { updateThemeUI } from './app.js';

function buildResult(processes) {
  const avgWaiting = (processes.reduce((sum, proc) => sum + proc.waitingTime, 0) / processes.length).toFixed(1);
  const avgTurnaround = (processes.reduce((sum, proc) => sum + proc.turnaroundTime, 0) / processes.length).toFixed(1);
  const gantt = processes.map(proc => `<div style="padding:12px 14px; border-radius:14px; background:rgba(255,152,0,0.14); margin-bottom:8px;"><strong>${proc.claimId}</strong> [P${proc.priority}] ${proc.startTime} - ${proc.finishTime}</div>`).join('');
  return `
    <h3>Priority Schedule</h3>
    <p><strong>Average Waiting:</strong> ${avgWaiting} min</p>
    <p><strong>Average Turnaround:</strong> ${avgTurnaround} min</p>
    <div class="table-wrap"><table><thead><tr><th>Claim</th><th>Priority</th><th>Burst</th><th>Waiting</th><th>Turnaround</th></tr></thead><tbody>${processes.map(proc => `<tr><td>${proc.claimId}</td><td>${proc.priority}</td><td>${proc.burstTime}</td><td>${proc.waitingTime}</td><td>${proc.turnaroundTime}</td></tr>`).join('')}</tbody></table></div>
    <div class="result-panel"><h4>Gantt Chart</h4>${gantt}</div>
  `;
}

function initPriority() {
  updateThemeUI();
  const form = document.getElementById('algorithm-form');
  const resultPanel = document.getElementById('algorithm-result');
  if (!form || !resultPanel) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const rows = document.getElementById('priority-input').value.trim().split('\n').map(line => line.trim()).filter(Boolean);
    const processes = rows.map(row => {
      const [claimId, priority, burstTime] = row.split(',').map(part => part.trim());
      return { claimId, priority: Number(priority), burstTime: Number(burstTime), waitingTime: 0, turnaroundTime: 0, startTime: '', finishTime: '' };
    }).sort((a, b) => a.priority - b.priority || a.claimId.localeCompare(b.claimId));
    let currentTime = 0;
    processes.forEach(proc => {
      proc.startTime = `${String(Math.floor(currentTime / 60)).padStart(2,'0')}:${String(currentTime % 60).padStart(2,'0')}`;
      proc.waitingTime = currentTime;
      currentTime += proc.burstTime;
      proc.finishTime = `${String(Math.floor(currentTime / 60)).padStart(2,'0')}:${String(currentTime % 60).padStart(2,'0')}`;
      proc.turnaroundTime = currentTime;
    });
    resultPanel.innerHTML = buildResult(processes);
  });
}

initPriority();
