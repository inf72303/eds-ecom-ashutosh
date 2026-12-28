const STORAGE_KEY = 'theme';

function preferredTheme() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme, button) {
  document.documentElement.dataset.theme = theme;
  if (button) {
    const isDark = theme === 'dark';
    button.setAttribute('aria-pressed', String(isDark));
    button.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    button.textContent = isDark ? '☀️' : '🌙';
  }
}

/** Sets the theme as early as possible to avoid a flash of the wrong colors. */
export function initTheme() {
  applyTheme(preferredTheme());
}

/** Adds a floating light/dark toggle to the page. */
export function addThemeToggle() {
  if (document.querySelector('.theme-toggle')) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'theme-toggle';
  applyTheme(preferredTheme(), button);
  button.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next, button);
  });
  document.body.append(button);
}
