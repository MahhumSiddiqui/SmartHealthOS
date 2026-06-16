import { updateThemeUI } from './app.js';

function toMinutes(time) {
  const [hours, mins] = time.split(':').map(Number);
  return hours * 60 + mins;
}

function buildResult(processes) {
  const totalWaiting = processes.reduce((sum, proc) => sum + proc.waitingTime, 0);
  const totalTurnaround = processes.reduce((sum, proc) => sum + proc.turnaroundTime, 0);
  const avgWaiting = (totalWaiting / processes.length).toFixed(1);
  const avgTurnaround = (totalTurnaround / processes.length).toFixed(1);
  const gantt = processes.map(proc => `<div style="padding:12px 14px; border-radius:14px; background:rgba(31,121,255,0.12); margin-bottom:8px;"><strong>${proc.claimId}</strong> from ${proc.startTime} to ${proc.finishTime}</div>`).join('');
  return `
    <h3>FCFS Schedule</h3>
    <p><strong>Average Waiting:</strong> ${avgWaiting} min</p>
    <p><strong>Average Turnaround:</strong> ${avgTurnaround} min</p>
    <div class="table-wrap"><table><thead><tr><th>Claim</th><th>Arrival</th><th>Burst</th><th>Waiting</th><th>Turnaround</th></tr></thead><tbody>${processes.map(proc => `<tr><td>${proc.claimId}</td><td>${proc.arrivalTime}</td><td>${proc.burstTime}</td><td>${proc.waitingTime}</td><td>${proc.turnaroundTime}</td></tr>`).join('')}</tbody></table></div>
    <div class="result-panel"><h4>Gantt Chart</h4>${gantt}</div>
  `;
}

function initFCFS() {
  updateThemeUI();
  const form = document.getElementById('algorithm-form');
  const resultPanel = document.getElementById('algorithm-result');
  if (!form || !resultPanel) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const rows = document.getElementById('fcfs-input').value.trim().split('\n').map(line => line.trim()).filter(Boolean);
    const processes = rows.map(row => {
      const [claimId, arrivalTime, burstTime] = row.split(',').map(part => part.trim());
      return { claimId, arrivalTime, burstTime: Number(burstTime), startTime: '', finishTime: '', waitingTime: 0, turnaroundTime: 0 };
    }).sort((a, b) => toMinutes(a.arrivalTime) - toMinutes(b.arrivalTime));
    let currentTime = toMinutes(processes[0].arrivalTime);
    processes.forEach(proc => {
      if (toMinutes(proc.arrivalTime) > currentTime) {
        currentTime = toMinutes(proc.arrivalTime);
      }
      proc.startTime = `${String(Math.floor(currentTime / 60)).padStart(2,'0')}:${String(currentTime % 60).padStart(2,'0')}`;
      proc.waitingTime = currentTime - toMinutes(proc.arrivalTime);
      currentTime += proc.burstTime;
      proc.finishTime = `${String(Math.floor(currentTime / 60)).padStart(2,'0')}:${String(currentTime % 60).padStart(2,'0')}`;
      proc.turnaroundTime = currentTime - toMinutes(proc.arrivalTime);
    });
    resultPanel.innerHTML = buildResult(processes);
  });
}

initFCFS();
