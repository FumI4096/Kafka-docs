import './style.css';
import {
  STATIC_SNIPPETS,
  buildDynamicSnippets,
  normalizeAppCode,
} from './snippets.js';
import { CONFIG_REFERENCE } from './config-docs.js';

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

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function initConfigReference() {
  const container = document.getElementById('config-reference-body');
  const publishCodeEl = document.getElementById('config-publish-cmd');
  const publishPathEl = document.getElementById('config-publish-path');
  const searchInput = document.getElementById('config-search');
  const tabButtons = Array.from(document.querySelectorAll('[data-config-tab]'));

  if (!container || !tabButtons.length) return;

  let activeTab = 'logger';

  function render() {
    const pkg = CONFIG_REFERENCE[activeTab];
    const query = (searchInput?.value || '').trim().toLowerCase();

    if (publishCodeEl) publishCodeEl.textContent = pkg.publishCmd;
    if (publishPathEl) publishPathEl.textContent = pkg.publishPath;

    tabButtons.forEach((btn) => {
      const isSelected = btn.getAttribute('data-config-tab') === activeTab;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    });

    const groupHtml = pkg.groups
      .map((group) => {
        const filteredRows = group.rows.filter(([envKey, configKey, defVal, desc]) => {
          if (!query) return true;
          return `${envKey} ${configKey} ${defVal} ${desc}`.toLowerCase().includes(query);
        });

        if (!filteredRows.length) return '';

        const rowsHtml = filteredRows
          .map(
            ([envKey, configKey, defVal, desc]) => `
              <tr class="border-t border-slate-200/70 dark:border-slate-800/80">
                <td class="px-4 py-3 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 whitespace-nowrap">${escapeHtml(envKey)}</td>
                <td class="px-4 py-3 font-mono text-[11px] text-slate-700 dark:text-slate-300 whitespace-nowrap">${escapeHtml(configKey)}</td>
                <td class="px-4 py-3 font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">${escapeHtml(defVal)}</td>
                <td class="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">${escapeHtml(desc)}</td>
              </tr>`
          )
          .join('');

        return `
          <div class="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
            <div class="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-emerald-400">
              ${escapeHtml(group.title)}
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-slate-50/50 dark:bg-slate-950/40 text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th class="px-4 py-2">Env Variable</th>
                    <th class="px-4 py-2">Config Key</th>
                    <th class="px-4 py-2">Default</th>
                    <th class="px-4 py-2">Description</th>
                  </tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
              </table>
            </div>
          </div>`;
      })
      .filter(Boolean)
      .join('');

    container.innerHTML =
      groupHtml ||
      '<div class="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-500 dark:text-slate-400">No configuration keys match your search.</div>';
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.getAttribute('data-config-tab') || 'logger';
      render();
    });
  });

  searchInput?.addEventListener('input', render);
  render();
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initCopyButtons();
  initScrollSpy();
  initMobileMenu();
  initConfigReference();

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
