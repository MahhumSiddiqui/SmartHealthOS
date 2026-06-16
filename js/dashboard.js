import { getAnalytics, getClaims, getUsers } from './app.js';

function createBar(label, value, total) {
  const percentage = total ? Math.round(value / total * 100) : 0;
  return `
    <div class="bar-row">
      <span class="bar-label">${label}</span>
      <span>${percentage}%</span>
    </div>
    <div class="bar-track"><span class="bar-fill" style="width:${percentage}%"></span></div>
  `;
}

function initReportsPage() {
  const summary = getAnalytics();
  const stats = document.querySelector('.stats-cards');
  const chartArea = document.querySelector('.analytics-charts');
  const trendArea = document.querySelector('.trend-data');
  const highRisk = getClaims().filter(claim => claim.riskLevel === 'High Risk').length;

  if (stats) {
    stats.innerHTML = `
      <div class="card"><h3>Total Claims</h3><p>${summary.total}</p></div>
      <div class="card"><h3>Approved</h3><p>${summary.approved}</p></div>
      <div class="card"><h3>Rejected</h3><p>${summary.rejected}</p></div>
      <div class="card"><h3>Pending</h3><p>${summary.pending}</p></div>
      <div class="card"><h3>High Risk</h3><p>${highRisk}</p></div>
    `;
  }

  if (chartArea) {
    chartArea.innerHTML = `
      <div class="bar-block">
        <h3>Approval Distribution</h3>
        ${createBar('Approved', summary.approved, summary.total)}
        ${createBar('Rejected', summary.rejected, summary.total)}
        ${createBar('Pending', summary.pending, summary.total)}
        ${createBar('High Risk', highRisk, summary.total)}
      </div>
      <div class="bar-block">
        <h3>Claims by Hospital</h3>
        ${Object.entries(getClaims().reduce((acc, claim) => {
          acc[claim.hospitalName] = (acc[claim.hospitalName] || 0) + 1;
          return acc;
        }, {})).map(([hospital, count]) => `<div class="bar-row"><span class="bar-label">${hospital}</span><span>${count}</span></div><div class="bar-track"><span class="bar-fill" style="width:${Math.min(100,Math.round(count/summary.total*100))}%"></span></div>`).join('')}
      </div>
    `;
  }

  if (trendArea) {
    const monthly = getClaims().reduce((acc, claim) => {
      const month = claim.submissionDate.slice(0,7);
      acc[month] = (acc[month] || 0) + 1;
      return acc;
    }, {});
    trendArea.innerHTML = Object.entries(monthly).map(([month, count]) => `
      <div class="notification"><h4>${month}</h4><p>${count} claims processed</p></div>
    `).join('');
  }
}

export { initReportsPage };
