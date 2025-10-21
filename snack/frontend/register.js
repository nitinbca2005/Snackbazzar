// Minimal client-side handling: validate, save to localStorage (simulate backend), show message.
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('registerForm');
  const msg = document.getElementById('formMessage');

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    msg.textContent = '';
    const fd = new FormData(form);
    const data = {
      name: (fd.get('name') || '').trim(),
      username: (fd.get('username') || '').trim(),
      email: (fd.get('email') || '').trim(),
      password: (fd.get('password') || '')
    };

    if (!data.name || !data.username || !data.email || data.password.length < 6) {
      msg.style.color = '#c0392b';
      msg.textContent = 'Please fill all fields. Password must be at least 6 characters.';
      return;
    }

    // simulate save: store users in localStorage (replace with real backend POST)
    const usersKey = 'snack_users_v1';
    const list = JSON.parse(localStorage.getItem(usersKey) || '[]');

    if (list.find(u => u.username === data.username || u.email === data.email)) {
      msg.style.color = '#c0392b';
      msg.textContent = 'Username or email already exists.';
      return;
    }

    // don't store raw password in production — this is only demo code
    list.push({ name: data.name, username: data.username, email: data.email, password: data.password, created: Date.now() });
    localStorage.setItem(usersKey, JSON.stringify(list));

    msg.style.color = '#1e7a1e';
    msg.textContent = 'Registration successful. Redirecting...';
    setTimeout(() => { window.location.href = 'index.html'; }, 900);
  });
});