// Pure Storage & JSON Backup Serialization / Validation Module (Zero DOM dependencies)
import { BACKUP_VERSION, CATEGORIES, MAX_QUEUE, STORAGE_KEY, UNITS } from './constants.js';
import { t } from './i18n.js';

const VALID_CATS = new Set(CATEGORIES);
const VALID_UNITS = new Set(UNITS);

export function normalizeHex(input) {
  if (typeof input !== 'string') return '';
  let cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    cleaned = cleaned.split('').map((c) => c + c).join('');
  }
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return '';
  return `#${cleaned.toUpperCase()}`;
}

export function sanitizeUrl(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (!/^https?:\/\//i.test(trimmed)) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href.slice(0, 500);
    }
  } catch {
    return '';
  }
  return '';
}

export function generateId(prefix = 'bm') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createEmptyState() {
  return {
    items: [],
    finished: [],
    queue: [],
    lastBackupAt: null,
    updatedAt: null
  };
}

function sanitizeTools(rawTools) {
  const src = rawTools && typeof rawTools === 'object' ? rawTools : {};
  return {
    pen: typeof src.pen === 'string' ? src.pen.trim().slice(0, 80) : '',
    inkName: typeof src.inkName === 'string' ? src.inkName.trim().slice(0, 80) : '',
    inkHex: normalizeHex(src.inkHex),
    paper: typeof src.paper === 'string' ? src.paper.trim().slice(0, 80) : ''
  };
}

function sanitizeBookmark(raw, isFinished = false) {
  if (!raw || typeof raw !== 'object') return null;
  const title = String(raw.title || '').trim();
  if (!title) return null;

  const curNum = Math.round(Number(raw.current));
  const current = Number.isFinite(curNum) && curNum >= 0 ? Math.min(999999, curNum) : 0;

  let total = null;
  if (raw.total !== null && raw.total !== undefined && raw.total !== '') {
    const totNum = Math.round(Number(raw.total));
    if (Number.isFinite(totNum) && totNum > 0) {
      total = Math.min(999999, totNum);
    }
  }

  const now = Date.now();
  const base = {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : generateId('bm'),
    title: title.slice(0, 180),
    category: VALID_CATS.has(raw.category) ? raw.category : 'other',
    sourceUrl: sanitizeUrl(raw.sourceUrl),
    unit: VALID_UNITS.has(raw.unit) ? raw.unit : 'page',
    current,
    total,
    breakpoint: typeof raw.breakpoint === 'string' ? raw.breakpoint.trim().slice(0, 260) : '',
    tools: sanitizeTools(raw.tools),
    createdAt: Number.isFinite(Number(raw.createdAt)) ? Number(raw.createdAt) : now,
    updatedAt: Number.isFinite(Number(raw.updatedAt)) ? Number(raw.updatedAt) : now
  };

  if (isFinished) {
    base.finishedAt =
      typeof raw.finishedAt === 'string' && !Number.isNaN(Date.parse(raw.finishedAt))
        ? new Date(raw.finishedAt).toISOString()
        : new Date(now).toISOString();
  }

  return base;
}

function sanitizeQueueItem(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = String(raw.title || '').trim();
  if (!title) return null;
  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : generateId('q'),
    title: title.slice(0, 180),
    category: VALID_CATS.has(raw.category) ? raw.category : 'copybook',
    note: typeof raw.note === 'string' ? raw.note.trim().slice(0, 200) : '',
    createdAt: Number.isFinite(Number(raw.createdAt)) ? Number(raw.createdAt) : Date.now()
  };
}

function normalizeStateObject(obj) {
  if (!obj || typeof obj !== 'object') return createEmptyState();
  const items = Array.isArray(obj.items)
    ? obj.items.map((x) => sanitizeBookmark(x, false)).filter(Boolean)
    : [];
  const finished = Array.isArray(obj.finished)
    ? obj.finished.map((x) => sanitizeBookmark(x, true)).filter(Boolean)
    : [];
  const queue = Array.isArray(obj.queue)
    ? obj.queue.map(sanitizeQueueItem).filter(Boolean).slice(0, MAX_QUEUE)
    : [];
  const lastBackupAt =
    typeof obj.lastBackupAt === 'string' && !Number.isNaN(Date.parse(obj.lastBackupAt))
      ? new Date(obj.lastBackupAt).toISOString()
      : null;
  const updatedAt = Number.isFinite(Number(obj.updatedAt)) ? Number(obj.updatedAt) : null;

  return { items, finished, queue, lastBackupAt, updatedAt };
}

export function loadState() {
  try {
    const rawText = localStorage.getItem(STORAGE_KEY);
    if (!rawText) return createEmptyState();
    return normalizeStateObject(JSON.parse(rawText));
  } catch {
    return createEmptyState();
  }
}

export function saveState(state) {
  const payload = {
    items: state.items || [],
    finished: state.finished || [],
    queue: (state.queue || []).slice(0, MAX_QUEUE),
    lastBackupAt: state.lastBackupAt || null,
    updatedAt: Date.now()
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  return payload.updatedAt;
}

export function serializeBackup(state) {
  const envelope = {
    app: 'reading-bookmark',
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      items: state.items || [],
      finished: state.finished || [],
      queue: (state.queue || []).slice(0, MAX_QUEUE),
      lastBackupAt: state.lastBackupAt || null
    }
  };
  return JSON.stringify(envelope, null, 2);
}

export function parseAndValidateBackup(jsonText) {
  if (typeof jsonText !== 'string' || !jsonText.trim()) {
    return { ok: false, error: t('err.emptyFile') };
  }
  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: t('err.invalidJson') };
  }
  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: t('err.noValidData') };
  }

  if (typeof parsed.app === 'string' && parsed.app.trim() && parsed.app.trim() !== 'reading-bookmark') {
    const appNames = {
      'ink-ledger': '墨跡帳 (ink-ledger)',
      'paper-bujo': '紙上收件匣 (paper-bujo)'
    };
    const label = appNames[parsed.app.trim()] || parsed.app.trim();
    return { ok: false, error: t('err.wrongApp', { app: label }) };
  }

  const source = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
  if (!Array.isArray(source.items) && !Array.isArray(source.finished) && !Array.isArray(source.queue)) {
    return { ok: false, error: t('err.noValidData') };
  }

  const normalized = normalizeStateObject(source);
  return {
    ok: true,
    data: normalized,
    summary: {
      activeCount: normalized.items.length,
      queueCount: normalized.queue.length,
      finishedCount: normalized.finished.length
    }
  };
}

export function mergeState(current, incoming) {
  const itemMap = new Map((current.items || []).map((i) => [i.id, i]));
  for (const inc of incoming.items || []) {
    const existing = itemMap.get(inc.id);
    if (!existing || (inc.updatedAt || 0) >= (existing.updatedAt || 0)) {
      itemMap.set(inc.id, inc);
    }
  }

  const finMap = new Map((current.finished || []).map((i) => [i.id, i]));
  for (const inc of incoming.finished || []) {
    if (!finMap.has(inc.id)) finMap.set(inc.id, inc);
  }

  const curMs = current.lastBackupAt ? Date.parse(current.lastBackupAt) : 0;
  const incMs = incoming.lastBackupAt ? Date.parse(incoming.lastBackupAt) : 0;
  const latestBackupAt = curMs >= incMs
    ? (current.lastBackupAt || null)
    : (incoming.lastBackupAt || null);

  const qMap = new Map((current.queue || []).map((q) => [q.id, q]));
  for (const inc of incoming.queue || []) {
    if (!qMap.has(inc.id) && qMap.size < MAX_QUEUE) {
      qMap.set(inc.id, inc);
    }
  }

  return {
    items: Array.from(itemMap.values()),
    finished: Array.from(finMap.values()).sort(
      (a, b) => Date.parse(b.finishedAt) - Date.parse(a.finishedAt)
    ),
    queue: Array.from(qMap.values()).slice(0, MAX_QUEUE),
    lastBackupAt: latestBackupAt,
    updatedAt: Date.now()
  };
}
