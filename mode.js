// mode.js - Global Theme & Top Mega Menu Manager for Avento

document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeToggleOption = document.getElementById('themeToggleOption');
  const themeIcon = document.getElementById('themeIcon');
  const themeText = document.getElementById('themeText');

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    body.classList.toggle('dark-theme', isDark);
    body.classList.toggle('light-theme', !isDark);

    if (themeIcon) themeIcon.textContent = isDark ? '🌙' : '☀️';
    if (themeText) themeText.textContent = isDark ? 'Dark Mode' : 'Light Mode';
    if (themeToggleBtn) themeToggleBtn.textContent = isDark ? '🌙' : '☀️';
  }

  const savedTheme = localStorage.getItem('avenoTheme') || localStorage.getItem('theme') || 'dark';
  applyTheme(savedTheme);

  function toggleTheme() {
    const currentlyDark = body.classList.contains('dark-theme');
    const nextTheme = currentlyDark ? 'light' : 'dark';
    localStorage.setItem('avenoTheme', nextTheme);
    localStorage.setItem('theme', nextTheme);
    applyTheme(nextTheme);
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', toggleTheme);
  }

  if (themeToggleOption) {
    themeToggleOption.addEventListener('click', toggleTheme);
  }

  // More Languages Mega Menu toggle (works on click for touch/keyboard and hover on desktop)
  document.querySelectorAll('.mega-dropdown').forEach((dropdown) => {
    const btn = dropdown.querySelector('.mega-dropbtn');
    if (!btn) return;

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const willOpen = !dropdown.classList.contains('open');
      document.querySelectorAll('.mega-dropdown.open').forEach((other) => {
        other.classList.remove('open');
      });
      if (willOpen) {
        dropdown.classList.add('open');
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.mega-dropdown')) {
      document.querySelectorAll('.mega-dropdown.open').forEach((dropdown) => {
        dropdown.classList.remove('open');
      });
    }
  });
});