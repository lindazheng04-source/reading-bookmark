// UI Renderer: Active Bookmarks, Inline Breakpoint Editor, Collapsible Archive, & Footer Reminder
import { CATEGORIES, ICONS, MAX_QUEUE } from './constants.js';
import { getCategoryLabel, getUnitLabel, t } from './i18n.js';
import { calcProgressPercent, getBackupReminderStatus } from './store.js';

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDateYmd(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatShortUrl(url) {
  try {
    const u = new URL(url);
    const path = u.pathname === '/' ? '' : u.pathname;
    return `${u.hostname}${path}`;
  } catch {
    return url;
  }
}

function renderToolsStrip(tools) {
  if (!tools) return '';
  const chips = [];
  if (tools.pen) {
    chips.push(`<span class="tool-pill">${ICONS.nib}<span>${escapeHtml(tools.pen)}</span></span>`);
  }
  if (tools.inkName || tools.inkHex) {
    const dot = tools.inkHex
      ? `<span class="ink-dot" style="background-color:${escapeHtml(tools.inkHex)};"></span>`
      : '';
    const label = tools.inkName || tools.inkHex;
    chips.push(`<span class="tool-pill">${dot}<span>${escapeHtml(label)}</span></span>`);
  }
  if (tools.paper) {
    chips.push(`<span class="tool-pill">${ICONS.paper}<span>${escapeHtml(tools.paper)}</span></span>`);
  }
  return chips.length ? `<div class="tools-strip">${chips.join('')}</div>` : '';
}

function renderActiveCard(item, ui) {
  const unitLabel = getUnitLabel(item.unit);
  const pct = calcProgressPercent(item);
  const isComplete = pct !== null && pct >= 100;
  const isInlineOpen = ui.editingInlineId === item.id;

  const progressText = item.total
    ? t('card.progressWithTotal', { current: item.current, total: item.total, unit: unitLabel })
    : t('card.progressOpen', { current: item.current, unit: unitLabel });

  const progressHtml = item.total
    ? `
      <div class="meter-row">
        <div class="meter-meta">
          <span>${escapeHtml(progressText)}</span>
          <span>${pct}%</span>
        </div>
        <div class="meter-track" aria-label="${pct}%">
          <div class="meter-fill" style="width:${pct}%;"></div>
        </div>
      </div>
    `
    : `
      <div class="meter-meta">
        <span>${escapeHtml(progressText)}</span>
      </div>
    `;

  const inlineEditorHtml = isInlineOpen
    ? `
      <form class="inline-editor" data-action="save-inline" data-id="${escapeHtml(item.id)}">
        <div class="inline-editor-row">
          <div class="form-field">
            <label class="form-label" for="inline-cur-${escapeHtml(item.id)}">${escapeHtml(t('card.inlineCurrent', { unit: unitLabel }))}</label>
            <input type="number" id="inline-cur-${escapeHtml(item.id)}" name="current" class="input-field" min="0" max="999999" step="1" required value="${item.current}">
          </div>
          <div class="form-field">
            <label class="form-label" for="inline-bp-${escapeHtml(item.id)}">${escapeHtml(t('card.inlineBreakpoint'))}</label>
            <input type="text" id="inline-bp-${escapeHtml(item.id)}" name="breakpoint" class="input-field" maxlength="260" value="${escapeHtml(item.breakpoint)}" placeholder="${escapeHtml(t('modal.bpPh'))}">
          </div>
        </div>
        <div class="inline-editor-actions">
          <button type="button" class="btn btn-xs btn-secondary" data-action="cancel-inline">${escapeHtml(t('card.inlineCancel'))}</button>
          <button type="submit" class="btn btn-xs btn-primary">${escapeHtml(t('card.inlineSave'))}</button>
        </div>
      </form>
    `
    : '';

  return `
    <article class="bm-card ${isComplete ? 'is-complete' : ''}" data-bm-id="${escapeHtml(item.id)}">
      <div class="bm-top">
        <div class="bm-title-wrap">
          <h2 class="bm-title">${escapeHtml(item.title)}</h2>
          ${
            item.sourceUrl
              ? `<a class="bm-source-link" href="${escapeHtml(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">${ICONS.link}<span>${escapeHtml(formatShortUrl(item.sourceUrl))}</span></a>`
              : ''
          }
        </div>
        <div class="bm-badges">
          <span class="tag">${escapeHtml(getCategoryLabel(item.category))}</span>
          ${isComplete ? `<span class="tag tag-done">${escapeHtml(t('card.badge100'))}</span>` : ''}
        </div>
      </div>

      ${progressHtml}

      ${
        item.breakpoint
          ? `
            <div class="breakpoint-box">
              <span class="breakpoint-label">${escapeHtml(t('card.breakpointLabel'))}</span>
              <p class="breakpoint-text">${escapeHtml(item.breakpoint)}</p>
            </div>
          `
          : ''
      }

      ${renderToolsStrip(item.tools)}
      ${inlineEditorHtml}

      <div class="card-actions">
        <button type="button" class="btn btn-xs btn-primary btn-step-plus" data-action="step-plus" data-id="${escapeHtml(item.id)}">
          ${escapeHtml(t('card.btnPlusOne', { unit: unitLabel }))}
        </button>
        <button type="button" class="btn btn-xs btn-secondary" data-action="toggle-inline" data-id="${escapeHtml(item.id)}">
          ${escapeHtml(t('card.btnUpdateBp'))}
        </button>
        <button type="button" class="btn btn-xs ${isComplete ? 'btn-outline-green' : 'btn-ghost'}" data-action="archive-item" data-id="${escapeHtml(item.id)}">
          ${ICONS.check}
          <span>${escapeHtml(isComplete ? t('card.btnFinishReady') : t('card.btnFinish'))}</span>
        </button>
        <span class="actions-spacer"></span>
        <button type="button" class="btn btn-xs btn-ghost" data-action="edit-item" data-id="${escapeHtml(item.id)}">
          ${escapeHtml(t('card.btnEdit'))}
        </button>
        <button type="button" class="btn btn-xs btn-ghost" data-action="delete-item" data-id="${escapeHtml(item.id)}" style="color:var(--accent-brick);">
          ${escapeHtml(t('card.btnDelete'))}
        </button>
      </div>
    </article>
  `;
}

function renderFinishedCard(item) {
  const unitLabel = getUnitLabel(item.unit);
  const progressStr = item.total
    ? t('archive.totalProgressFull', { current: item.current, total: item.total, unit: unitLabel })
    : t('archive.totalProgress', { current: item.current, unit: unitLabel });

  return `
    <article class="archived-card" data-finished-id="${escapeHtml(item.id)}">
      <div class="bm-top">
        <div class="bm-title-wrap">
          <h3 class="bm-title" style="font-size:0.95rem;">${escapeHtml(item.title)}</h3>
        </div>
        <div class="bm-badges">
          <span class="tag">${escapeHtml(getCategoryLabel(item.category))}</span>
          <span class="tag tag-done">${escapeHtml(progressStr)}</span>
        </div>
      </div>

      <div class="archived-meta">
        <span>${escapeHtml(t('archive.finishedOn', { date: formatDateYmd(item.finishedAt) }))}</span>
        ${item.breakpoint ? `<span>· ${escapeHtml(item.breakpoint)}</span>` : ''}
      </div>

      ${renderToolsStrip(item.tools)}

      <div class="card-actions" style="padding-top:6px;">
        <button type="button" class="btn btn-xs btn-ghost" data-action="restore-finished" data-id="${escapeHtml(item.id)}">
          ${escapeHtml(t('archive.btnRestore'))}
        </button>
        <span class="actions-spacer"></span>
        <button type="button" class="btn btn-xs btn-ghost" data-action="delete-finished" data-id="${escapeHtml(item.id)}" style="color:var(--accent-brick);">
          ${escapeHtml(t('card.btnDelete'))}
        </button>
      </div>
    </article>
  `;
}

export function renderFooterBackup() {
  const offlineNote = document.getElementById('footer-offline-note');
  const exportBtn = document.getElementById('export-json-btn');
  const importBtn = document.getElementById('import-json-btn');
  const reminderEl = document.getElementById('backup-reminder');

  if (offlineNote) offlineNote.textContent = t('footer.offline');
  if (exportBtn) exportBtn.textContent = t('footer.export');
  if (importBtn) importBtn.textContent = t('footer.import');

  if (reminderEl) {
    const status = getBackupReminderStatus();
    const baseText = status.daysSince === null
      ? t('backup.lastNever')
      : t('backup.lastDays', { n: status.daysSince });
    const warnHtml = status.needsReminder
      ? ` <span class="backup-reminder-warn">· ${escapeHtml(t('backup.suggest'))}</span>`
      : '';
    reminderEl.innerHTML = `<span>${escapeHtml(baseText)}</span>${warnHtml}`;
  }
}

function renderQueueSection(queue) {
  const isFull = queue.length >= MAX_QUEUE;

  const rowsHtml = queue.length > 0
    ? `
      <ol class="queue-list">
        ${queue
          .map(
            (q, idx) => `
          <li class="queue-item" data-queue-id="${escapeHtml(q.id)}">
            <span class="queue-index">0${idx + 1}</span>
            <div class="queue-body">
              <div class="queue-row-top">
                <span class="queue-title">${escapeHtml(q.title)}</span>
                <span class="tag">${escapeHtml(getCategoryLabel(q.category))}</span>
              </div>
              ${q.note ? `<p class="queue-note">${escapeHtml(q.note)}</p>` : ''}
            </div>
            <div class="queue-actions">
              <button type="button" class="btn btn-xs btn-outline-green" data-action="start-queue" data-id="${escapeHtml(q.id)}">
                ${escapeHtml(t('queue.btnStart'))}
              </button>
              <button type="button" class="btn btn-xs btn-ghost" data-action="remove-queue" data-id="${escapeHtml(q.id)}" style="color:var(--accent-brick);">
                ${escapeHtml(t('queue.btnRemove'))}
              </button>
            </div>
          </li>
        `
          )
          .join('')}
      </ol>
    `
    : `<p class="queue-hint">${escapeHtml(t('queue.emptyHint', { max: MAX_QUEUE }))}</p>`;

  const formHtml = isFull
    ? `<p class="queue-full-note">${escapeHtml(t('queue.fullHint', { max: MAX_QUEUE }))}</p>`
    : `
      <form class="queue-form" id="queue-add-form" autocomplete="off">
        <div class="queue-form-row">
          <input
            type="text"
            name="title"
            class="input-field"
            maxlength="180"
            required
            placeholder="${escapeHtml(t('queue.titlePh'))}"
            aria-label="${escapeHtml(t('queue.title'))}"
          >
          <select name="category" class="input-field queue-cat-select" aria-label="${escapeHtml(t('modal.catLabel'))}">
            ${CATEGORIES.map(
              (c) => `<option value="${c}" ${c === 'copybook' ? 'selected' : ''}>${escapeHtml(getCategoryLabel(c))}</option>`
            ).join('')}
          </select>
        </div>
        <div class="queue-form-row">
          <input
            type="text"
            name="note"
            class="input-field"
            maxlength="200"
            placeholder="${escapeHtml(t('queue.notePh'))}"
            aria-label="${escapeHtml(t('queue.notePh'))}"
          >
          <button type="submit" class="btn btn-xs btn-primary queue-submit-btn">
            ${ICONS.plus}
            <span>${escapeHtml(t('queue.btnAdd'))}</span>
          </button>
        </div>
      </form>
    `;

  return `
    <section class="queue-section" aria-label="${escapeHtml(t('queue.title'))}">
      <div class="queue-header">
        <h2 class="queue-heading">${ICONS.paper}<span>${escapeHtml(t('queue.title'))}</span></h2>
        <span class="tag ${isFull ? 'tag-done' : ''}">${escapeHtml(t('queue.limitBadge', { n: queue.length, max: MAX_QUEUE }))}</span>
      </div>
      ${rowsHtml}
      ${formHtml}
    </section>
  `;
}

export function renderMainContent(container, state, ui) {
  const items = state.items || [];
  const finished = state.finished || [];
  const queue = state.queue || [];

  const counts = {};
  for (const item of items) {
    counts[item.category] = (counts[item.category] || 0) + 1;
  }

  const filtered = ui.categoryFilter === 'all'
    ? items
    : items.filter((i) => i.category === ui.categoryFilter);

  const pillsHtml = [
    `<button type="button" class="pill ${ui.categoryFilter === 'all' ? 'is-active' : ''}" data-cat-filter="all">
      <span>${escapeHtml(t('cat.all'))}</span>
      <span class="pill-count">${items.length}</span>
    </button>`,
    ...CATEGORIES.map((cat) => `
      <button type="button" class="pill ${ui.categoryFilter === cat ? 'is-active' : ''}" data-cat-filter="${cat}">
        <span>${escapeHtml(getCategoryLabel(cat))}</span>
        <span class="pill-count">${counts[cat] || 0}</span>
      </button>
    `)
  ].join('');

  let listHtml = '';
  if (items.length === 0) {
    listHtml = `
      <div class="empty-state">
        <span class="empty-icon">${ICONS.bookmark}</span>
        <h2 class="empty-title">${escapeHtml(t('empty.title'))}</h2>
        <p class="empty-desc">${escapeHtml(t('empty.desc'))}</p>
        <div class="empty-actions">
          <button type="button" class="btn btn-primary" data-action="add-first">
            ${ICONS.plus}
            <span>${escapeHtml(t('empty.addFirst'))}</span>
          </button>
          <button type="button" class="btn btn-secondary" data-action="load-sample">
            <span>${escapeHtml(t('empty.loadSample'))}</span>
          </button>
        </div>
      </div>
    `;
  } else if (filtered.length === 0) {
    listHtml = `
      <div class="empty-state">
        <span class="empty-icon">${ICONS.bookmark}</span>
        <h2 class="empty-title">${escapeHtml(t('empty.noMatch'))}</h2>
        <button type="button" class="btn btn-secondary btn-sm" data-cat-filter="all">${escapeHtml(t('empty.resetFilter'))}</button>
      </div>
    `;
  } else {
    listHtml = `<div class="card-list">${filtered.map((item) => renderActiveCard(item, ui)).join('')}</div>`;
  }

  const archiveHtml = finished.length > 0
    ? `
      <details class="archive-details" id="finished-archive-details" ${ui.archiveOpen ? 'open' : ''}>
        <summary class="archive-summary">
          <span class="archive-summary-left">
            ${ICONS.archive}
            <span>${escapeHtml(t('archive.summary', { n: finished.length }))}</span>
          </span>
        </summary>
        <div class="archive-list">
          ${finished.map(renderFinishedCard).join('')}
        </div>
      </details>
    `
    : '';

  container.innerHTML = `
    <div class="summary-strip">
      <div class="summary-cell">
        <span class="summary-label">${escapeHtml(t('stat.active'))}</span>
        <span class="summary-value">${items.length}</span>
      </div>
      <div class="summary-cell">
        <span class="summary-label">${escapeHtml(t('stat.queue'))}</span>
        <span class="summary-value">${queue.length} / ${MAX_QUEUE}</span>
      </div>
      <div class="summary-cell">
        <span class="summary-label">${escapeHtml(t('stat.finished'))}</span>
        <span class="summary-value">${finished.length}</span>
      </div>
    </div>

    ${items.length > 0 ? `<div class="filter-pills" role="group">${pillsHtml}</div>` : ''}
    ${listHtml}
    ${renderQueueSection(queue)}
    ${archiveHtml}
  `;

  renderFooterBackup();
}
