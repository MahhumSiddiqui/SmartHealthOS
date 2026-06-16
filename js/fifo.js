import { updateThemeUI } from './app.js';

function buildResult(framesHistory, hits, faults) {
  return `
    <h3>FIFO Page Replacement</h3>
    <p><strong>Page Hits:</strong> ${hits}</p>
    <p><strong>Page Faults:</strong> ${faults}</p>
    <div class="table-wrap"><table><thead><tr><th>Step</th><th>Reference</th><th>Frames State</th></tr></thead><tbody>${framesHistory.map((item, index) => `<tr><td>${index + 1}</td><td>${item.page}</td><td>[${item.frames.join(', ')}]</td></tr>`).join('')}</tbody></table></div>
  `;
}

function initFIFO() {
  updateThemeUI();
  const form = document.getElementById('fifo-form');
  const resultPanel = document.getElementById('algorithm-result');
  if (!form || !resultPanel) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const pages = document.getElementById('fifo-pages').value.split(',').map(p => p.trim()).filter(Boolean);
    const frameCount = Number(document.getElementById('fifo-frames').value);
    const frames = [];
    let pointer = 0;
    let hits = 0;
    let faults = 0;
    const history = [];
    pages.forEach(page => {
      const exists = frames.includes(page);
      if (exists) hits += 1;
      else {
        faults += 1;
        if (frames.length < frameCount) frames.push(page);
        else frames[pointer] = page;
        pointer = (pointer + 1) % frameCount;
      }
      history.push({ page, frames: [...frames] });
    });
    resultPanel.innerHTML = buildResult(history, hits, faults);
  });
}

initFIFO();
