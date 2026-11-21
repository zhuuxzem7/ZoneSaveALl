import type { CollectionFolder } from '../contexts/AuthContext';
import type { SocialPlatform } from '../types/media';
import { getPlatformMeta } from '../components/PlatformLogo';

export interface ExportableHistoryItem {
  id: string;
  platform: SocialPlatform;
  url: string;
  title: string;
  authorName: string;
  uniqueId?: string;
  cover?: string;
  savedAt: number;
  isFavorite?: boolean;
  collectionFolder?: CollectionFolder;
}

const CSV_HEADERS = [
  'ID Media',
  'Platform',
  'Judul',
  'Kreator',
  'Username',
  'Tautan Sumber',
  'URL Thumbnail',
  'Folder Koleksi',
  'Favorit',
  'Waktu Disimpan (ISO)',
  'Tanggal & Waktu Lokal',
];

function sanitizeCsvCell(rawValue: string | number | boolean | undefined | null): string {
  const normalized = String(rawValue ?? '')
    .replace(/\r?\n+/g, ' ')
    .trim();

  // Neutralize spreadsheet formula injection (=, +, -, @, tab, CR)
  const formulaSafe = /^[=+\-@\t\r]/.test(normalized) ? `'${normalized}` : normalized;

  if (/[",\n\r]/.test(formulaSafe)) {
    return `"${formulaSafe.replace(/"/g, '""')}"`;
  }
  return formulaSafe;
}

function formatDateParts(timestamp: number): { iso: string; local: string } {
  if (!Number.isFinite(timestamp) || timestamp <= 0) {
    return { iso: '', local: '' };
  }
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    return { iso: '', local: '' };
  }
  const local = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);

  return {
    iso: date.toISOString(),
    local,
  };
}

export function buildHistoryCsvContent(items: ExportableHistoryItem[]): string {
  const rows: string[] = [CSV_HEADERS.map(sanitizeCsvCell).join(',')];

  for (const item of items) {
    const meta = getPlatformMeta(item.platform);
    const { iso, local } = formatDateParts(item.savedAt);
    const rowValues = [
      item.id,
      meta.name,
      item.title || `Media ${meta.shortName}`,
      item.authorName || meta.name,
      item.uniqueId || '',
      item.url || '',
      item.cover || '',
      item.collectionFolder || 'Umum',
      item.isFavorite ? 'Ya' : 'Tidak',
      iso,
      local,
    ];
    rows.push(rowValues.map(sanitizeCsvCell).join(','));
  }

  // UTF-8 BOM ensures Excel & Google Sheets preserve Indonesian text and emojis
  return `\uFEFF${rows.join('\r\n')}`;
}

export function downloadHistoryCsv(
  items: ExportableHistoryItem[],
  filenamePrefix = 'zonesaveall-riwayat'
): { filename: string; count: number } {
  const csvContent = buildHistoryCsvContent(items);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const now = new Date();
  const dateStamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const filename = `${filenamePrefix}-${dateStamp}.csv`;

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);

  return { filename, count: items.length };
}
