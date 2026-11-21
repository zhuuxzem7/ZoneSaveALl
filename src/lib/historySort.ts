export type HistorySortOrder = 'recent' | 'oldest' | 'title-asc';

export const HISTORY_SORT_OPTIONS: ReadonlyArray<{
  value: HistorySortOrder;
  label: string;
}> = [
  { value: 'recent', label: 'Terbaru' },
  { value: 'oldest', label: 'Terlama' },
  { value: 'title-asc', label: 'Judul (A–Z)' },
];

export function sortHistoryItems<T extends { title: string; authorName?: string; savedAt: number }>(
  items: T[],
  sortOrder: HistorySortOrder
): T[] {
  const copy = [...items];
  copy.sort((a, b) => {
    if (sortOrder === 'oldest') {
      return (a.savedAt || 0) - (b.savedAt || 0);
    }
    if (sortOrder === 'title-asc') {
      const titleA = (a.title || a.authorName || '').trim();
      const titleB = (b.title || b.authorName || '').trim();
      const cmp = titleA.localeCompare(titleB, 'id', {
        sensitivity: 'base',
        numeric: true,
      });
      if (cmp !== 0) return cmp;
      return (b.savedAt || 0) - (a.savedAt || 0);
    }
    // Default: 'recent'
    return (b.savedAt || 0) - (a.savedAt || 0);
  });
  return copy;
}
