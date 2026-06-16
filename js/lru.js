import { updateThemeUI } from './app.js';

function buildResult(framesHistory, hits, faults) {
  return `
    <h3>LRU Page Replacement</h3>
    <p><strong>Page Hits:</strong> ${hits}</p>
    <p><strong>Page Faults:</strong> ${faults}</p>
    <div class="table-wrap"><table><thead><tr><th>Step</th><th>Reference</th><th>Frames State</th></tr></thead><tbody>${framesHistory.map((item, index) => `<tr><td>${index + 1}</td><td>${item.page}</td><td>[${item.frames.join(', ')}]</td></tr>`).join('')}</tbody></table></div>
  `;
}

function initLRU() {
  updateThemeUI();
  const form = document.getElementById('lru-form');
  const resultPanel = document.getElementById('algorithm-result');
  if (!form || !resultPanel) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const pages = document.getElementById('lru-pages').value.split(',').map(p => p.trim()).filter(Boolean);
    const frameCount = Number(document.getElementById('lru-frames').value);
    const frames = [];
    const recent = [];
    let hits = 0;
    let faults = 0;
    const history = [];
    pages.forEach(page => {
      const hit = frames.includes(page);
      if (hit) {
        hits += 1;
      } else {
        faults += 1;
        if (frames.length < frameCount) frames.push(page);
        else {
          const leastRecent = recent.find(entry => frames.includes(entry));
          const index = frames.indexOf(leastRecent);
          frames[index] = page;
        }
      }
      recent.unshift(page);
      while (recent.length > 50) recent.pop();
      history.push({ page, frames: [...frames] });
    });
    resultPanel.innerHTML = buildResult(history, hits, faults);
  });
}

initLRU();
