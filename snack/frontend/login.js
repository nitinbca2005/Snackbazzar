document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  const msg = document.getElementById('loginMessage');

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    msg.textContent = '';
    const fd = new FormData(form);
    const login = (fd.get('login') || '').trim();
    const password = fd.get('password') || '';

    if (!login || password.length < 6) {
      msg.style.color = '#c0392b'; msg.textContent = 'Please enter login and password (min 6 chars).'; return;
    }

    const usersKey = 'snack_users_v1';
    const users = JSON.parse(localStorage.getItem(usersKey) || '[]');
    const user = users.find(u => (u.username === login || u.email === login) && u.password === password);

    if (!user) {
      msg.style.color = '#c0392b'; msg.textContent = 'Invalid credentials.';
      return;
    }

    // set logged-in user (used by index scripts)
    localStorage.setItem('snack_user', user.email || user.username);
    msg.style.color = '#1e7a1e'; msg.textContent = 'Login successful. Redirecting...';
    setTimeout(() => { window.location.href = 'index.html'; }, 700);
  });
});