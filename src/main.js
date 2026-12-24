import './style.css';
import {
  STATIC_SNIPPETS,
  buildDynamicSnippets,
  normalizeAppCode,
} from './snippets.js';

const THEME_KEY = 'mimon-kafka-docs:theme';
const GENERATOR_INPUT_IDS = [
  'gen-app-code',
  'gen-app-env',
  'gen-brokers',
  'gen-filter-mode',
  'gen-security',
];

function applySnippetMap(snippetMap) {
  Object.entries(snippetMap).forEach(([key, content]) => {
    document.querySelectorAll(`[data-snippet="${key}"]`).forEach((el) => {
      el.textContent = content;
    });
  });
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const isDark = saved ? saved === 'dark' : true;
  document.documentElement.classList.toggle('dark', isDark);
  syncThemeButton(isDark);
}

function syncThemeButton(isDark) {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;

  btn.querySelector('[data-icon-sun]')?.classList.toggle('hidden', !isDark);
  btn.querySelector('[data-icon-moon]')?.classList.toggle('hidden', isDark);
  btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
}

function updateGeneratedSnippets() {
  const values = {
    appCode: normalizeAppCode(document.getElementById('gen-app-code')?.value),
    envVal: (document.getElementById('gen-app-env')?.value || 'AUTO').trim().toUpperCase(),
    brokers:
      (document.getElementById('gen-brokers')?.value || 'your-kafka-broker:9092').trim() ||
      'your-kafka-broker:9092',
    filterMode: (document.getElementById('gen-filter-mode')?.value || 'standalone')
      .trim()
      .toLowerCase(),
    security: (document.getElementById('gen-security')?.value || 'PLAINTEXT')
      .trim()
      .toUpperCase(),
  };

  applySnippetMap(buildDynamicSnippets(values));
}

function initCopyButtons() {
  document.addEventListener('click', async (event) => {
    const btn = event.target.closest('[data-copy-target]');
    if (!btn) return;

    const source = document.getElementById(btn.getAttribute('data-copy-target'));
    if (!source) return;

    try {
      await navigator.clipboard.writeText(source.textContent || '');
      const original = btn.textContent;
      btn.textContent = 'Copied!';
      btn.classList.add('is-copied');

      setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove('is-copied');
      }, 1500);
    } catch {
      // Ignore clipboard permission errors in restricted contexts
    }
  });
}

function initScrollSpy() {
  const links = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (!sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const activeHref = `#${entry.target.id}`;
        links.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === activeHref);
        });
      });
    },
    { rootMargin: '-20% 0px -65% 0px', threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

function initMobileMenu() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  if (!toggleBtn || !drawer) return;

  toggleBtn.addEventListener('click', () => drawer.classList.toggle('hidden'));
  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => drawer.classList.add('hidden'));
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initCopyButtons();
  initScrollSpy();
  initMobileMenu();

  applySnippetMap(STATIC_SNIPPETS);
  updateGeneratedSnippets();

  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const isDark = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    syncThemeButton(isDark);
  });

  GENERATOR_INPUT_IDS.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', updateGeneratedSnippets);
    el.addEventListener('change', updateGeneratedSnippets);
  });
});
