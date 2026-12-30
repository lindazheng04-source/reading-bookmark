// Main Application Controller: Modals, Inline Editing, Language Switch, Backup, & Service Worker
import { CATEGORIES, ICONS, UNITS } from './constants.js';
import {
  getCategoryLabel,
  getLanguage,
  getUnitLabel,
  setLanguage,
  subscribeLanguage,
  t
} from './i18n.js';
import { normalizeHex, parseAndValidateBackup } from './storage.js';
import {
  addBookmark,
  addQueueItem,
  archiveBookmark,
  deleteBookmark,
  deleteFinished,
  exportBackupJson,
  getState,
  importBackupData,
  loadSampleDataset,
  removeQueueItem,
  restoreFinished,
  startQueueItem,
  stepBookmarkProgress,
  subscribe,
  updateBookmark
} from './store.js';
import { escapeHtml, renderFooterBackup, renderMainContent } from './render.js';

const ui = {
  categoryFilter: 'all',
  editingInlineId: null,
  archiveOpen: false
};

let escHandler = null;

function showToast(message, durationMs = 2600) {
  const region = document.getElementById('toast-region');
  if (!region) return;
  region.innerHTML = '';
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  region.appendChild(el);
  window.clearTimeout(region._timer);
  region._timer = window.setTimeout(() => el.remove(), durationMs);
}

function closeModal() {
  const backdrop = document.getElementById('modal-backdrop');
  const sheet = document.getElementById('modal-sheet');
  if (!backdrop || !sheet) return;
  backdrop.hidden = true;
  sheet.innerHTML = '';
  document.body.style.overflow = '';
  if (escHandler) {
    document.removeEventListener('keydown', escHandler);
    escHandler = null;
  }
}

function openModalShell(html) {
  const backdrop = document.getElementById('modal-backdrop');
  const sheet = document.getElementById('modal-sheet');
  if (!backdrop || !sheet) return;

  sheet.innerHTML = html;
  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';

  backdrop.onclick = (e) => {
    if (e.target === backdrop) closeModal();
  };
  if (escHandler) document.removeEventListener('keydown', escHandler);
  escHandler = (e) => {
    if (e.key === 'Escape') closeModal();
  };
  document.addEventListener('keydown', escHandler);

  sheet.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeModal);
  });
}

function openBookmarkModal(existing = null) {
  const isEdit = Boolean(existing);
  const initial = existing || {
    title: '',
    category: 'jp-reading',
    sourceUrl: '',
    unit: 'page',
    current: 0,
    total: '',
    breakpoint: '',
    tools: { pen: '', inkName: '', inkHex: '', paper: '' }
  };

  const swatchColor = normalizeHex(initial.tools?.inkHex) || 'var(--bg-subtle)';

  openModalShell(`
    <div class="modal-header">
      <h2 class="modal-title" id="modal-title">${escapeHtml(isEdit ? t('modal.editTitle') : t('modal.addTitle'))}</h2>
      <button type="button" class="btn btn-ghost btn-xs" data-close-modal aria-label="${escapeHtml(t('modal.close'))}">${ICONS.close}</button>
    </div>

    <form id="bm-form" class="modal-body">
      <div class="form-field">
        <label class="form-label" for="bm-title">${escapeHtml(t('modal.titleLabel'))}</label>
        <input type="text" id="bm-title" class="input-field" required maxlength="180" placeholder="${escapeHtml(t('modal.titlePh'))}" value="${escapeHtml(initial.title)}">
      </div>

      <div class="form-row-2">
        <div class="form-field">
          <label class="form-label" for="bm-cat">${escapeHtml(t('modal.catLabel'))}</label>
          <select id="bm-cat" class="input-field">
            ${CATEGORIES.map(
              (c) => `<option value="${c}" ${c === initial.category ? 'selected' : ''}>${escapeHtml(getCategoryLabel(c))}</option>`
            ).join('')}
          </select>
        </div>

        <div class="form-field">
          <label class="form-label" for="bm-url">${escapeHtml(t('modal.urlLabel'))}</label>
          <input type="url" id="bm-url" class="input-field" maxlength="500" placeholder="${escapeHtml(t('modal.urlPh'))}" value="${escapeHtml(initial.sourceUrl || '')}">
        </div>
      </div>

      <div class="form-row-3">
        <div class="form-field">
          <label class="form-label" for="bm-unit">${escapeHtml(t('modal.unitLabel'))}</label>
          <select id="bm-unit" class="input-field">
            ${UNITS.map(
              (u) => `<option value="${u}" ${u === initial.unit ? 'selected' : ''}>${escapeHtml(getUnitLabel(u))}</option>`
            ).join('')}
          </select>
        </div>

        <div class="form-field">
          <label class="form-label" for="bm-current">${escapeHtml(t('modal.currentLabel'))}</label>
          <input type="number" id="bm-current" class="input-field" min="0" max="999999" step="1" required value="${initial.current}">
        </div>

        <div class="form-field">
          <label class="form-label" for="bm-total">${escapeHtml(t('modal.totalLabel'))}</label>
          <input type="number" id="bm-total" class="input-field" min="1" max="999999" step="1" placeholder="${escapeHtml(t('modal.totalPh'))}" value="${initial.total ?? ''}">
        </div>
      </div>

      <div class="form-field">
        <label class="form-label" for="bm-bp">${escapeHtml(t('modal.bpLabel'))}</label>
        <input type="text" id="bm-bp" class="input-field" maxlength="260" placeholder="${escapeHtml(t('modal.bpPh'))}" value="${escapeHtml(initial.breakpoint || '')}">
      </div>

      <div class="tools-fieldset">
        <p class="tools-fieldset-title">${escapeHtml(t('modal.toolsTitle'))}</p>
        <div class="form-row-2">
          <div class="form-field">
            <label class="form-label" for="bm-pen">${escapeHtml(t('modal.penLabel'))}</label>
            <input type="text" id="bm-pen" class="input-field" maxlength="80" placeholder="${escapeHtml(t('modal.penPh'))}" value="${escapeHtml(initial.tools?.pen || '')}">
          </div>
          <div class="form-field">
            <label class="form-label" for="bm-paper">${escapeHtml(t('modal.paperLabel'))}</label>
            <input type="text" id="bm-paper" class="input-field" maxlength="80" placeholder="${escapeHtml(t('modal.paperPh'))}" value="${escapeHtml(initial.tools?.paper || '')}">
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label class="form-label" for="bm-ink-name">${escapeHtml(t('modal.inkNameLabel'))}</label>
            <input type="text" id="bm-ink-name" class="input-field" maxlength="80" placeholder="${escapeHtml(t('modal.inkNamePh'))}" value="${escapeHtml(initial.tools?.inkName || '')}">
          </div>
          <div class="form-field">
            <label class="form-label" for="bm-ink-hex">${escapeHtml(t('modal.inkHexLabel'))}</label>
            <div class="hex-row">
              <span class="hex-swatch-preview" id="bm-hex-preview" style="background-color:${escapeHtml(swatchColor)};"></span>
              <input type="text" id="bm-ink-hex" class="input-field" maxlength="7" placeholder="${escapeHtml(t('modal.inkHexPh'))}" value="${escapeHtml(initial.tools?.inkHex || '')}">
            </div>
          </div>
        </div>
      </div>
    </form>

    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" data-close-modal>${escapeHtml(t('modal.cancel'))}</button>
      <button type="submit" form="bm-form" class="btn btn-primary">${escapeHtml(isEdit ? t('modal.saveEdit') : t('modal.saveAdd'))}</button>
    </div>
  `);

  const sheet = document.getElementById('modal-sheet');
  const hexInput = sheet.querySelector('#bm-ink-hex');
  const hexPreview = sheet.querySelector('#bm-hex-preview');

  hexInput.addEventListener('input', () => {
    const norm = normalizeHex(hexInput.value);
    hexPreview.style.backgroundColor = norm || 'var(--bg-subtle)';
  });

  sheet.querySelector('#bm-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = sheet.querySelector('#bm-title').value.trim();
    if (!title) {
      showToast(t('err.needTitle'));
      return;
    }

    const payload = {
      title,
      category: sheet.querySelector('#bm-cat').value,
      sourceUrl: sheet.querySelector('#bm-url').value,
      unit: sheet.querySelector('#bm-unit').value,
      current: Number(sheet.querySelector('#bm-current').value) || 0,
      total: sheet.querySelector('#bm-total').value,
      breakpoint: sheet.querySelector('#bm-bp').value,
      tools: {
        pen: sheet.querySelector('#bm-pen').value,
        inkName: sheet.querySelector('#bm-ink-name').value,
        inkHex: sheet.querySelector('#bm-ink-hex').value,
        paper: sheet.querySelector('#bm-paper').value
      }
    };

    if (isEdit) {
      updateBookmark(existing.id, payload);
      showToast(t('toast.updated', { title }));
    } else {
      addBookmark(payload);
      showToast(t('toast.added', { title }));
    }
    closeModal();
  });
}

function openConfirmModal({ title, message, confirmLabel, danger = false, onConfirm }) {
  openModalShell(`
    <div class="modal-header">
      <h2 class="modal-title" id="modal-title">${escapeHtml(title)}</h2>
      <button type="button" class="btn btn-ghost btn-xs" data-close-modal aria-label="${escapeHtml(t('modal.close'))}">${ICONS.close}</button>
    </div>
    <div class="modal-body">
      <p style="margin:0;font-size:0.88rem;color:var(--ink-primary);">${escapeHtml(message)}</p>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" data-close-modal>${escapeHtml(t('modal.cancel'))}</button>
      <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="confirm-ok-btn">${escapeHtml(confirmLabel)}</button>
    </div>
  `);

  document.getElementById('confirm-ok-btn').addEventListener('click', () => {
    closeModal();
    if (onConfirm) onConfirm();
  });
}

function openImportModal(fileName, parsedResult) {
  openModalShell(`
    <div class="modal-header">
      <h2 class="modal-title" id="modal-title">${escapeHtml(t('import.title'))}</h2>
      <button type="button" class="btn btn-ghost btn-xs" data-close-modal aria-label="${escapeHtml(t('modal.close'))}">${ICONS.close}</button>
    </div>
    <div class="modal-body">
      <p style="margin:0;font-size:0.88rem;color:var(--ink-primary);">
        ${escapeHtml(t('import.summary', { file: fileName, active: parsedResult.summary.activeCount, queue: parsedResult.summary.queueCount || 0, finished: parsedResult.summary.finishedCount }))}
      </p>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" data-close-modal>${escapeHtml(t('modal.cancel'))}</button>
      <button type="button" class="btn btn-danger" id="import-replace-btn">${escapeHtml(t('import.replace'))}</button>
      <button type="button" class="btn btn-primary" id="import-merge-btn">${escapeHtml(t('import.merge'))}</button>
    </div>
  `);

  document.getElementById('import-merge-btn').addEventListener('click', () => {
    importBackupData(parsedResult.data, 'merge');
    closeModal();
    showToast(t('toast.merged'));
  });

  document.getElementById('import-replace-btn').addEventListener('click', () => {
    importBackupData(parsedResult.data, 'replace');
    closeModal();
    showToast(t('toast.replaced'));
  });
}

const THEME_KEY = 'bujo_theme_mode';
const THEME_MODES = ['auto', 'dark', 'light'];
const THEME_ICONS = {
  auto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="7.5"/><path d="M12 4.5a7.5 7.5 0 0 1 0 15v-15z" fill="currentColor" stroke="none"/></svg>',
  light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></svg>',
  dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M19 14.5A7.2 7.2 0 0 1 9.5 5a7.2 7.2 0 1 0 9.5 9.5z"/></svg>'
};
const themeMq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

function getThemeMode() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return THEME_MODES.includes(saved) ? saved : 'auto';
  } catch {
    return 'auto';
  }
}

function applyTheme(mode) {
  const isDark = mode === 'dark' || (mode === 'auto' && Boolean(themeMq?.matches));
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', isDark ? '#1E1D1B' : '#F7F4EF');

  const btn = document.getElementById('theme-toggle-btn');
  const iconEl = document.getElementById('theme-btn-icon');
  const labelEl = document.getElementById('theme-btn-label');
  const modeLabel = t(`theme.${mode}`);
  if (iconEl) iconEl.innerHTML = THEME_ICONS[mode] || THEME_ICONS.auto;
  if (labelEl) labelEl.textContent = modeLabel;
  if (btn) {
    btn.setAttribute('data-theme-mode', mode);
    btn.setAttribute('title', t('theme.toast', { mode: modeLabel }));
  }
}

function updateChromeLanguage() {
  const lang = getLanguage();
  document.documentElement.lang = lang;
  document.title = t('app.pageTitle');

  const titleEl = document.getElementById('brand-title');
  const subEl = document.getElementById('brand-subtitle');
  const addLabelEl = document.getElementById('header-add-label');
  if (titleEl) titleEl.textContent = t('app.title');
  if (subEl) subEl.textContent = t('app.subtitle');
  if (addLabelEl) addLabelEl.textContent = t('header.add');

  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.lang === lang);
  });

  applyTheme(getThemeMode());
}

function render() {
  const container = document.getElementById('app-content');
  if (!container) return;
  renderMainContent(container, getState(), ui);

  const archiveEl = container.querySelector('#finished-archive-details');
  if (archiveEl) {
    archiveEl.addEventListener('toggle', () => {
      ui.archiveOpen = archiveEl.open;
    });
  }
}

function initEvents() {
  document.getElementById('header-add-btn').addEventListener('click', () => openBookmarkModal(null));

  const themeBtn = document.getElementById('theme-toggle-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const cur = getThemeMode();
      const next = THEME_MODES[(THEME_MODES.indexOf(cur) + 1) % THEME_MODES.length];
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // ignore storage errors
      }
      applyTheme(next);
      showToast(t('theme.toast', { mode: t(`theme.${next}`) }), 1600);
    });
  }

  if (themeMq && themeMq.addEventListener) {
    themeMq.addEventListener('change', () => {
      if (getThemeMode() === 'auto') applyTheme('auto');
    });
  }

  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
  });

  // Footer JSON Export / Import
  document.getElementById('export-json-btn').addEventListener('click', () => {
    const jsonText = exportBackupJson();
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const filename = `reading-bookmark-backup-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;

    const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    showToast(t('toast.exported', { filename }));
  });

  const importInput = document.getElementById('import-json-input');
  document.getElementById('import-json-btn').addEventListener('click', () => {
    importInput.value = '';
    importInput.click();
  });

  importInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = parseAndValidateBackup(text);
      if (!res.ok) {
        showToast(res.error);
      } else {
        openImportModal(file.name, res);
      }
    } catch {
      showToast(t('err.readFailed'));
    }
    importInput.value = '';
  });

  // Delegated content events
  const content = document.getElementById('app-content');
  content.addEventListener('click', (e) => {
    const filterBtn = e.target.closest('[data-cat-filter]');
    if (filterBtn) {
      ui.categoryFilter = filterBtn.dataset.catFilter;
      render();
      return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.dataset.action;
    const id = actionEl.dataset.id;

    if (action === 'add-first') {
      openBookmarkModal(null);
    } else if (action === 'load-sample') {
      loadSampleDataset();
      showToast(t('toast.sampleLoaded'));
    } else if (action === 'step-plus') {
      const res = stepBookmarkProgress(id, 1);
      if (res?.item) {
        if (res.reached100) {
          showToast(t('toast.reached100', { title: res.item.title }));
        } else {
          showToast(t('toast.stepped', { current: res.item.current, unit: getUnitLabel(res.item.unit) }));
        }
      }
    } else if (action === 'toggle-inline') {
      ui.editingInlineId = ui.editingInlineId === id ? null : id;
      render();
    } else if (action === 'cancel-inline') {
      ui.editingInlineId = null;
      render();
    } else if (action === 'archive-item') {
      const item = (getState().items || []).find((i) => i.id === id);
      if (!item) return;
      openConfirmModal({
        title: t('confirm.finishTitle'),
        message: t('confirm.finishMsg', { title: item.title }),
        confirmLabel: t('confirm.finishBtn'),
        danger: false,
        onConfirm: () => {
          ui.editingInlineId = null;
          ui.archiveOpen = true;
          archiveBookmark(item.id);
          showToast(t('toast.archived', { title: item.title }));
        }
      });
    } else if (action === 'edit-item') {
      const item = (getState().items || []).find((i) => i.id === id);
      if (item) openBookmarkModal(item);
    } else if (action === 'delete-item') {
      const item = (getState().items || []).find((i) => i.id === id);
      if (!item) return;
      openConfirmModal({
        title: t('confirm.deleteTitle'),
        message: t('confirm.deleteMsg', { title: item.title }),
        confirmLabel: t('confirm.deleteBtn'),
        danger: true,
        onConfirm: () => {
          deleteBookmark(item.id);
          showToast(t('toast.deleted', { title: item.title }));
        }
      });
    } else if (action === 'start-queue') {
      const started = startQueueItem(id);
      if (started) showToast(t('queue.toastStarted', { title: started.title }));
    } else if (action === 'remove-queue') {
      const target = (getState().queue || []).find((q) => q.id === id);
      if (target) {
        removeQueueItem(id);
        showToast(t('queue.toastRemoved', { title: target.title }));
      }
    } else if (action === 'restore-finished') {
      const restored = restoreFinished(id);
      if (restored) showToast(t('toast.restored', { title: restored.title }));
    } else if (action === 'delete-finished') {
      const item = (getState().finished || []).find((f) => f.id === id);
      if (!item) return;
      openConfirmModal({
        title: t('confirm.deleteTitle'),
        message: t('confirm.deleteMsg', { title: item.title }),
        confirmLabel: t('confirm.deleteBtn'),
        danger: true,
        onConfirm: () => {
          deleteFinished(item.id);
          showToast(t('toast.deleted', { title: item.title }));
        }
      });
    }
  });

  content.addEventListener('submit', (e) => {
    const queueForm = e.target.closest('#queue-add-form');
    if (queueForm) {
      e.preventDefault();
      const title = queueForm.elements.title?.value || '';
      const category = queueForm.elements.category?.value || 'copybook';
      const note = queueForm.elements.note?.value || '';
      const res = addQueueItem({ title, category, note });
      if (!res.ok) {
        showToast(res.error);
      } else {
        showToast(t('queue.toastAdded', { title: res.item.title }));
      }
      return;
    }

    const inlineForm = e.target.closest('form[data-action="save-inline"]');
    if (!inlineForm) return;
    e.preventDefault();
    const id = inlineForm.dataset.id;
    const current = Number(inlineForm.elements.current?.value);
    const breakpoint = inlineForm.elements.breakpoint?.value ?? '';
    ui.editingInlineId = null;
    updateBookmark(id, { current, breakpoint });
    showToast(t('toast.bpSaved'));
  });
}

function init() {
  document.getElementById('brand-icon').innerHTML = ICONS.bookmark;
  document.getElementById('header-add-icon').innerHTML = ICONS.plus;
  updateChromeLanguage();
  initEvents();

  subscribe(render);
  subscribeLanguage(() => {
    updateChromeLanguage();
    render();
    renderFooterBackup();
  });

  render();

  if (
    'serviceWorker' in navigator &&
    (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')
  ) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

init();
