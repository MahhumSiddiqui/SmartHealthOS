import { updateThemeUI } from './app.js';

function buildResult(processes, timeline) {
  const avgWaiting = (processes.reduce((sum, proc) => sum + proc.waitingTime, 0) / processes.length).toFixed(1);
  const avgTurnaround = (processes.reduce((sum, proc) => sum + proc.turnaroundTime, 0) / processes.length).toFixed(1);
  const gantt = timeline.map(item => `<div style="padding:10px 12px; border-radius:12px; background:rgba(31,121,255,0.12); margin-bottom:8px;"><strong>${item.claimId}</strong> @ ${item.start}-${item.end}</div>`).join('');
  return `
    <h3>Round Robin Schedule</h3>
    <p><strong>Average Waiting:</strong> ${avgWaiting} min</p>
    <p><strong>Average Turnaround:</strong> ${avgTurnaround} min</p>
    <div class="table-wrap"><table><thead><tr><th>Claim</th><th>Burst</th><th>Waiting</th><th>Turnaround</th></tr></thead><tbody>${processes.map(proc => `<tr><td>${proc.claimId}</td><td>${proc.burstTime}</td><td>${proc.waitingTime}</td><td>${proc.turnaroundTime}</td></tr>`).join('')}</tbody></table></div>
    <div class="result-panel"><h4>Gantt Chart</h4>${gantt}</div>
  `;
}

function formatTime(total) {
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function initRoundRobin() {
  updateThemeUI();
  const form = document.getElementById('algorithm-form');
  const resultPanel = document.getElementById('algorithm-result');
  if (!form || !resultPanel) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const quantum = Number(document.getElementById('rr-quantum').value);
    const rows = document.getElementById('rr-input').value.trim().split('\n').map(line => line.trim()).filter(Boolean);
    const processes = rows.map(row => {
      const [claimId, burstTime] = row.split(',').map(part => part.trim());
      return { claimId, burstTime: Number(burstTime), remaining: Number(burstTime), waitingTime: 0, turnaroundTime: 0, completed: false };
    });
    let currentTime = 0;
    const timeline = [];
    const queue = [...processes];
    while (queue.some(proc => !proc.completed)) {
      for (const proc of queue) {
        if (proc.completed) continue;
        const work = Math.min(proc.remaining, quantum);
        proc.waitingTime += currentTime - (proc.turnaroundTime + (proc.burstTime - proc.remaining));
        timeline.push({ claimId: proc.claimId, start: formatTime(currentTime), end: formatTime(currentTime + work) });
        currentTime += work;
        proc.remaining -= work;
        if (proc.remaining === 0) {
          proc.completed = true;
          proc.turnaroundTime = currentTime;
        }
      }
    }
    processes.forEach(proc => {
      proc.waitingTime = proc.turnaroundTime - proc.burstTime;
    });
    resultPanel.innerHTML = buildResult(processes, timeline);
  });
}

initRoundRobin();
