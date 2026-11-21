import { useEffect, useState } from 'react';
import { Check, FolderOpen, Link2, Star, Trash2 } from 'lucide-react';
import { COLLECTION_FOLDERS, type CollectionFolder } from '../contexts/AuthContext';
import type { SocialPlatform } from '../types/media';
import { cleanSocialUrlForShare, getPlatformMeta, PlatformLogo } from './PlatformLogo';

export interface HistoryCollectionCardItem {
  id: string;
  platform: SocialPlatform;
  url?: string;
  title: string;
  authorName: string;
  cover: string;
  isFavorite?: boolean;
  collectionFolder?: CollectionFolder;
}

interface HistoryCollectionCardProps {
  item: HistoryCollectionCardItem;
  onSelect: () => void;
  onToggleFavorite?: () => void;
  onChangeFolder?: (folder: CollectionFolder) => void;
  onRemove?: () => void;
  showFavoriteButton?: boolean;
  showFolderSelect?: boolean;
  folderLabel?: string;
}

function buildDirectAccessShareUrl(item: HistoryCollectionCardItem): string {
  const origin =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? window.location.origin
      : 'https://zonesaveall.vercel.app';
  const cleanedSource = item.url ? cleanSocialUrlForShare(item.url) : '';
  const params = new URLSearchParams();
  if (cleanedSource) {
    params.set('url', cleanedSource);
  }
  params.set('entry', item.id);
  return `${origin}/?${params.toString()}`;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for restricted contexts
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function HistoryCollectionCard({
  item,
  onSelect,
  onToggleFavorite,
  onChangeFolder,
  onRemove,
  showFavoriteButton = true,
  showFolderSelect = true,
  folderLabel = 'Koleksi:',
}: HistoryCollectionCardProps) {
  const [coverError, setCoverError] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const meta = getPlatformMeta(item.platform);
  const folder = item.collectionFolder || 'Umum';
  const hasValidCover = Boolean(item.cover && !coverError);

  useEffect(() => {
    setCoverError(false);
    setCopiedLink(false);
  }, [item.cover, item.id]);

  const handleCopyShareLink = async () => {
    const shareUrl = buildDirectAccessShareUrl(item);
    const ok = await copyTextToClipboard(shareUrl);
    if (ok) {
      setCopiedLink(true);
      window.setTimeout(() => {
        setCopiedLink(false);
      }, 2200);
    }
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70 transition-all duration-200 hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-md">
      {/* Consistent 16:10 thumbnail frame with blurred ambient fill + uncropped foreground */}
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-slate-900">
        <button
          type="button"
          onClick={onSelect}
          aria-label={`Buka ulang ${item.title || meta.shortName} oleh ${item.authorName}`}
          className="relative block h-full w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-500"
        >
          {hasValidCover ? (
            <>
              <img
                src={item.cover}
                alt=""
                aria-hidden="true"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-45 blur-xl saturate-150"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-slate-950/35"
              />
              <img
                src={item.cover}
                alt={item.title ? `${item.authorName} - ${item.title}` : item.authorName}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setCoverError(true)}
                className="relative z-[1] h-full w-full object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 p-3 text-slate-300">
              <PlatformLogo platform={item.platform} className="h-7 w-7 text-slate-300" />
              <span className="text-[11px] font-medium text-slate-400">{meta.shortName}</span>
            </div>
          )}
        </button>

        {/* Top-left platform badge */}
        <span
          className={`pointer-events-none absolute top-2 left-2 z-[2] inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold shadow-sm ${meta.brandBg}`}
        >
          <PlatformLogo platform={item.platform} className="h-3 w-3" />
          <span>{meta.shortName}</span>
        </span>

        {/* Top-right quick actions (Favorite & Optional Remove) */}
        {(showFavoriteButton || onRemove) && (
          <div className="absolute top-2 right-2 z-[2] flex items-center gap-1">
            {showFavoriteButton && onToggleFavorite && (
              <button
                type="button"
                onClick={onToggleFavorite}
                aria-label={item.isFavorite ? 'Hapus dari favorit' : 'Tandai favorit'}
                title={item.isFavorite ? 'Hapus favorit' : 'Pin favorit'}
                className={`inline-flex h-7 w-7 items-center justify-center rounded-md border backdrop-blur-xs transition-colors cursor-pointer ${
                  item.isFavorite
                    ? 'border-amber-400/50 bg-slate-950/75 text-amber-400 hover:bg-slate-900'
                    : 'border-white/15 bg-slate-950/65 text-slate-200 hover:text-amber-400 hover:bg-slate-900'
                }`}
              >
                <Star
                  className={`h-3.5 w-3.5 ${item.isFavorite ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
              </button>
            )}
            {onRemove && (
              <button
                type="button"
                onClick={onRemove}
                aria-label={`Hapus ${item.title} dari cloud`}
                title="Hapus dari cloud"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-slate-950/65 text-slate-200 backdrop-blur-xs hover:text-red-400 hover:bg-slate-900 transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Consistent card body with fixed 2-line title slot & aligned bottom footer */}
      <div className="flex flex-1 flex-col justify-between gap-2.5 p-3">
        <button
          type="button"
          onClick={onSelect}
          className="min-w-0 flex-1 text-left cursor-pointer focus-visible:outline-none"
        >
          <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
            {item.authorName || meta.name}
          </p>
          <p className="mt-0.5 text-xs leading-4 text-slate-600 dark:text-slate-400 line-clamp-2 min-h-[2rem]">
            {item.title || `Media ${meta.shortName}`}
          </p>
        </button>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 dark:border-slate-800 pt-2">
          {showFolderSelect && onChangeFolder ? (
            <div className="inline-flex items-center gap-1.5 min-w-0">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <FolderOpen className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">{folderLabel}</span>
              </span>
              <select
                value={folder}
                aria-label={`Folder untuk ${item.title}`}
                onChange={(e) => onChangeFolder(e.target.value as CollectionFolder)}
                className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 focus:border-blue-500 focus:outline-none cursor-pointer"
              >
                {COLLECTION_FOLDERS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {meta.shortName}
            </span>
          )}

          <button
            type="button"
            onClick={() => void handleCopyShareLink()}
            aria-label={`Salin tautan akses langsung untuk ${item.title || meta.shortName}`}
            title="Salin tautan akses langsung untuk unduhan ini"
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer shrink-0 ${
              copiedLink
                ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-400 dark:hover:border-blue-600 hover:text-blue-700 dark:hover:text-blue-300'
            }`}
          >
            {copiedLink ? (
              <>
                <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Tersalin</span>
              </>
            ) : (
              <>
                <Link2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Salin Link</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
