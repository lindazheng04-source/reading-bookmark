// Trilingual i18n Module: zh-Hant (default), zh-Hans, en

export const LANG_STORAGE_KEY = 'reading_bookmark_lang';
export const SUPPORTED_LANGS = ['zh-Hant', 'zh-Hans', 'en'];

const MESSAGES = {
  'zh-Hant': {
    'app.pageTitle': '斷點書籤 · 閱讀與抄寫進度',
    'app.title': '斷點書籤',
    'app.subtitle': 'READING BOOKMARK · 進度與斷點',
    'header.add': '新增書籤',
    'theme.auto': '自動',
    'theme.light': '白天',
    'theme.dark': '黑夜',
    'theme.toast': '顯示主題：{mode}',

    // Categories
    'cat.all': '全部',
    'cat.jp-reading': '日文閱讀',
    'cat.copybook': '閱讀抄書',
    'cat.en-practice': '英文練字',
    'cat.other': '其他',

    // Units
    'unit.page': '頁',
    'unit.episode': '話',
    'unit.chapter': '章',
    'unit.sentence': '句',

    // Summary
    'stat.active': '進行中',
    'stat.queue': '待抄書目',
    'stat.finished': '已完成封存',

    // Up-Next Copy Queue (Max 3)
    'queue.title': '待抄書目',
    'queue.limitBadge': '{n} / {max} 本',
    'queue.emptyHint': '最多放 {max} 本下一輪想抄或想讀的書目，避免清單堆積。',
    'queue.fullHint': '已達上限（最多 {max} 本），將其中一本移至進行中或移除後即可再新增。',
    'queue.titlePh': '輸入待抄書目名稱…',
    'queue.notePh': '備註（選填，如預計搭配筆墨）',
    'queue.btnAdd': '加入待抄',
    'queue.btnStart': '開始抄寫',
    'queue.btnRemove': '移除',
    'queue.toastAdded': '已加入待抄書目：「{title}」',
    'queue.toastStarted': '已將「{title}」移至進行中書籤',
    'queue.toastRemoved': '已從待抄書目移除「{title}」',
    'queue.errFull': '待抄書目最多只能保留 {max} 本。',

    // Empty & Filter States
    'empty.title': '目前還沒有任何斷點書籤',
    'empty.desc': '記錄正在讀的小說、抄書或練字進度，寫下停在哪一句與搭配筆墨，下次打開立刻接續。',
    'empty.addFirst': '建立第一個書籤',
    'empty.loadSample': '載入範例資料試用',
    'empty.noMatch': '此分類下目前沒有進行中的書籤',
    'empty.resetFilter': '顯示全部',

    // Card Display & Actions
    'card.progressWithTotal': '{current} / {total} {unit}',
    'card.progressOpen': '目前進度：{current} {unit}',
    'card.breakpointLabel': '上次停在',
    'card.badge100': '已達 100%',
    'card.btnPlusOne': '+1 {unit}',
    'card.btnUpdateBp': '更新斷點',
    'card.btnFinish': '標記完成並封存',
    'card.btnFinishReady': '已達 100% · 封存',
    'card.btnEdit': '編輯',
    'card.btnDelete': '刪除',
    'card.inlineCurrent': '目前進度（{unit}）',
    'card.inlineBreakpoint': '上次停在哪一句／斷點備註',
    'card.inlineSave': '儲存',
    'card.inlineCancel': '取消',

    // Archive Section
    'archive.summary': '已完成／已抄完封存（{n}）',
    'archive.finishedOn': '完成於 {date}',
    'archive.totalProgress': '共 {current} {unit}',
    'archive.totalProgressFull': '{current} / {total} {unit}',
    'archive.btnRestore': '移回進行中',

    // Footer & Backup
    'footer.offline': '零聯網・資料存於本機 localStorage',
    'footer.export': '匯出 JSON 備份',
    'footer.import': '匯入 JSON',
    'backup.lastNever': '上次備份：尚未備份',
    'backup.lastDays': '上次備份：{n} 天前',
    'backup.suggest': '建議匯出 JSON 備份',

    // Modals
    'modal.addTitle': '新增斷點書籤',
    'modal.editTitle': '編輯斷點書籤',
    'modal.titleLabel': '作品／練習名稱',
    'modal.titlePh': '例如：《哈利波特》、日文輕小說、英文練字帖',
    'modal.catLabel': '類型標籤',
    'modal.urlLabel': '來源連結（選填）',
    'modal.urlPh': '例如：https://ncode.syosetu.com/...',
    'modal.unitLabel': '進度單位',
    'modal.currentLabel': '目前數值',
    'modal.totalLabel': '總數（選填）',
    'modal.totalPh': '留空則不設上限',
    'modal.bpLabel': '上次停在哪一句／斷點備註（選填）',
    'modal.bpPh': '例如：公園鞦韆那段雨天對話、第 42 頁第二段',
    'modal.toolsTitle': '目前搭配工具（選填，方便下次接續不換錯筆墨）',
    'modal.penLabel': '鋼筆型號',
    'modal.penPh': '例如：Pilot Custom 823 (M)',
    'modal.inkNameLabel': '墨水名稱',
    'modal.inkNamePh': '例如：色彩雫 月夜',
    'modal.inkHexLabel': '墨水色碼（選填）',
    'modal.inkHexPh': '#22495A',
    'modal.paperLabel': '拍紙本尺寸或版型',
    'modal.paperPh': '例如：A5 橫線拍紙本 / 巴川紙空白',
    'modal.cancel': '取消',
    'modal.saveAdd': '加入書籤',
    'modal.saveEdit': '儲存變更',
    'modal.close': '關閉',

    // Import Preview & Confirm
    'import.title': '匯入 JSON 備份',
    'import.summary': '檔案「{file}」包含 {active} 筆進行中書籤、{queue} 本待抄書目、{finished} 筆已完成封存。',
    'import.merge': '合併匯入（保留現有）',
    'import.replace': '覆蓋目前資料',
    'confirm.finishTitle': '標記完成並封存',
    'confirm.finishMsg': '確定將「{title}」移入已完成封存區嗎？（之後仍可移回進行中）',
    'confirm.finishBtn': '確認封存',
    'confirm.deleteTitle': '刪除書籤',
    'confirm.deleteMsg': '確定要刪除「{title}」嗎？此操作無法復原。',
    'confirm.deleteBtn': '確認刪除',

    // Toasts & Errors
    'toast.added': '已新增「{title}」',
    'toast.updated': '已更新「{title}」',
    'toast.stepped': '已推進至 {current} {unit}',
    'toast.reached100': '「{title}」已達 100%，可點擊封存移入已完成區',
    'toast.bpSaved': '已更新斷點位置',
    'toast.archived': '已將「{title}」移入已完成封存區',
    'toast.restored': '已將「{title}」移回進行中',
    'toast.deleted': '已刪除「{title}」',
    'toast.sampleLoaded': '已載入範例斷點書籤',
    'toast.exported': '已匯出備份檔：{filename}',
    'toast.merged': '已完成合併匯入',
    'toast.replaced': '已以備份檔覆蓋目前資料',
    'err.needTitle': '請輸入作品或練習名稱',
    'err.emptyFile': '檔案內容為空。',
    'err.invalidJson': 'JSON 格式不正確，請確認是否為本工具匯出的備份檔。',
    'err.wrongApp': '這份備份檔屬於「{app}」，請改至對應工具匯入。',
    'err.noValidData': '這不是有效的斷點書籤備份檔。',
    'err.readFailed': '讀取檔案失敗，請再試一次。'
  },

  'zh-Hans': {
    'app.pageTitle': '断点书签 · 阅读与抄写进度',
    'app.title': '断点书签',
    'app.subtitle': 'READING BOOKMARK · 进度与断点',
    'header.add': '新增书签',
    'theme.auto': '自动',
    'theme.light': '白天',
    'theme.dark': '黑夜',
    'theme.toast': '显示主题：{mode}',

    // Categories
    'cat.all': '全部',
    'cat.jp-reading': '日文阅读',
    'cat.copybook': '阅读抄书',
    'cat.en-practice': '英文练字',
    'cat.other': '其他',

    // Units
    'unit.page': '页',
    'unit.episode': '话',
    'unit.chapter': '章',
    'unit.sentence': '句',

    // Summary
    'stat.active': '进行中',
    'stat.queue': '待抄书目',
    'stat.finished': '已完成封存',

    // Up-Next Copy Queue (Max 3)
    'queue.title': '待抄书目',
    'queue.limitBadge': '{n} / {max} 本',
    'queue.emptyHint': '最多放 {max} 本下一轮想抄或想读的书目，避免清单堆积。',
    'queue.fullHint': '已达上限（最多 {max} 本），将其中一本移至进行中或移除后即可再新增。',
    'queue.titlePh': '输入待抄书目名称…',
    'queue.notePh': '备注（选填，如预计搭配笔墨）',
    'queue.btnAdd': '加入待抄',
    'queue.btnStart': '开始抄写',
    'queue.btnRemove': '移除',
    'queue.toastAdded': '已加入待抄书目：「{title}」',
    'queue.toastStarted': '已将「{title}」移至进行中书签',
    'queue.toastRemoved': '已从待抄书目移除「{title}」',
    'queue.errFull': '待抄书目最多只能保留 {max} 本。',

    // Empty & Filter States
    'empty.title': '目前还没有任何断点书签',
    'empty.desc': '记录正在读的小说、抄书或练字进度，写下停在哪一句与搭配笔墨，下次打开立刻接续。',
    'empty.addFirst': '建立第一个书签',
    'empty.loadSample': '载入示例数据试用',
    'empty.noMatch': '此分类下目前没有进行中的书签',
    'empty.resetFilter': '显示全部',

    // Card Display & Actions
    'card.progressWithTotal': '{current} / {total} {unit}',
    'card.progressOpen': '当前进度：{current} {unit}',
    'card.breakpointLabel': '上次停在',
    'card.badge100': '已达 100%',
    'card.btnPlusOne': '+1 {unit}',
    'card.btnUpdateBp': '更新断点',
    'card.btnFinish': '标记完成并封存',
    'card.btnFinishReady': '已达 100% · 封存',
    'card.btnEdit': '编辑',
    'card.btnDelete': '删除',
    'card.inlineCurrent': '当前进度（{unit}）',
    'card.inlineBreakpoint': '上次停在哪一句／断点备注',
    'card.inlineSave': '保存',
    'card.inlineCancel': '取消',

    // Archive Section
    'archive.summary': '已完成／已抄完封存（{n}）',
    'archive.finishedOn': '完成于 {date}',
    'archive.totalProgress': '共 {current} {unit}',
    'archive.totalProgressFull': '{current} / {total} {unit}',
    'archive.btnRestore': '移回进行中',

    // Footer & Backup
    'footer.offline': '零联网・数据存于本机 localStorage',
    'footer.export': '导出 JSON 备份',
    'footer.import': '导入 JSON',
    'backup.lastNever': '上次备份：尚未备份',
    'backup.lastDays': '上次备份：{n} 天前',
    'backup.suggest': '建议导出 JSON 备份',

    // Modals
    'modal.addTitle': '新增断点书签',
    'modal.editTitle': '编辑断点书签',
    'modal.titleLabel': '作品／练习名称',
    'modal.titlePh': '例如：《哈利波特》、日文轻小说、英文练字帖',
    'modal.catLabel': '类型标签',
    'modal.urlLabel': '来源链接（选填）',
    'modal.urlPh': '例如：https://ncode.syosetu.com/...',
    'modal.unitLabel': '进度单位',
    'modal.currentLabel': '当前数值',
    'modal.totalLabel': '总数（选填）',
    'modal.totalPh': '留空则不设上限',
    'modal.bpLabel': '上次停在哪一句／断点备注（选填）',
    'modal.bpPh': '例如：公园秋千那段雨天对话、第 42 页第二段',
    'modal.toolsTitle': '当前搭配工具（选填，方便下次接续不换错笔墨）',
    'modal.penLabel': '钢笔型号',
    'modal.penPh': '例如：Pilot Custom 823 (M)',
    'modal.inkNameLabel': '墨水名称',
    'modal.inkNamePh': '例如：色彩雫 月夜',
    'modal.inkHexLabel': '墨水色码（选填）',
    'modal.inkHexPh': '#22495A',
    'modal.paperLabel': '拍纸本尺寸或版型',
    'modal.paperPh': '例如：A5 横线拍纸本 / 巴川纸空白',
    'modal.cancel': '取消',
    'modal.saveAdd': '加入书签',
    'modal.saveEdit': '保存更改',
    'modal.close': '关闭',

    // Import Preview & Confirm
    'import.title': '导入 JSON 备份',
    'import.summary': '文件「{file}」包含 {active} 条进行中书签、{queue} 本待抄书目、{finished} 条已完成封存。',
    'import.merge': '合并导入（保留现有）',
    'import.replace': '覆盖当前数据',
    'confirm.finishTitle': '标记完成并封存',
    'confirm.finishMsg': '确定将「{title}」移入已完成封存区吗？（之后仍可移回进行中）',
    'confirm.finishBtn': '确认封存',
    'confirm.deleteTitle': '删除书签',
    'confirm.deleteMsg': '确定要删除「{title}」吗？此操作无法撤销。',
    'confirm.deleteBtn': '确认删除',

    // Toasts & Errors
    'toast.added': '已新增「{title}」',
    'toast.updated': '已更新「{title}」',
    'toast.stepped': '已推进至 {current} {unit}',
    'toast.reached100': '「{title}」已达 100%，可点击封存移入已完成区',
    'toast.bpSaved': '已更新断点位置',
    'toast.archived': '已将「{title}」移入已完成封存区',
    'toast.restored': '已将「{title}」移回进行中',
    'toast.deleted': '已删除「{title}」',
    'toast.sampleLoaded': '已载入示例断点书签',
    'toast.exported': '已导出备份文件：{filename}',
    'toast.merged': '已完成合并导入',
    'toast.replaced': '已用备份文件覆盖当前数据',
    'err.needTitle': '请输入作品或练习名称',
    'err.emptyFile': '文件内容为空。',
    'err.invalidJson': 'JSON 格式不正确，请确认是否为本工具导出的备份文件。',
    'err.wrongApp': '这份备份文件属于「{app}」，请改至对应工具导入。',
    'err.noValidData': '这不是有效的断点书签备份文件。',
    'err.readFailed': '读取文件失败，请重试。'
  },

  en: {
    'app.pageTitle': 'Reading Bookmark · Progress & Breakpoints',
    'app.title': 'Bookmark',
    'app.subtitle': 'READING & COPY PROGRESS',
    'header.add': 'Add Bookmark',
    'theme.auto': 'Auto',
    'theme.light': 'Light',
    'theme.dark': 'Dark',
    'theme.toast': 'Theme: {mode}',

    // Categories
    'cat.all': 'All',
    'cat.jp-reading': 'JP Reading',
    'cat.copybook': 'Book Copy',
    'cat.en-practice': 'EN Writing',
    'cat.other': 'Other',

    // Units
    'unit.page': 'p.',
    'unit.episode': 'ep.',
    'unit.chapter': 'ch.',
    'unit.sentence': 'line',

    // Summary
    'stat.active': 'In Progress',
    'stat.queue': 'Up Next',
    'stat.finished': 'Finished',

    // Up-Next Copy Queue (Max 3)
    'queue.title': 'Up Next Queue',
    'queue.limitBadge': '{n} / {max}',
    'queue.emptyHint': 'Keep up to {max} next books to copy or read—lightweight and clutter-free.',
    'queue.fullHint': 'Queue full ({max} max). Start or remove a book to add another.',
    'queue.titlePh': 'Next book title…',
    'queue.notePh': 'Short note (optional)',
    'queue.btnAdd': 'Add',
    'queue.btnStart': 'Start',
    'queue.btnRemove': 'Remove',
    'queue.toastAdded': 'Added "{title}" to Up Next',
    'queue.toastStarted': 'Moved "{title}" to active bookmarks',
    'queue.toastRemoved': 'Removed "{title}" from Up Next',
    'queue.errFull': 'Up Next queue is limited to {max} books.',

    // Empty & Filter States
    'empty.title': 'No active bookmarks yet',
    'empty.desc': 'Track where you paused in novels, book copying, or penmanship—along with the pen, ink, and paper you used.',
    'empty.addFirst': 'Add First Bookmark',
    'empty.loadSample': 'Load Sample Data',
    'empty.noMatch': 'No active bookmarks in this category',
    'empty.resetFilter': 'Show All',

    // Card Display & Actions
    'card.progressWithTotal': '{current} / {total} {unit}',
    'card.progressOpen': 'Progress: {current} {unit}',
    'card.breakpointLabel': 'Stopped at',
    'card.badge100': '100% Done',
    'card.btnPlusOne': '+1 {unit}',
    'card.btnUpdateBp': 'Update Stop',
    'card.btnFinish': 'Finish & Archive',
    'card.btnFinishReady': '100% · Archive',
    'card.btnEdit': 'Edit',
    'card.btnDelete': 'Delete',
    'card.inlineCurrent': 'Progress ({unit})',
    'card.inlineBreakpoint': 'Where you stopped / note',
    'card.inlineSave': 'Save',
    'card.inlineCancel': 'Cancel',

    // Archive Section
    'archive.summary': 'Finished Archive ({n})',
    'archive.finishedOn': 'Finished {date}',
    'archive.totalProgress': '{current} {unit}',
    'archive.totalProgressFull': '{current} / {total} {unit}',
    'archive.btnRestore': 'Move Back',

    // Footer & Backup
    'footer.offline': 'Offline · Stored locally in localStorage',
    'footer.export': 'Export JSON',
    'footer.import': 'Import JSON',
    'backup.lastNever': 'Last backup: Never',
    'backup.lastDays': 'Last backup: {n}d ago',
    'backup.suggest': 'JSON backup recommended',

    // Modals
    'modal.addTitle': 'Add Bookmark',
    'modal.editTitle': 'Edit Bookmark',
    'modal.titleLabel': 'Title / Practice Name',
    'modal.titlePh': 'e.g. Harry Potter, Syosetu novel, Penmanship sheet',
    'modal.catLabel': 'Category',
    'modal.urlLabel': 'Source URL (Optional)',
    'modal.urlPh': 'e.g. https://ncode.syosetu.com/...',
    'modal.unitLabel': 'Unit',
    'modal.currentLabel': 'Current',
    'modal.totalLabel': 'Total (Optional)',
    'modal.totalPh': 'Leave blank if open-ended',
    'modal.bpLabel': 'Where you stopped / Breakpoint note (Optional)',
    'modal.bpPh': 'e.g. Rainy swing scene, p. 42 paragraph 2',
    'modal.toolsTitle': 'Paired Stationery (Optional — keep pen & ink consistent)',
    'modal.penLabel': 'Fountain Pen',
    'modal.penPh': 'e.g. Pilot Custom 823 (M)',
    'modal.inkNameLabel': 'Ink Name',
    'modal.inkNamePh': 'e.g. Iroshizuku Tsuki-yo',
    'modal.inkHexLabel': 'Ink Hex (Optional)',
    'modal.inkHexPh': '#22495A',
    'modal.paperLabel': 'Paper Pad / Layout',
    'modal.paperPh': 'e.g. A5 Lined Pad / Tomoe River Blank',
    'modal.cancel': 'Cancel',
    'modal.saveAdd': 'Add Bookmark',
    'modal.saveEdit': 'Save Changes',
    'modal.close': 'Close',

    // Import Preview & Confirm
    'import.title': 'Import JSON Backup',
    'import.summary': 'File "{file}" contains {active} active bookmarks, {queue} up-next books, and {finished} archived items.',
    'import.merge': 'Merge (Keep Existing)',
    'import.replace': 'Replace Current Data',
    'confirm.finishTitle': 'Mark Finished & Archive',
    'confirm.finishMsg': 'Move "{title}" to Finished Archive? You can restore it anytime.',
    'confirm.finishBtn': 'Archive',
    'confirm.deleteTitle': 'Delete Bookmark',
    'confirm.deleteMsg': 'Delete "{title}"? This cannot be undone.',
    'confirm.deleteBtn': 'Delete',

    // Toasts & Errors
    'toast.added': 'Added "{title}"',
    'toast.updated': 'Updated "{title}"',
    'toast.stepped': 'Updated to {current} {unit}',
    'toast.reached100': '"{title}" reached 100% — ready to archive',
    'toast.bpSaved': 'Breakpoint updated',
    'toast.archived': 'Archived "{title}"',
    'toast.restored': 'Moved "{title}" back to active',
    'toast.deleted': 'Deleted "{title}"',
    'toast.sampleLoaded': 'Sample bookmarks loaded',
    'toast.exported': 'Exported {filename}',
    'toast.merged': 'Backup merged',
    'toast.replaced': 'Data replaced from backup',
    'err.needTitle': 'Please enter a title',
    'err.emptyFile': 'File is empty.',
    'err.invalidJson': 'Invalid JSON format.',
    'err.wrongApp': 'This backup file belongs to "{app}". Please import it in that tool.',
    'err.noValidData': 'Not a valid Reading Bookmark backup file.',
    'err.readFailed': 'Failed to read file.'
  }
};

function loadInitialLang() {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return 'zh-Hant';
}

let currentLang = loadInitialLang();
const listeners = new Set();

export function getLanguage() {
  return currentLang;
}

export function setLanguage(nextLang) {
  if (!SUPPORTED_LANGS.includes(nextLang) || nextLang === currentLang) return;
  currentLang = nextLang;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, nextLang);
  } catch {
    // ignore storage errors
  }
  document.documentElement.lang = nextLang;
  document.title = t('app.pageTitle');
  for (const fn of listeners) fn(currentLang);
}

export function subscribeLanguage(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function t(key, params = null) {
  const dict = MESSAGES[currentLang] || MESSAGES['zh-Hant'];
  let text = dict[key] ?? MESSAGES['zh-Hant'][key] ?? key;
  if (params) {
    text = text.replace(/\{(\w+)\}/g, (_, k) =>
      params[k] !== undefined && params[k] !== null ? String(params[k]) : ''
    );
  }
  return text;
}

export function getCategoryLabel(catId) {
  return t(`cat.${catId}`);
}

export function getUnitLabel(unitId) {
  return t(`unit.${unitId}`);
}
