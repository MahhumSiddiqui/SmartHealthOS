import { getClaims, saveClaims, getCurrentUser, addClaim, updateClaim, deleteClaim, calculateFraudScore, getUsers, saveUsers, getClaimById } from './app.js';

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
}

function statusClass(status) {
  if (status === 'Approved') return 'badge-approved';
  if (status === 'Rejected') return 'badge-rejected';
  return 'badge-pending';
}

function riskClass(risk) {
  if (risk === 'High Risk') return 'high-risk';
  if (risk === 'Medium Risk') return 'medium-risk';
  return 'low-risk';
}

function buildSidebar(current) {
  const navList = [
    { label: 'Dashboard', href: 'admin.html' },
    { label: 'Submit Claim', href: 'submit-claim.html' },
    { label: 'Track Claim', href: 'track-claim.html' },
    { label: 'Reports', href: 'reports.html' },
    { label: 'Hospital', href: 'hospital.html' },
    { label: 'Policyholder', href: 'policyholder.html' },
    { label: 'Officer', href: 'officer.html' },
    { label: 'Algorithms', href: 'algorithms/fcfs.html' }
  ];
  const sidebar = document.querySelector('.menu');
  if (!sidebar) return;
  sidebar.innerHTML = navList.map(item => `
    <a href="${item.href}" ${item.href.endsWith(current) ? 'class="active"' : ''}>
      ${item.label}
    </a>
  `).join('');
}

function renderClaimTable(claims, tableBody, includeActions = false) {
  tableBody.innerHTML = claims.map(claim => `
    <tr>
      <td>${claim.claimId}</td>
      <td>${claim.patientName}</td>
      <td>${claim.policyNumber}</td>
      <td>${claim.hospitalName}</td>
      <td>${formatCurrency(claim.claimAmount)}</td>
      <td>${claim.approvalStatus}</td>
      <td><span class="status-pill ${riskClass(claim.riskLevel)}">${claim.riskLevel}</span></td>
      <td>${claim.fraudScore}</td>
      <td>${claim.submissionDate}</td>
      ${includeActions ? `<td><button class="secondary" data-edit="${claim.claimId}">Edit</button><button class="secondary" data-delete="${claim.claimId}">Delete</button></td>` : ''}
    </tr>
  `).join('');
}

function initHospitalPage() {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    window.location.href = 'login.html';
    return;
  }
  const form = document.getElementById('claim-form');
  const tbody = document.querySelector('#claims-table tbody');
  const search = document.getElementById('claims-search');
  const notificationPanel = document.querySelector('.notification-grid');
  const allClaims = getClaims();
  buildSidebar('hospital.html');

  function refreshTable(filter = '') {
    const claims = getClaims().filter(claim => claim.hospitalUser === currentUser.id && claim.claimId.toLowerCase().includes(filter.toLowerCase()));
    renderClaimTable(claims, tbody, true);
  }

  function updateNotifications() {
    const claims = getClaims().filter(claim => claim.hospitalUser === currentUser.id).slice(0, 3);
    if (!notificationPanel) return;
    notificationPanel.innerHTML = claims.map(claim => `
      <div class="notification">
        <h4>${claim.claimId} - ${claim.approvalStatus}</h4>
        <p>${claim.patientName} | ${claim.hospitalName}</p>
        <p class="small-text">Risk: ${claim.riskLevel} · Score: ${claim.fraudScore}</p>
      </div>
    `).join('');
  }

  function resetForm() {
    form.reset();
    document.getElementById('claim-id').value = '';
    document.getElementById('form-submit').textContent = 'Submit Claim';
  }

  function handleSubmit(event) {
    event.preventDefault();
    const claim = {
      claimId: document.getElementById('claim-id').value || `CLM${Math.floor(Math.random() * 9000 + 1000)}`,
      patientName: document.getElementById('patient-name').value.trim(),
      policyNumber: document.getElementById('policy-number').value.trim(),
      hospitalName: document.getElementById('hospital-name').value.trim(),
      claimAmount: Number(document.getElementById('claim-amount').value),
      treatmentDetails: document.getElementById('treatment-details').value.trim(),
      submissionDate: document.getElementById('submission-date').value || new Date().toISOString().slice(0, 10),
      hospitalUser: currentUser.id
    };
    if (document.getElementById('claim-id').value) {
      updateClaim(claim);
    } else {
      addClaim(claim);
    }
    resetForm();
    refreshTable(search.value);
    updateNotifications();
  }

  function handleTableClick(event) {
    const editTarget = event.target.closest('[data-edit]');
    const deleteTarget = event.target.closest('[data-delete]');
    if (editTarget) {
      const claim = getClaimById(editTarget.dataset.edit);
      if (!claim) return;
      document.getElementById('claim-id').value = claim.claimId;
      document.getElementById('patient-name').value = claim.patientName;
      document.getElementById('policy-number').value = claim.policyNumber;
      document.getElementById('hospital-name').value = claim.hospitalName;
      document.getElementById('claim-amount').value = claim.claimAmount;
      document.getElementById('treatment-details').value = claim.treatmentDetails;
      document.getElementById('submission-date').value = claim.submissionDate;
      document.getElementById('form-submit').textContent = 'Update Claim';
    }
    if (deleteTarget) {
      deleteClaim(deleteTarget.dataset.delete);
      refreshTable(search.value);
      updateNotifications();
    }
  }

  if (form) {
    form.addEventListener('submit', handleSubmit);
  }
  if (tbody) {
    tbody.addEventListener('click', handleTableClick);
  }
  if (search) {
    search.addEventListener('input', () => refreshTable(search.value));
  }

  refreshTable();
  updateNotifications();
}

function initPolicyholderPage() {
  const currentUser = getCurrentUser();
  if (!currentUser) return window.location.href = 'login.html';
  buildSidebar('policyholder.html');
  const tbody = document.querySelector('#policyholder-table tbody');
  const search = document.getElementById('policy-search');
  const claimIdInput = document.getElementById('track-id');
  const resultPanel = document.querySelector('#track-result');

  function showClaims(filter = '') {
    const claims = getClaims().filter(claim => claim.policyNumber === currentUser.policyNumber && claim.claimId.toLowerCase().includes(filter.toLowerCase()));
    if (tbody) renderClaimTable(claims, tbody);
  }

  function searchClaim(event) {
    event.preventDefault();
    const claim = getClaims().find(c => c.claimId.toLowerCase() === claimIdInput.value.trim().toLowerCase() && c.policyNumber === currentUser.policyNumber);
    if (!resultPanel) return;
    if (!claim) {
      resultPanel.innerHTML = '<div class="panel"><p>No claim record found for this policy number.</p></div>';
      return;
    }
    resultPanel.innerHTML = `
      <div class="panel">
        <h3>${claim.claimId} - ${claim.approvalStatus}</h3>
        <p><strong>Patient:</strong> ${claim.patientName}</p>
        <p><strong>Status:</strong> ${claim.status}</p>
        <p><strong>Priority:</strong> ${claim.priorityLevel}</p>
        <p><strong>Fraud Score:</strong> ${claim.fraudScore}</p>
        <p><strong>Risk:</strong> <span class="status-pill ${riskClass(claim.riskLevel)}">${claim.riskLevel}</span></p>
        <p class="small-text">Submitted ${claim.submissionDate} at ${claim.hospitalName}</p>
      </div>
    `;
  }

  if (search) search.addEventListener('input', () => showClaims(search.value));
  const form = document.getElementById('track-form');
  if (form) form.addEventListener('submit', searchClaim);
  showClaims();
}

function initOfficerPage() {
  const currentUser = getCurrentUser();
  if (!currentUser) return window.location.href = 'login.html';
  buildSidebar('officer.html');
  const tbody = document.querySelector('#officer-table tbody');
  const search = document.getElementById('review-search');
  const claims = getClaims();

  function refresh(filter = '') {
    const filtered = claims.filter(claim => claim.claimId.toLowerCase().includes(filter.toLowerCase()) || claim.patientName.toLowerCase().includes(filter.toLowerCase()));
    tbody.innerHTML = filtered.map(claim => `
      <tr>
        <td>${claim.claimId}</td>
        <td>${claim.patientName}</td>
        <td>${claim.hospitalName}</td>
        <td>${formatCurrency(claim.claimAmount)}</td>
        <td>${claim.priorityLevel}</td>
        <td><span class="status-pill ${riskClass(claim.riskLevel)}">${claim.riskLevel}</span></td>
        <td>${claim.fraudScore}</td>
        <td><span class="status-pill ${statusClass(claim.approvalStatus)}">${claim.approvalStatus}</span></td>
        <td><button class="secondary" data-claim="${claim.claimId}" data-action="approve">Approve</button><button class="secondary" data-claim="${claim.claimId}" data-action="reject">Reject</button></td>
      </tr>
    `).join('');
  }

  function handleAction(event) {
    const button = event.target.closest('button[data-claim]');
    if (!button) return;
    const claimId = button.dataset.claim;
    const action = button.dataset.action;
    const claim = getClaimById(claimId);
    if (!claim) return;
    if (action === 'approve') {
      claim.approvalStatus = 'Approved';
      claim.status = 'Completed';
    } else if (action === 'reject') {
      claim.approvalStatus = 'Rejected';
      claim.status = 'Completed';
    }
    claim.priorityLevel = button.dataset.action === 'approve' ? 'High' : claim.priorityLevel;
    updateClaim(claim);
    refresh(search.value);
  }

  if (search) search.addEventListener('input', () => refresh(search.value));
  if (tbody) tbody.addEventListener('click', handleAction);
  refresh();
}

function initAdminPage() {
  const currentUser = getCurrentUser();
  if (!currentUser) return window.location.href = 'login.html';
  buildSidebar('admin.html');
  const userList = document.querySelector('#user-list');
  const claimList = document.querySelector('#admin-claims tbody');
  const users = getUsers();
  const claims = getClaims();

  if (userList) {
    userList.innerHTML = users.map(user => `
      <div class="notification">
        <h4>${user.name} (${user.role})</h4>
        <p class="small-text">Username: ${user.username}</p>
      </div>
    `).join('');
  }
  if (claimList) renderClaimTable(claims, claimList);
}

function initSubmitClaimPage() {
  buildSidebar('submit-claim.html');
  const form = document.getElementById('submit-form');
  const resultPanel = document.getElementById('submit-result');

  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const claim = {
        claimId: document.getElementById('new-claim-id').value.trim() || `CLM${Math.floor(Math.random() * 9000 + 1000)}`,
        patientName: document.getElementById('new-patient-name').value.trim(),
        policyNumber: document.getElementById('new-policy-number').value.trim(),
        hospitalName: document.getElementById('new-hospital-name').value.trim(),
        claimAmount: Number(document.getElementById('new-claim-amount').value),
        treatmentDetails: document.getElementById('new-treatment-details').value.trim(),
        submissionDate: document.getElementById('new-submission-date').value || new Date().toISOString().slice(0, 10),
        hospitalUser: 'hospital1'
      };
      addClaim(claim);
      resultPanel.innerHTML = `<div class="panel"><p>Claim <strong>${claim.claimId}</strong> submitted successfully.</p></div>`;
      form.reset();
    });
  }
}

function initTrackClaimPage() {
  buildSidebar('track-claim.html');
  const form = document.getElementById('track-form');
  const resultPanel = document.getElementById('search-result');
  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const claimId = document.getElementById('search-claim-id').value.trim();
      const claim = getClaimById(claimId);
      if (!resultPanel) return;
      if (!claim) {
        resultPanel.innerHTML = '<div class="panel"><p>No matching claim found.</p></div>';
        return;
      }
      resultPanel.innerHTML = `
        <div class="panel">
          <h3>${claim.claimId} - ${claim.approvalStatus}</h3>
          <p><strong>Policy:</strong> ${claim.policyNumber}</p>
          <p><strong>Claim Amount:</strong> ${formatCurrency(claim.claimAmount)}</p>
          <p><strong>Risk Level:</strong> <span class="status-pill ${riskClass(claim.riskLevel)}">${claim.riskLevel}</span></p>
          <p><strong>Fraud Score:</strong> ${claim.fraudScore}</p>
          <p><strong>Priority:</strong> ${claim.priorityLevel}</p>
          <p class="small-text">Submitted on ${claim.submissionDate} by ${claim.hospitalName}</p>
        </div>
      `;
    });
  }
}

export { initHospitalPage, initPolicyholderPage, initOfficerPage, initAdminPage, initSubmitClaimPage, initTrackClaimPage };
