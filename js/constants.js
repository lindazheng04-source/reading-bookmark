// Constants, Categories, Units, 2D Flat Monochrome Silhouettes, and Sample Data

export const STORAGE_KEY = 'reading_bookmark_v1';
export const BACKUP_VERSION = 2;
export const MAX_QUEUE = 3;

export const CATEGORIES = ['jp-reading', 'copybook', 'en-practice', 'other'];
export const UNITS = ['page', 'episode', 'chapter', 'sentence'];

// Pure 2D Flat Monochrome SVG Silhouettes
export const ICONS = {
  bookmark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">
    <path d="M6.5 3.5h11v17L12 16.2 6.5 20.5v-17z"/>
    <path d="M9.5 8.5h5"/>
  </svg>`,

  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true">
    <path d="M12 5v14M5 12h14"/>
  </svg>`,

  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18"/>
  </svg>`,

  link: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true">
    <path d="M14 5h5v5"/>
    <path d="M10 14L19 5"/>
    <path d="M19 13v6H5V5h6"/>
  </svg>`,

  nib: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M12 2.2L6.2 13.6l3.1 2.9V21h5.4v-4.5l3.1-2.9L12 2.2zm-.65 3.1v6.4a1.65 1.65 0 1 0 1.3 0V5.3h-1.3z"/>
  </svg>`,

  paper: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">
    <path d="M5.5 3.5h11v15.5h-11z"/>
    <path d="M5.5 6.8h11"/>
    <path d="M8.5 10.5h5M8.5 14h5"/>
    <path d="M18.5 6.5v14h-10"/>
  </svg>`,

  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5"/>
  </svg>`,

  archive: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">
    <path d="M3.5 4.5h17v4h-17z"/>
    <path d="M5 8.5v11h14v-11"/>
    <path d="M9.5 13h5"/>
  </svg>`
};

export function createSampleData() {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  return {
    items: [
      {
        id: 'sample-bm-1',
        title: '《お隣の天使様にいつの間にか駄目人間にされていた件》',
        category: 'jp-reading',
        sourceUrl: 'https://ncode.syosetu.com/n8440fe/',
        unit: 'episode',
        current: 48,
        total: 280,
        breakpoint: '公園鞦韆那段雨天對話，準備接續第 49 話。',
        tools: {
          pen: 'Pilot Custom 823 (M)',
          inkName: '色彩雫 月夜',
          inkHex: '#22495A',
          paper: 'A5 巴川紙空白'
        },
        createdAt: now - 14 * day,
        updatedAt: now - 1 * day
      },
      {
        id: 'sample-bm-2',
        title: '《小王子》中文節選抄寫',
        category: 'copybook',
        sourceUrl: '',
        unit: 'page',
        current: 34,
        total: 60,
        breakpoint: '第 34 頁第二段：狐狸談「馴養」的段落。',
        tools: {
          pen: 'Sailor Pro Gear Slim (MF)',
          inkName: 'J. Herbin 長春藤綠',
          inkHex: '#315C41',
          paper: 'A5 橫線拍紙本'
        },
        createdAt: now - 20 * day,
        updatedAt: now - 2 * day
      }
    ],
    finished: [],
    queue: [
      {
        id: 'sample-q-1',
        title: '《銀河鐵道之夜》節選',
        category: 'copybook',
        note: '抄完《小王子》後接續，搭配深藍墨水。',
        createdAt: now - 3 * day
      }
    ],
    lastBackupAt: null
  };
}
