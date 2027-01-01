type Theme = 'light' | 'dark';

const STORAGE_KEY = 'copaslah-theme';
const root = document.documentElement;
const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

function getStoredTheme(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function systemTheme(): Theme {
  return mediaQuery.matches ? 'dark' : 'light';
}

function applyTheme(theme: Theme) {
  root.dataset.theme = theme;
  const isDark = theme === 'dark';

  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((button) => {
    const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
  });

  document.querySelectorAll<HTMLPictureElement>('picture[data-theme-picture]').forEach((picture) => {
    const image = picture.querySelector('img');
    if (image) {
      const nextSrc = isDark ? image.dataset.darkSrc : image.dataset.lightSrc;
      if (nextSrc && image.getAttribute('src') !== nextSrc) {
        image.setAttribute('src', nextSrc);
      }
    }

    picture.querySelectorAll<HTMLSourceElement>('source[data-for]').forEach((source) => {
      const nextMedia = source.getAttribute('data-for') === theme ? 'all' : 'not all';
      if (source.getAttribute('media') !== nextMedia) {
        source.setAttribute('media', nextMedia);
      }
    });
  });

  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) {
    themeColor.setAttribute('content', isDark ? '#1B1B1F' : '#F4EFE6');
  }
}

function setTheme(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {}
  applyTheme(theme);
}

applyTheme(getStoredTheme() ?? systemTheme());

document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((button) => {
  button.addEventListener('click', () => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  });
});

mediaQuery.addEventListener('change', () => {
  if (!getStoredTheme()) {
    applyTheme(systemTheme());
  }
});

root.classList.add('theme-ready');
