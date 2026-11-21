import type { MediaDownloadResult } from '../types/media';

export type FilenameMode = 'default' | 'title';

export function formatFilenameTimestamp(date = new Date()): string {
  const pad2 = (value: number) => String(value).padStart(2, '0');
  return (
    `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}_` +
    `${pad2(date.getHours())}${pad2(date.getMinutes())}${pad2(date.getSeconds())}`
  );
}

export function sanitizeFilenameSegment(raw: string, fallback: string, maxLen = 48): string {
  const cleaned = raw
    .replace(/#[\p{L}\p{N}_]+/gu, '')
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, maxLen);
  return cleaned || fallback;
}

export function buildMediaBaseFilename(
  media: MediaDownloadResult,
  options: {
    filenameMode: FilenameMode;
    appendTimestamp?: boolean;
    suffix?: string;
    date?: Date;
  }
): string {
  const { filenameMode, appendTimestamp = false, suffix = '', date } = options;
  const timestampPart = appendTimestamp ? `_${formatFilenameTimestamp(date)}` : '';

  if (filenameMode === 'title' && media.title) {
    const sanitizedTitle = sanitizeFilenameSegment(media.title, '', 48);
    if (sanitizedTitle) {
      return `zonesaveall_${sanitizedTitle}${suffix}${timestampPart}`;
    }
  }

  const safeUser = (media.author.uniqueId || 'user').replace(/[^\p{L}\p{N}_-]/gu, '').slice(0, 24) || 'user';
  const safeId = (media.id || 'media').replace(/[^\p{L}\p{N}_-]/gu, '').slice(0, 24) || 'media';
  return `zonesaveall_${media.platform}${suffix}_${safeUser}_${safeId}${timestampPart}`;
}
