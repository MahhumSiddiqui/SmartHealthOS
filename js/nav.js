function initSidebar(currentPage) {
  const base = window.location.pathname.includes('/algorithms/') || window.location.pathname.includes('\\algorithms\\') ? '../' : './';
  const navList = [
    { label: 'Dashboard', href: 'admin.html' },
    { label: 'Submit Claim', href: 'submit-claim.html' },
    { label: 'Track Claim', href: 'track-claim.html' },
    { label: 'Reports', href: 'reports.html' },
    { label: 'Hospital', href: 'hospital.html' },
    { label: 'Policyholder', href: 'policyholder.html' },
    { label: 'Officer', href: 'officer.html' },
    { label: 'FCFS', href: 'algorithms/fcfs.html' },
    { label: 'Priority', href: 'algorithms/priority.html' },
    { label: 'Round Robin', href: 'algorithms/roundrobin.html' },
    { label: 'Banker', href: 'algorithms/banker.html' },
    { label: 'RAG', href: 'algorithms/rag.html' },
    { label: 'FIFO', href: 'algorithms/fifo.html' },
    { label: 'LRU', href: 'algorithms/lru.html' },
    { label: 'Optimal', href: 'algorithms/optimal.html' },
    { label: 'First Fit', href: 'algorithms/firstfit.html' },
    { label: 'Best Fit', href: 'algorithms/bestfit.html' },
    { label: 'Worst Fit', href: 'algorithms/worstfit.html' }
  ];
  const sidebar = document.querySelector('.menu');
  if (!sidebar) return;
  sidebar.innerHTML = navList.map(item => `
    <a href="${base}${item.href}" ${item.href.endsWith(currentPage) ? 'class="active"' : ''}>
      ${item.label}
    </a>
  `).join('');
}

export { initSidebar };
