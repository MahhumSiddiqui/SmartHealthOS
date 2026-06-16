const STORAGE_KEYS = {
  users: 'smartHealth_users',
  claims: 'smartHealth_claims',
  currentUser: 'smartHealth_currentUser',
  theme: 'smartHealth_theme'
};

const sampleUsers = [
  { id: 'hospital1', role: 'hospital', name: 'Lakeside Medical Center', username: 'hospital1', password: 'hospitalpass', policyNumber: 'HSP001' },
  { id: 'policyholder1', role: 'policyholder', name: 'Amina Johnson', username: 'policyholder1', password: 'policypass', policyNumber: 'POL100234' },
  { id: 'officer1', role: 'officer', name: 'Deepa Patel', username: 'officer1', password: 'officerpass' },
  { id: 'admin1', role: 'admin', name: 'System Administrator', username: 'admin1', password: 'adminpass' }
];

const sampleClaims = [
  { claimId: 'CLM1001', patientName: 'Amina Johnson', policyNumber: 'POL100234', hospitalName: 'Lakeside Medical Center', claimAmount: 14200, treatmentDetails: 'CT scan, consultation and medication', submissionDate: '2026-06-01', status: 'Pending', approvalStatus: 'Under Review', priorityLevel: 'Normal', fraudScore: 28, riskLevel: 'Low Risk', hospitalUser: 'hospital1' },
  { claimId: 'CLM1002', patientName: 'Rahul Sinha', policyNumber: 'POL100345', hospitalName: 'Greenfield Hospital', claimAmount: 56000, treatmentDetails: 'Emergency cardiac procedure and ICU', submissionDate: '2026-06-03', status: 'Pending', approvalStatus: 'Under Review', priorityLevel: 'High', fraudScore: 72, riskLevel: 'High Risk', hospitalUser: 'hospital1' },
  { claimId: 'CLM1003', patientName: 'Nina Mehta', policyNumber: 'POL100789', hospitalName: 'Lakeside Medical Center', claimAmount: 8200, treatmentDetails: 'Orthopedic consultation and X-ray', submissionDate: '2026-06-05', status: 'Approved', approvalStatus: 'Approved', priorityLevel: 'Normal', fraudScore: 18, riskLevel: 'Low Risk', hospitalUser: 'hospital1' }
];

function getUsers() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.users) || 'null') || sampleUsers;
}

function getClaims() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.claims) || 'null') || sampleClaims;
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
}

function saveClaims(claims) {
  localStorage.setItem(STORAGE_KEYS.claims, JSON.stringify(claims));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser) || 'null');
}

function setCurrentUser(user) {
  localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(user));
}

function clearCurrentUser() {
  localStorage.removeItem(STORAGE_KEYS.currentUser);
}

function initStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.users)) {
    saveUsers(sampleUsers);
  }
  if (!localStorage.getItem(STORAGE_KEYS.claims)) {
    saveClaims(sampleClaims);
  }
  if (!localStorage.getItem(STORAGE_KEYS.theme)) {
    localStorage.setItem(STORAGE_KEYS.theme, 'light');
  }
}

function validateLogin(username, password, role) {
  const users = getUsers();
  return users.find(user => user.username === username && user.password === password && user.role === role) || null;
}

function logout() {
  clearCurrentUser();
  window.location.href = 'login.html';
}

function updateThemeUI() {
  const theme = localStorage.getItem(STORAGE_KEYS.theme) || 'light';
  document.body.classList.toggle('dark', theme === 'dark');
  const toggle = document.querySelector('#theme-toggle');
  if (toggle) toggle.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
}

function toggleTheme() {
  const current = localStorage.getItem(STORAGE_KEYS.theme) || 'light';
  const next = current === 'light' ? 'dark' : 'light';
  localStorage.setItem(STORAGE_KEYS.theme, next);
  updateThemeUI();
}

function normalizePolicyNumber(policyNumber) {
  return String(policyNumber || '').trim().toUpperCase();
}

function detectDuplicateId(claimId, claims, currentId) {
  return claims.some(claim => claim.claimId === claimId && claim.claimId !== currentId);
}

function validatePolicyNumber(policyNumber) {
  const normalized = normalizePolicyNumber(policyNumber);
  return /^(POL\d{6}|[A-Z]{2}\d{6})$/.test(normalized);
}

function calculateFraudScore(claim, claims) {
  let score = 0;
  if (detectDuplicateId(claim.claimId, claims, claim.claimId)) {
    score += 35;
  }
  if (!validatePolicyNumber(claim.policyNumber)) {
    score += 25;
  }
  if (claim.claimAmount >= 50000) {
    score += 35;
  } else if (claim.claimAmount >= 25000) {
    score += 20;
  }
  const repeated = claims.filter(existing => existing.hospitalName === claim.hospitalName && existing.patientName === claim.patientName).length;
  if (repeated > 1) {
    score += 15;
  }
  if (claim.treatmentDetails.length < 25) {
    score += 10;
  }
  if (/emergency|urgent|immediate|critical/i.test(claim.treatmentDetails) && claim.claimAmount < 10000) {
    score += 8;
  }
  if (claim.claimAmount % 10000 === 0) {
    score += 5;
  }
  score = Math.min(100, Math.max(0, Math.round(score)));
  let riskLevel = 'Low Risk';
  if (score >= 65) riskLevel = 'High Risk';
  else if (score >= 35) riskLevel = 'Medium Risk';
  return { fraudScore: score, riskLevel };
}

function addClaim(claim) {
  const claims = getClaims();
  const evaluation = calculateFraudScore(claim, claims);
  const newClaim = {
    ...claim,
    status: 'Pending',
    approvalStatus: 'Under Review',
    priorityLevel: 'Normal',
    fraudScore: evaluation.fraudScore,
    riskLevel: evaluation.riskLevel,
    hospitalUser: claim.hospitalUser || 'hospital1'
  };
  claims.unshift(newClaim);
  saveClaims(claims);
  return newClaim;
}

function updateClaim(updated) {
  const claims = getClaims();
  const index = claims.findIndex(claim => claim.claimId === updated.claimId);
  if (index > -1) {
    const evaluation = calculateFraudScore(updated, claims);
    claims[index] = {
      ...claims[index],
      ...updated,
      fraudScore: evaluation.fraudScore,
      riskLevel: evaluation.riskLevel
    };
    saveClaims(claims);
  }
}

function deleteClaim(claimId) {
  const claims = getClaims().filter(claim => claim.claimId !== claimId);
  saveClaims(claims);
}

function getClaimById(claimId) {
  return getClaims().find(claim => claim.claimId === claimId);
}

function getAnalytics() {
  const claims = getClaims();
  const total = claims.length;
  const approved = claims.filter(c => c.approvalStatus === 'Approved').length;
  const rejected = claims.filter(c => c.approvalStatus === 'Rejected').length;
  const pending = claims.filter(c => c.approvalStatus === 'Under Review').length;
  const highRisk = claims.filter(c => c.riskLevel === 'High Risk').length;
  return { total, approved, rejected, pending, highRisk, claims };
}

export {
  initStorage,
  validateLogin,
  setCurrentUser,
  getCurrentUser,
  logout,
  updateThemeUI,
  toggleTheme,
  getClaims,
  saveClaims,
  getClaimById,
  addClaim,
  updateClaim,
  deleteClaim,
  calculateFraudScore,
  getAnalytics,
  STORAGE_KEYS,
  getUsers,
  saveUsers,
  sampleUsers,
  sampleClaims,
  normalizePolicyNumber,
  validatePolicyNumber as detectPolicyNumber
};