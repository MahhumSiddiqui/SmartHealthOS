import { initStorage, validateLogin, setCurrentUser, updateThemeUI } from './app.js';

initStorage();
updateThemeUI();

const form = document.getElementById('login-form');
const feedback = document.getElementById('login-feedback');

if (form) {
  form.addEventListener('submit', event => {
    event.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const role = document.getElementById('role').value;
    const user = validateLogin(username, password, role);
    if (!user) {
      if (feedback) feedback.textContent = 'Invalid credentials or role. Please try again.';
      return;
    }
    setCurrentUser(user);
    const target = role === 'hospital' ? 'hospital.html' : role === 'policyholder' ? 'policyholder.html' : role === 'officer' ? 'officer.html' : 'admin.html';
    window.location.href = target;
  });
}
