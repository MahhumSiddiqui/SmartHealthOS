import { updateThemeUI } from './app.js';

function buildResult(framesHistory, hits, faults) {
  return `
    <h3>Optimal Page Replacement</h3>
    <p><strong>Page Hits:</strong> ${hits}</p>
    <p><strong>Page Faults:</strong> ${faults}</p>
    <div class="table-wrap"><table><thead><tr><th>Step</th><th>Reference</th><th>Frames State</th></tr></thead><tbody>${framesHistory.map((item, index) => `<tr><td>${index + 1}</td><td>${item.page}</td><td>[${item.frames.join(', ')}]</td></tr>`).join('')}</tbody></table></div>
  `;
}

function getNextUse(pages, currentIndex, frame) {
  for (let i = currentIndex + 1; i < pages.length; i++) {
    if (pages[i] === frame) return i;
  }
  return Infinity;
}

function initOptimal() {
  updateThemeUI();
  const form = document.getElementById('optimal-form');
  const resultPanel = document.getElementById('algorithm-result');
  if (!form || !resultPanel) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const pages = document.getElementById('optimal-pages').value.split(',').map(p => p.trim()).filter(Boolean);
    const frameCount = Number(document.getElementById('optimal-frames').value);
    const frames = [];
    let hits = 0;
    let faults = 0;
    const history = [];
    pages.forEach((page, index) => {
      if (frames.includes(page)) {
        hits += 1;
      } else {
        faults += 1;
        if (frames.length < frameCount) {
          frames.push(page);
        } else {
          let replaceIndex = 0;
          let farthest = -1;
          frames.forEach((frame, idx) => {
            const nextUse = getNextUse(pages, index, frame);
            if (nextUse > farthest) {
              farthest = nextUse;
              replaceIndex = idx;
            }
          });
          frames[replaceIndex] = page;
        }
      }
      history.push({ page, frames: [...frames] });
    });
    resultPanel.innerHTML = buildResult(history, hits, faults);
  });
}

initOptimal();
