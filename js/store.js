// Pure Application State Store & Domain Logic (Separated from UI)
import { CATEGORIES, MAX_QUEUE, UNITS, createSampleData } from './constants.js';
import { t } from './i18n.js';
import {
  createEmptyState,
  generateId,
  loadState,
  mergeState,
  normalizeHex,
  sanitizeUrl,
  saveState,
  serializeBackup
} from './storage.js';

let state = loadState();
const listeners = new Set();

function notify() {
  for (const fn of listeners) fn(state);
}

function persistAndNotify() {
  state.updatedAt = saveState(state);
  notify();
}

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function calcProgressPercent(item) {
  if (!item || !item.total || item.total <= 0) return null;
  return Math.max(0, Math.min(100, Math.round((item.current / item.total) * 100)));
}

/* ---------- Bookmarks CRUD & Quick Stepping ---------- */

export function addBookmark(input) {
  const title = String(input.title || '').trim();
  if (!title) return null;

  const now = Date.now();
  const curNum = Math.round(Number(input.current));
  const current = Number.isFinite(curNum) && curNum >= 0 ? Math.min(999999, curNum) : 0;

  let total = null;
  if (input.total !== null && input.total !== undefined && String(input.total).trim() !== '') {
    const totNum = Math.round(Number(input.total));
    if (Number.isFinite(totNum) && totNum > 0) total = Math.min(999999, totNum);
  }

  const entry = {
    id: generateId('bm'),
    title: title.slice(0, 180),
    category: CATEGORIES.includes(input.category) ? input.category : 'other',
    sourceUrl: sanitizeUrl(input.sourceUrl),
    unit: UNITS.includes(input.unit) ? input.unit : 'page',
    current,
    total,
    breakpoint: String(input.breakpoint || '').trim().slice(0, 260),
    tools: {
      pen: String(input.tools?.pen || '').trim().slice(0, 80),
      inkName: String(input.tools?.inkName || '').trim().slice(0, 80),
      inkHex: normalizeHex(input.tools?.inkHex || ''),
      paper: String(input.tools?.paper || '').trim().slice(0, 80)
    },
    createdAt: now,
    updatedAt: now
  };

  state = {
    ...state,
    items: [entry, ...(state.items || [])]
  };
  persistAndNotify();
  return entry;
}

export function updateBookmark(id, patch) {
  const now = Date.now();
  let updated = null;
  const nextItems = (state.items || []).map((item) => {
    if (item.id !== id) return item;

    const curNum = patch.current !== undefined ? Math.round(Number(patch.current)) : item.current;
    const current = Number.isFinite(curNum) && curNum >= 0 ? Math.min(999999, curNum) : item.current;

    let total = item.total;
    if (patch.total !== undefined) {
      if (patch.total === null || String(patch.total).trim() === '') {
        total = null;
      } else {
        const totNum = Math.round(Number(patch.total));
        total = Number.isFinite(totNum) && totNum > 0 ? Math.min(999999, totNum) : null;
      }
    }

    const nextTools = patch.tools
      ? {
          pen: String(patch.tools.pen ?? item.tools.pen).trim().slice(0, 80),
          inkName: String(patch.tools.inkName ?? item.tools.inkName).trim().slice(0, 80),
          inkHex: normalizeHex(patch.tools.inkHex ?? item.tools.inkHex),
          paper: String(patch.tools.paper ?? item.tools.paper).trim().slice(0, 80)
        }
      : item.tools;

    updated = {
      ...item,
      title: patch.title !== undefined ? (String(patch.title).trim().slice(0, 180) || item.title) : item.title,
      category: patch.category !== undefined && CATEGORIES.includes(patch.category) ? patch.category : item.category,
      sourceUrl: patch.sourceUrl !== undefined ? sanitizeUrl(patch.sourceUrl) : item.sourceUrl,
      unit: patch.unit !== undefined && UNITS.includes(patch.unit) ? patch.unit : item.unit,
      current,
      total,
      breakpoint: patch.breakpoint !== undefined ? String(patch.breakpoint).trim().slice(0, 260) : item.breakpoint,
      tools: nextTools,
      updatedAt: now
    };
    return updated;
  });

  if (!updated) return null;
  state = { ...state, items: nextItems };
  persistAndNotify();
  return updated;
}

export function stepBookmarkProgress(id, delta = 1) {
  const item = (state.items || []).find((i) => i.id === id);
  if (!item) return null;

  let nextVal = Math.max(0, item.current + delta);
  if (item.total && delta > 0 && item.current < item.total) {
    nextVal = Math.min(item.total, nextVal);
  }
  const updated = updateBookmark(id, { current: nextVal });
  const reached100 = Boolean(updated && updated.total && updated.current >= updated.total);
  return { item: updated, reached100 };
}

export function archiveBookmark(id) {
  const target = (state.items || []).find((i) => i.id === id);
  if (!target) return null;

  const archived = {
    ...target,
    current: target.total && target.current < target.total ? target.current : target.current,
    finishedAt: new Date().toISOString()
  };

  state = {
    ...state,
    items: (state.items || []).filter((i) => i.id !== id),
    finished: [archived, ...(state.finished || []).filter((f) => f.id !== id)]
  };
  persistAndNotify();
  return archived;
}

export function restoreFinished(id) {
  const target = (state.finished || []).find((f) => f.id === id);
  if (!target) return null;

  const restored = { ...target, updatedAt: Date.now() };
  delete restored.finishedAt;

  state = {
    ...state,
    finished: (state.finished || []).filter((f) => f.id !== id),
    items: [restored, ...(state.items || [])]
  };
  persistAndNotify();
  return restored;
}

export function deleteBookmark(id) {
  state = {
    ...state,
    items: (state.items || []).filter((i) => i.id !== id)
  };
  persistAndNotify();
}

export function deleteFinished(id) {
  state = {
    ...state,
    finished: (state.finished || []).filter((f) => f.id !== id)
  };
  persistAndNotify();
}

/* ---------- Up-Next Copy Queue (Max 3 Books) ---------- */

export function addQueueItem({ title, category = 'copybook', note = '' }) {
  const cleanTitle = String(title || '').trim();
  if (!cleanTitle) return { ok: false, error: t('err.needTitle') };
  const currentQueue = state.queue || [];
  if (currentQueue.length >= MAX_QUEUE) {
    return { ok: false, error: t('queue.errFull', { max: MAX_QUEUE }) };
  }

  const entry = {
    id: generateId('q'),
    title: cleanTitle.slice(0, 180),
    category: CATEGORIES.includes(category) ? category : 'copybook',
    note: String(note || '').trim().slice(0, 200),
    createdAt: Date.now()
  };

  state = {
    ...state,
    queue: [...currentQueue, entry]
  };
  persistAndNotify();
  return { ok: true, item: entry };
}

export function removeQueueItem(id) {
  state = {
    ...state,
    queue: (state.queue || []).filter((q) => q.id !== id)
  };
  persistAndNotify();
}

export function startQueueItem(id) {
  const target = (state.queue || []).find((q) => q.id === id);
  if (!target) return null;

  const now = Date.now();
  const unit = target.category === 'jp-reading' ? 'episode' : 'page';
  const activeEntry = {
    id: generateId('bm'),
    title: target.title,
    category: target.category,
    sourceUrl: '',
    unit,
    current: 0,
    total: null,
    breakpoint: target.note || '',
    tools: { pen: '', inkName: '', inkHex: '', paper: '' },
    createdAt: now,
    updatedAt: now
  };

  state = {
    ...state,
    queue: (state.queue || []).filter((q) => q.id !== id),
    items: [activeEntry, ...(state.items || [])]
  };
  persistAndNotify();
  return activeEntry;
}

/* ---------- Backup Reminder & JSON Export / Import ---------- */

export function recordBackupExported(now = Date.now()) {
  const iso = new Date(now).toISOString();
  state = { ...state, lastBackupAt: iso };
  persistAndNotify();
  return iso;
}

export function getBackupReminderStatus(now = Date.now()) {
  const hasData =
    (state.items || []).length > 0 ||
    (state.finished || []).length > 0 ||
    (state.queue || []).length > 0;
  const lastBackupAt = state.lastBackupAt || null;
  let daysSince = null;
  if (lastBackupAt) {
    const ms = Date.parse(lastBackupAt);
    if (!Number.isNaN(ms)) {
      daysSince = Math.max(0, Math.floor((now - ms) / (24 * 60 * 60 * 1000)));
    }
  }
  const needsReminder = (daysSince !== null && daysSince > 14) || (lastBackupAt === null && hasData);
  return { hasData, lastBackupAt, daysSince, needsReminder };
}

export function exportBackupJson() {
  recordBackupExported();
  return serializeBackup(state);
}

export function importBackupData(incoming, mode = 'replace') {
  if (mode === 'merge') {
    state = mergeState(state, incoming);
  } else {
    state = {
      items: incoming.items || [],
      finished: incoming.finished || [],
      queue: (incoming.queue || []).slice(0, MAX_QUEUE),
      lastBackupAt: incoming.lastBackupAt || null,
      updatedAt: Date.now()
    };
  }
  persistAndNotify();
}

export function loadSampleDataset() {
  const sample = createSampleData();
  state = { ...sample, updatedAt: Date.now() };
  persistAndNotify();
}

export function clearAllData() {
  state = createEmptyState();
  persistAndNotify();
}
