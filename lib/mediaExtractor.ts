import { createDecipheriv } from 'crypto';

export type SocialPlatform =
  | 'tiktok'
  | 'instagram'
  | 'facebook'
  | 'youtube'
  | 'twitter'
  | 'pinterest'
  | 'threads'
  | 'capcut';

export interface MediaQualityOption {
  id: string;
  label: string;
  resolution: string;
  url: string;
  size?: number;
  isHd?: boolean;
}

export interface ExtractedMediaResult {
  platform: SocialPlatform;
  id: string;
  title: string;
  cover: string;
  play: string;
  hdplay: string;
  music: string;
  sdLabel?: string;
  hdLabel?: string;
  qualityOptions?: MediaQualityOption[];
  image?: string;
  mediaItems?: Array<{
    type: 'video' | 'image';
    url: string;
    thumbnail?: string;
  }>;
  duration: number;
  size: number;
  hdSize: number;
  stats: {
    likes?: number;
    comments?: number;
    shares?: number;
    views?: number;
  };
  author: {
    nickname: string;
    uniqueId: string;
    avatar: string;
  };
}

const BTCH_HEADERS = {
  'Content-Type': 'application/json',
  'User-Agent': 'btch/6.4.0',
  'X-Client-Version': '6.4.0',
};

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

const MOBILE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

export function normalizeUserLink(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (!/^https?:\/\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

export function detectPlatform(url: string): SocialPlatform | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    if (host === 'tiktok.com' || host.endsWith('.tiktok.com') || host === 'tikwm.com') {
      return 'tiktok';
    }
    if (host === 'instagram.com' || host.endsWith('.instagram.com') || host === 'instagr.am') {
      return 'instagram';
    }
    if (
      host === 'facebook.com' ||
      host.endsWith('.facebook.com') ||
      host === 'fb.watch' ||
      host === 'fb.com'
    ) {
      return 'facebook';
    }
    if (host === 'youtube.com' || host.endsWith('.youtube.com') || host === 'youtu.be') {
      return 'youtube';
    }
    if (
      host === 'x.com' ||
      host.endsWith('.x.com') ||
      host === 'twitter.com' ||
      host.endsWith('.twitter.com')
    ) {
      return 'twitter';
    }
    if (
      host === 'pinterest.com' ||
      host.endsWith('.pinterest.com') ||
      host === 'pin.it' ||
      host === 'id.pinterest.com'
    ) {
      return 'pinterest';
    }
    if (
      host === 'threads.net' ||
      host.endsWith('.threads.net') ||
      host === 'threads.com' ||
      host.endsWith('.threads.com')
    ) {
      return 'threads';
    }
    if (
      host === 'capcut.com' ||
      host.endsWith('.capcut.com') ||
      host === 'capcut.net' ||
      host.endsWith('.capcut.net')
    ) {
      return 'capcut';
    }
    return null;
  } catch {
    return null;
  }
}

export function isAllowedMediaDownloadUrl(input: string): boolean {
  try {
    const parsed = new URL(input);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    return (
      host.endsWith('tikwm.com') ||
      host.endsWith('tiktokcdn.com') ||
      host.endsWith('tiktokcdn-us.com') ||
      host.endsWith('tiktokv.com') ||
      host.endsWith('tiktok.com') ||
      host.endsWith('byteoversea.com') ||
      host.endsWith('muscdn.com') ||
      host.endsWith('ibytedtos.com') ||
      host.endsWith('ttwstatic.com') ||
      host.endsWith('akamaized.net') ||
      host.endsWith('rapidcdn.app') ||
      host.endsWith('snapcdn.app') ||
      host.endsWith('savetube.vip') ||
      host.endsWith('cdninstagram.com') ||
      host.endsWith('fbcdn.net') ||
      host.endsWith('fbsbx.com') ||
      host.endsWith('twimg.com') ||
      host.endsWith('pinimg.com') ||
      host.endsWith('googlevideo.com') ||
      host.endsWith('ytimg.com') ||
      host.endsWith('ggpht.com') ||
      host.endsWith('tikcdn.io') ||
      host.endsWith('capcut.com') ||
      host.endsWith('capcutcdn.com') ||
      host.endsWith('capcutvod.com') ||
      host.endsWith('bytevod.com') ||
      host.endsWith('byteintl.com') ||
      host.endsWith('threads.net') ||
      host.endsWith('threads.com') ||
      host.includes('tiktokcdn') ||
      host.includes('capcut') ||
      host.endsWith('tioo.eu.org')
    );
  } catch {
    return false;
  }
}

export function resolveDownloadReferer(mediaUrl: string): string | null {
  try {
    const host = new URL(mediaUrl).hostname.toLowerCase();
    if (
      host.endsWith('tikwm.com') ||
      host.includes('tiktokcdn') ||
      host.endsWith('tiktokv.com') ||
      host.endsWith('tiktok.com') ||
      host.endsWith('byteoversea.com') ||
      host.endsWith('muscdn.com') ||
      host.endsWith('ibytedtos.com') ||
      host.endsWith('ttwstatic.com')
    ) {
      return 'https://www.tikwm.com/';
    }
    if (host.endsWith('pinimg.com')) {
      return 'https://www.pinterest.com/';
    }
    if (host.endsWith('cdninstagram.com')) {
      return 'https://www.instagram.com/';
    }
    if (host.endsWith('fbcdn.net') || host.endsWith('fbsbx.com')) {
      return 'https://www.facebook.com/';
    }
    return null;
  } catch {
    return null;
  }
}

function normalizeTikWmUrl(rawUrl: string | undefined | null): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) return rawUrl;
  if (rawUrl.startsWith('//')) return `https:${rawUrl}`;
  if (rawUrl.startsWith('/')) return `https://www.tikwm.com${rawUrl}`;
  return `https://www.tikwm.com/${rawUrl}`;
}

function unescapeJsonString(raw: string): string {
  try {
    return JSON.parse(`"${raw}"`) as string;
  } catch {
    return raw.replace(/\\\//g, '/').replace(/\\u0026/g, '&');
  }
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function extractJwtTokenMetadata(rawUrl: string): { url?: string; filename?: string } | null {
  try {
    const parsed = new URL(rawUrl);
    const token = parsed.searchParams.get('token');
    if (!token || !token.includes('.')) return null;
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const jsonText = Buffer.from(padded, 'base64').toString('utf8');
    const payload = JSON.parse(jsonText) as { url?: string; filename?: string };
    return payload;
  } catch {
    return null;
  }
}

function isImageMediaUrl(rawUrl: string, hintType?: string, hintLabel?: string): boolean {
  if (!rawUrl) return false;
  if (hintType === 'image' || hintType === 'photo') return true;
  if (hintType === 'video') return false;

  const jwtMeta = extractJwtTokenMetadata(rawUrl);
  const checkStr = `${rawUrl} ${jwtMeta?.url || ''} ${jwtMeta?.filename || ''} ${hintLabel || ''}`;

  if (/\.(mp4|mov|webm|m4v)(\?|$|&|#)/i.test(checkStr)) return false;
  if (/\.mp4/i.test(jwtMeta?.url || '') || /\.mp4/i.test(jwtMeta?.filename || '')) return false;
  if (/\.(jpe?g|png|webp|avif|heic)(\?|$|&|#)/i.test(checkStr)) return true;
  if (/stype=image|\/t51\.\d+-15\/|download\s*(?:photo|image|foto|gambar)/i.test(checkStr)) {
    return true;
  }
  return false;
}

function decodeSnapSavePayload(raw: string): string {
  const m = raw.match(/\}\("([^"]+)",\s*(\d+),\s*"([^"]+)",\s*(\d+),\s*(\d+),\s*(\d+)\)\)/);
  if (!m) return raw;
  const [, h, , n, tStr, eStr] = m;
  const t = Number(tStr);
  const e = Number(eStr);
  const charset = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ+/';

  const baseToDec = (d: string, fromBase: number, toBase: number): string => {
    const g = charset.split('');
    const hSet = g.slice(0, fromBase);
    const iSet = g.slice(0, toBase);
    let j = d
      .split('')
      .reverse()
      .reduce((a, b, c) => {
        const idx = hSet.indexOf(b);
        return idx !== -1 ? a + idx * Math.pow(fromBase, c) : a;
      }, 0);
    let k = '';
    while (j > 0) {
      k = iSet[j % toBase] + k;
      j = (j - (j % toBase)) / toBase;
    }
    return k || '0';
  };

  let decoded = '';
  for (let i = 0; i < h.length; i++) {
    let s = '';
    while (i < h.length && h[i] !== n[e]) {
      s += h[i];
      i++;
    }
    for (let j = 0; j < n.length; j++) {
      s = s.split(n[j]).join(String(j));
    }
    decoded += String.fromCharCode(Number(baseToDec(s, e, 10)) - t);
  }
  try {
    return decodeURIComponent(escape(decoded));
  } catch {
    return decoded;
  }
}

interface ParsedThirdPartyMedia {
  videos: Array<{ url: string; label: string; isHd: boolean }>;
  images: string[];
  thumbnail: string;
}

function parseDownloaderHtmlLinks(htmlInput: string): ParsedThirdPartyMedia {
  const html = htmlInput
    .replace(/\\"/g, '"')
    .replace(/\\\//g, '/')
    .replace(/\\r\\n|\\n|\\t/g, ' ');

  const videos: Array<{ url: string; label: string; isHd: boolean }> = [];
  const images: string[] = [];
  const seenUrls = new Set<string>();
  let thumbnail = '';

  const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  let imgMatch: RegExpExecArray | null;
  while ((imgMatch = imgRegex.exec(html)) !== null) {
    const src = decodeHtmlEntities(imgMatch[1]);
    if (
      src.startsWith('http') &&
      !src.includes('token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiIi') &&
      !/\/(icons?|logo|favicon|avatar)/i.test(src)
    ) {
      if (!thumbnail) thumbnail = src;
    }
  }

  const anchorRegex = /<a[^>]+href=["'](https?:\/\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = anchorRegex.exec(html)) !== null) {
    const rawHref = decodeHtmlEntities(match[1]);
    const labelText = decodeHtmlEntities(match[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
    if (!rawHref.startsWith('http')) continue;
    if (
      rawHref.includes('snapsave.app/#') ||
      rawHref.includes('fdownload.app/#') ||
      rawHref.includes('play.google.com') ||
      rawHref.includes('apps.apple.com')
    ) {
      continue;
    }

    const jwtMeta = extractJwtTokenMetadata(rawHref);
    const resolvedForCheck = jwtMeta?.url || rawHref;
    const isAllowed = isAllowedMediaDownloadUrl(rawHref) || isAllowedMediaDownloadUrl(resolvedForCheck);
    if (!isAllowed) continue;

    if (seenUrls.has(rawHref)) continue;
    seenUrls.add(rawHref);

    if (isImageMediaUrl(rawHref, undefined, labelText)) {
      images.push(rawHref);
    } else if (!/mp3|audio/i.test(labelText)) {
      const jwtUrl = jwtMeta?.url || '';
      const jwtName = jwtMeta?.filename || '';
      const combinedMeta = `${rawHref} ${jwtUrl} ${jwtName} ${labelText}`;
      const isExplicitVideo =
        /\.(mp4|mov|webm|m4v)(\?|$|&|#)/i.test(combinedMeta) ||
        /\b(video|mp4|1080p?|720p?|480p?|360p?|hd\s*video|sd\s*video)\b/i.test(labelText);

      if (!isExplicitVideo && /fbcdn\.net|cdninstagram\.com|scontent/i.test(resolvedForCheck)) {
        images.push(rawHref);
      } else {
        const isHd = /hd|1080|720/i.test(combinedMeta);
        const label = /1080/i.test(labelText)
          ? '1080p Full HD'
          : /720|hd/i.test(labelText)
            ? '720p HD'
            : /480/i.test(labelText)
              ? '480p SD'
              : /360|sd/i.test(labelText)
                ? '360p SD'
                : isHd
                  ? '720p HD'
                  : 'Kualitas Standar';
        videos.push({ url: rawHref, label, isHd });
      }
    }
  }

  return { videos, images, thumbnail };
}

async function querySnapSave(targetUrl: string): Promise<ParsedThirdPartyMedia | null> {
  try {
    const res = await fetch('https://snapsave.app/action.php?lang=en', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': BROWSER_UA,
        Origin: 'https://snapsave.app',
        Referer: 'https://snapsave.app/',
      },
      body: `url=${encodeURIComponent(targetUrl)}`,
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const raw = await res.text();
    const decoded = decodeSnapSavePayload(raw);
    const parsed = parseDownloaderHtmlLinks(decoded);
    if (parsed.videos.length === 0 && parsed.images.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function queryFDownload(targetUrl: string): Promise<ParsedThirdPartyMedia | null> {
  try {
    const res = await fetch('https://fdownload.app/api/ajaxSearch', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'User-Agent': BROWSER_UA,
        'X-Requested-With': 'XMLHttpRequest',
        Origin: 'https://fdownload.app',
        Referer: 'https://fdownload.app/',
      },
      body: `q=${encodeURIComponent(targetUrl)}&lang=en&v=v2`,
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { status?: string; data?: string };
    if (json.status !== 'ok' || !json.data) return null;
    const parsed = parseDownloaderHtmlLinks(json.data);
    if (parsed.videos.length === 0 && parsed.images.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function extractTikTok(url: string): Promise<ExtractedMediaResult> {
  const apiUrl = `https://tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`;
  const upstream = await fetch(apiUrl, {
    signal: AbortSignal.timeout(15000),
    headers: { Accept: 'application/json', 'User-Agent': BROWSER_UA },
  });

  if (!upstream.ok) {
    throw new Error('Layanan TikTok sedang sibuk. Silakan coba lagi.');
  }

  const payload = (await upstream.json()) as {
    code?: number;
    msg?: string;
    data?: {
      id?: string;
      title?: string;
      cover?: string;
      origin_cover?: string;
      play?: string;
      hdplay?: string;
      music?: string;
      images?: string[];
      duration?: number;
      size?: number;
      hd_size?: number;
      digg_count?: number;
      comment_count?: number;
      share_count?: number;
      play_count?: number;
      music_info?: { play?: string };
      author?: { unique_id?: string; nickname?: string; avatar?: string };
    };
  };

  if (payload.code !== 0 || !payload.data) {
    throw new Error(
      payload.msg || 'Video atau foto TikTok tidak ditemukan atau bersifat privat.'
    );
  }

  const d = payload.data;
  const images = Array.isArray(d.images)
    ? d.images.map((img) => normalizeTikWmUrl(img)).filter(Boolean)
    : [];
  const rawPlayUrl = normalizeTikWmUrl(d.play);
  const rawHdPlayUrl = normalizeTikWmUrl(d.hdplay);
  const isAudioStreamUrl = (candidate: string) =>
    /\.mp3(\?|$)|mime_type=audio_mpeg|ies-music/i.test(candidate);
  const isPhotoPost = images.length > 0 || /\/photo\/\d+/i.test(url);

  const playUrl = !isPhotoPost && rawPlayUrl && !isAudioStreamUrl(rawPlayUrl) ? rawPlayUrl : '';
  const hdPlayUrl =
    !isPhotoPost && rawHdPlayUrl && !isAudioStreamUrl(rawHdPlayUrl)
      ? rawHdPlayUrl
      : playUrl;
  const musicUrl =
    normalizeTikWmUrl(d.music || d.music_info?.play) ||
    (isAudioStreamUrl(rawPlayUrl) ? rawPlayUrl : '') ||
    (isAudioStreamUrl(rawHdPlayUrl) ? rawHdPlayUrl : '');

  const qualityOptions: MediaQualityOption[] = [];
  if (hdPlayUrl && hdPlayUrl !== playUrl) {
    qualityOptions.push({
      id: '1080p',
      label: '1080p Full HD',
      resolution: '1080p',
      url: hdPlayUrl,
      size: d.hd_size || 0,
      isHd: true,
    });
  }
  if (playUrl) {
    qualityOptions.push({
      id: '720p',
      label: hdPlayUrl !== playUrl ? '720p Standar' : 'Kualitas Asli',
      resolution: hdPlayUrl !== playUrl ? '720p' : 'HD',
      url: playUrl,
      size: d.size || 0,
      isHd: hdPlayUrl === playUrl,
    });
  }

  const mediaItems =
    images.length > 0
      ? images.map((img) => ({
          type: 'image' as const,
          url: img,
          thumbnail: img,
        }))
      : undefined;

  return {
    platform: 'tiktok',
    id: d.id || String(Date.now()),
    title: d.title || (images.length > 0 ? 'Slide Foto TikTok' : 'Video TikTok'),
    cover: normalizeTikWmUrl(d.cover || d.origin_cover) || images[0] || '',
    play: playUrl ? hdPlayUrl : '',
    hdplay: hdPlayUrl,
    music: musicUrl,
    sdLabel:
      images.length > 0
        ? 'Foto 100% HD (No Watermark)'
        : hdPlayUrl !== playUrl
          ? '720p Tanpa Watermark'
          : 'HD Tanpa Watermark',
    hdLabel:
      images.length > 0
        ? 'Slide Foto 100% HD'
        : d.hdplay && hdPlayUrl
          ? '1080p Full HD (No Watermark)'
          : 'HD Tanpa Watermark',
    qualityOptions: qualityOptions.length > 0 ? qualityOptions : undefined,
    image: images[0] || undefined,
    mediaItems,
    duration: images.length > 0 ? 0 : d.duration || 0,
    size: images.length > 0 ? 0 : d.hd_size || d.size || 0,
    hdSize: images.length > 0 ? 0 : d.hd_size || d.size || 0,
    stats: {
      likes: d.digg_count ?? 0,
      comments: d.comment_count ?? 0,
      shares: d.share_count ?? 0,
      views: d.play_count ?? 0,
    },
    author: {
      nickname: d.author?.nickname || 'Kreator TikTok',
      uniqueId: d.author?.unique_id || 'tiktok',
      avatar: normalizeTikWmUrl(d.author?.avatar),
    },
  };
}

async function extractInstagram(url: string): Promise<ExtractedMediaResult> {
  const shortcodeMatch = url.match(/instagram\.com\/(?:p|reel|reels|tv|share)\/([^/?#]+)/i);
  const igId = shortcodeMatch?.[1] || String(Date.now());

  try {
    const endpoint = `https://backend1.tioo.eu.org/igdl?url=${encodeURIComponent(url)}`;
    const res = await fetch(endpoint, {
      headers: BTCH_HEADERS,
      signal: AbortSignal.timeout(18000),
    });

    if (res.ok) {
      const raw = await res.json();
      if (Array.isArray(raw) && raw.length > 0) {
        const items = raw
          .filter(
            (item) =>
              item && (typeof item.nowm === 'string' || typeof item.url === 'string')
          )
          .map((item) => {
            const mediaUrl = String(item.nowm || item.hd || item.url || '');
            const hintType = typeof item.type === 'string' ? item.type : undefined;
            const isImg = isImageMediaUrl(mediaUrl, hintType);
            return {
              type: (isImg ? 'image' : 'video') as 'video' | 'image',
              url: mediaUrl,
              thumbnail: typeof item.thumbnail === 'string' ? item.thumbnail : '',
            };
          })
          .filter((item) => Boolean(item.url));

        if (items.length > 0) {
          const firstVideo = items.find((i) => i.type === 'video');
          const firstImage = items.find((i) => i.type === 'image');
          const first = items[0];

          return {
            platform: 'instagram',
            id: igId,
            title: firstVideo ? 'Postingan / Reels Instagram' : 'Foto Instagram HD',
            cover: first.thumbnail || firstImage?.url || '',
            play: firstVideo?.url || '',
            hdplay: firstVideo?.url || '',
            music: '',
            sdLabel: firstVideo ? '1080p HD (No Watermark)' : 'Foto HD Asli',
            hdLabel: firstVideo ? 'Kualitas Asli HD (No Watermark)' : 'Foto Kualitas Asli',
            qualityOptions: firstVideo?.url
              ? [
                  {
                    id: '1080p',
                    label: '1080p Full HD (No Watermark)',
                    resolution: '1080p HD',
                    url: firstVideo.url,
                    isHd: true,
                  },
                ]
              : undefined,
            image: firstImage?.url || '',
            mediaItems: items,
            duration: 0,
            size: 0,
            hdSize: 0,
            stats: {},
            author: {
              nickname: 'Kreator Instagram',
              uniqueId: 'instagram',
              avatar: '',
            },
          };
        }
      }
    }
  } catch {
    // Fallback to SnapSave below
  }

  const snap = await querySnapSave(url);
  if (snap && (snap.videos.length > 0 || snap.images.length > 0)) {
    const items = [
      ...snap.videos.map((v) => ({
        type: 'video' as const,
        url: v.url,
        thumbnail: snap.thumbnail,
      })),
      ...snap.images.map((img) => ({
        type: 'image' as const,
        url: img,
        thumbnail: img,
      })),
    ];
    const firstVideo = snap.videos[0];
    const firstImage = snap.images[0];

    return {
      platform: 'instagram',
      id: igId,
      title: firstVideo ? 'Postingan / Reels Instagram' : 'Foto Instagram HD',
      cover: snap.thumbnail || firstImage || '',
      play: firstVideo?.url || '',
      hdplay: firstVideo?.url || '',
      music: '',
      sdLabel: firstVideo ? '1080p HD (No Watermark)' : 'Foto HD Asli',
      hdLabel: firstVideo ? 'Kualitas Asli HD (No Watermark)' : 'Foto Kualitas Asli',
      qualityOptions: firstVideo
        ? snap.videos.map((v, idx) => ({
            id: idx === 0 ? '1080p' : `v${idx}`,
            label: v.label,
            resolution: v.isHd ? '1080p HD' : 'SD',
            url: v.url,
            isHd: v.isHd,
          }))
        : undefined,
      image: firstImage || '',
      mediaItems: items.length > 1 ? items : undefined,
      duration: 0,
      size: 0,
      hdSize: 0,
      stats: {},
      author: {
        nickname: 'Kreator Instagram',
        uniqueId: 'instagram',
        avatar: '',
      },
    };
  }

  throw new Error(
    'Media Instagram tidak ditemukan. Pastikan tautan Reels, video, atau foto bersifat publik.'
  );
}

function isLikelyFacebookPhotoAsset(rawUrl: string): boolean {
  if (!rawUrl || !rawUrl.startsWith('http')) return false;
  if (!/fbcdn\.net|fbsbx\.com/i.test(rawUrl)) return false;
  if (
    /static\.xx\.fbcdn|rsrc\.php|emoji|safe_image\.php|\/p\d{2}x\d{2}\/|\/s\d{2}x\d{2}\/|\/cp0\/|1x1\.gif|_s\.png/i.test(
      rawUrl
    )
  ) {
    return false;
  }
  return /\.(jpe?g|png|webp)(\?|$|&)/i.test(rawUrl) || /scontent/i.test(rawUrl);
}

function extractFacebookMediaFromHtml(html: string, url: string): ExtractedMediaResult | null {
  const hdMatch =
    html.match(/"browser_native_hd_url":"([^"]+)"/) ||
    html.match(/"playable_url_quality_hd":"([^"]+)"/);
  const sdMatch =
    html.match(/"browser_native_sd_url":"([^"]+)"/) ||
    html.match(/"playable_url":"([^"]+)"/);

  const hdUrl = hdMatch ? unescapeJsonString(hdMatch[1]) : '';
  const sdUrl = sdMatch ? unescapeJsonString(sdMatch[1]) : '';

  const photoCandidates: string[] = [];
  const pushPhoto = (candidate: string) => {
    const clean = decodeHtmlEntities(unescapeJsonString(candidate));
    if (isLikelyFacebookPhotoAsset(clean) && !photoCandidates.includes(clean)) {
      photoCandidates.push(clean);
    }
  };

  for (const m of html.matchAll(
    /"(?:viewer_image|photo_image|full_size_image|image)":\{"uri":"([^"]+)"/g
  )) {
    pushPhoto(m[1]);
  }
  const ogImgMatch =
    html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
  if (ogImgMatch) {
    pushPhoto(ogImgMatch[1]);
  }
  for (const m of html.matchAll(
    /https?:\\?\/\\?\/scontent[^"'\s\\<>]+fbcdn\.net[^"'\s\\<>]+/gi
  )) {
    pushPhoto(m[0]);
  }

  const titleMatch =
    html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']*)["']/i) ||
    html.match(/<title>([^<]*)<\/title>/i);
  const rawTitle = titleMatch ? decodeHtmlEntities(titleMatch[1]).trim() : '';
  const cleanTitle =
    rawTitle && !/^(log in|masuk|facebook)$/i.test(rawTitle) ? rawTitle : '';

  const videoIdMatch = url.match(/(?:v=|videos\/|reel\/|fbid=|posts\/|pcb\.)(\d+)/);
  const fbId = videoIdMatch?.[1] || String(Date.now());

  if (hdUrl || sdUrl) {
    const fbQualities: MediaQualityOption[] = [];
    if (hdUrl) {
      fbQualities.push({
        id: '720p',
        label: '720p / 1080p HD',
        resolution: '720p HD',
        url: hdUrl,
        isHd: true,
      });
    }
    if (sdUrl && sdUrl !== hdUrl) {
      fbQualities.push({
        id: '480p',
        label: '480p Standar (SD)',
        resolution: '480p',
        url: sdUrl,
        isHd: false,
      });
    }

    return {
      platform: 'facebook',
      id: fbId,
      title: cleanTitle || 'Video Facebook',
      cover: photoCandidates[0] || '',
      play: hdUrl || sdUrl,
      hdplay: hdUrl || sdUrl,
      music: '',
      sdLabel: hdUrl ? 'HD 720p/1080p (No Watermark)' : 'HD',
      hdLabel: hdUrl ? '1080p / 720p HD (No Watermark)' : 'Kualitas Terbaik HD',
      qualityOptions: fbQualities,
      duration: 0,
      size: 0,
      hdSize: 0,
      stats: {},
      author: {
        nickname: 'Kreator Facebook',
        uniqueId: 'facebook',
        avatar: '',
      },
    };
  }

  if (photoCandidates.length > 0) {
    const mediaItems =
      photoCandidates.length > 1
        ? photoCandidates.slice(0, 15).map((img) => ({
            type: 'image' as const,
            url: img,
            thumbnail: img,
          }))
        : undefined;

    return {
      platform: 'facebook',
      id: fbId,
      title: cleanTitle || 'Foto Facebook HD',
      cover: photoCandidates[0],
      play: '',
      hdplay: '',
      music: '',
      sdLabel: 'Foto Kualitas Asli',
      hdLabel: 'Foto HD Asli',
      image: photoCandidates[0],
      mediaItems,
      duration: 0,
      size: 0,
      hdSize: 0,
      stats: {},
      author: {
        nickname: 'Kreator Facebook',
        uniqueId: 'facebook',
        avatar: '',
      },
    };
  }

  return null;
}

async function resolveFacebookShareUrl(url: string): Promise<string> {
  try {
    const parsed = new URL(url);
    if (!/\/share\/|fb\.watch|fb\.com/i.test(parsed.pathname + parsed.hostname)) {
      return url;
    }
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'manual',
      headers: { 'User-Agent': BROWSER_UA },
      signal: AbortSignal.timeout(6000),
    });
    const loc = res.headers.get('location');
    if (loc) {
      const absLoc = loc.startsWith('http') ? loc : new URL(loc, url).toString();
      const locUrl = new URL(absLoc);
      if (locUrl.pathname.startsWith('/login') && locUrl.searchParams.get('next')) {
        return locUrl.searchParams.get('next') || absLoc;
      }
      return absLoc;
    }
    return url;
  } catch {
    return url;
  }
}

async function extractFacebook(url: string): Promise<ExtractedMediaResult> {
  const resolvedUrl = await resolveFacebookShareUrl(url);
  const targetCandidates = [resolvedUrl];
  try {
    const u = new URL(resolvedUrl);
    if (u.hostname.includes('facebook.com')) {
      const mbasic = new URL(resolvedUrl);
      mbasic.hostname = 'mbasic.facebook.com';
      targetCandidates.push(mbasic.toString());
    }
  } catch {
    // ignore URL transform error
  }
  targetCandidates.push(
    `https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(resolvedUrl)}`
  );

  // 1. Direct HTML extraction (videos AND photos)
  for (const candidate of targetCandidates) {
    try {
      const htmlRes = await fetch(candidate, {
        headers: {
          'User-Agent': candidate.includes('mbasic.') ? MOBILE_UA : BROWSER_UA,
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
          'Sec-Fetch-Mode': 'navigate',
        },
        redirect: 'follow',
        signal: AbortSignal.timeout(8000),
      });

      if (htmlRes.ok && !htmlRes.url.includes('/login')) {
        const html = await htmlRes.text();
        const extracted = extractFacebookMediaFromHtml(html, resolvedUrl);
        if (extracted) return extracted;
      }
    } catch {
      // try next HTML candidate
    }
  }

  // 2. Third-party Facebook video & photo extractors (FDownload + SnapSave + btch fbdown)
  const [fdownRes, snapRes] = await Promise.all([
    queryFDownload(resolvedUrl),
    querySnapSave(resolvedUrl),
  ]);

  const combined = fdownRes || snapRes;
  if (combined && (combined.videos.length > 0 || combined.images.length > 0)) {
    const hdVid = combined.videos.find((v) => v.isHd)?.url || combined.videos[0]?.url || '';
    const sdVid =
      combined.videos.find((v) => !v.isHd)?.url ||
      combined.videos[combined.videos.length - 1]?.url ||
      hdVid;

    if (hdVid || sdVid) {
      const fbQualities: MediaQualityOption[] = [];
      combined.videos.forEach((v, idx) => {
        fbQualities.push({
          id: v.isHd ? (idx === 0 ? '720p' : `hd_${idx}`) : `sd_${idx}`,
          label: `${v.label} (No Watermark)`,
          resolution: v.isHd ? '720p HD' : '360p SD',
          url: v.url,
          isHd: v.isHd,
        });
      });

      return {
        platform: 'facebook',
        id: String(Date.now()),
        title: 'Video Facebook',
        cover: combined.thumbnail || combined.images[0] || '',
        play: hdVid || sdVid,
        hdplay: hdVid || sdVid,
        music: '',
        sdLabel: 'HD 720p/1080p (No Watermark)',
        hdLabel: '1080p / 720p HD (No Watermark)',
        qualityOptions: fbQualities.length > 0 ? fbQualities : undefined,
        image: combined.images.length > 1 ? combined.images[0] : undefined,
        duration: 0,
        size: 0,
        hdSize: 0,
        stats: {},
        author: {
          nickname: 'Kreator Facebook',
          uniqueId: 'facebook',
          avatar: '',
        },
      };
    }

    if (combined.images.length > 0) {
      return {
        platform: 'facebook',
        id: String(Date.now()),
        title: 'Foto Facebook HD',
        cover: combined.thumbnail || combined.images[0],
        play: '',
        hdplay: '',
        music: '',
        sdLabel: 'Foto Kualitas Asli',
        hdLabel: 'Foto HD Asli',
        image: combined.images[0],
        mediaItems:
          combined.images.length > 1
            ? combined.images.map((img) => ({
                type: 'image' as const,
                url: img,
                thumbnail: img,
              }))
            : undefined,
        duration: 0,
        size: 0,
        hdSize: 0,
        stats: {},
        author: {
          nickname: 'Kreator Facebook',
          uniqueId: 'facebook',
          avatar: '',
        },
      };
    }
  }

  // 3. Fallback: btch fbdown for videos
  try {
    const fallbackRes = await fetch(
      `https://backend1.tioo.eu.org/fbdown?url=${encodeURIComponent(resolvedUrl)}`,
      {
        headers: BTCH_HEADERS,
        signal: AbortSignal.timeout(12000),
      }
    );

    if (fallbackRes.ok) {
      const fbData = (await fallbackRes.json()) as {
        status?: boolean;
        Normal_video?: string;
        HD?: string;
      };

      if (fbData.Normal_video || fbData.HD) {
        const fbFallbackQualities: MediaQualityOption[] = [];
        if (fbData.HD) {
          fbFallbackQualities.push({
            id: '720p',
            label: '720p / 1080p HD (No Watermark)',
            resolution: '720p HD',
            url: fbData.HD,
            isHd: true,
          });
        }
        if (fbData.Normal_video && fbData.Normal_video !== fbData.HD) {
          fbFallbackQualities.push({
            id: '480p',
            label: '480p Standar (SD)',
            resolution: '480p',
            url: fbData.Normal_video,
            isHd: false,
          });
        }

        return {
          platform: 'facebook',
          id: String(Date.now()),
          title: 'Video Facebook',
          cover: '',
          play: fbData.HD || fbData.Normal_video || '',
          hdplay: fbData.HD || fbData.Normal_video || '',
          music: '',
          sdLabel: fbData.HD ? 'HD 720p/1080p (No Watermark)' : 'HD',
          hdLabel: fbData.HD ? '1080p / 720p HD (No Watermark)' : 'Kualitas Terbaik HD',
          qualityOptions: fbFallbackQualities,
          duration: 0,
          size: 0,
          hdSize: 0,
          stats: {},
          author: {
            nickname: 'Kreator Facebook',
            uniqueId: 'facebook',
            avatar: '',
          },
        };
      }
    }
  } catch {
    // throw friendly error below
  }

  throw new Error(
    'Foto atau video Facebook tidak dapat diambil. Pastikan postingan diatur ke "Publik" (bukan Teman saja / Grup Privat / Stories terkunci) lalu salin tautan postingan asli.'
  );
}

function getYouTubeId(url: string): string | null {
  const regex =
    /(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
}

function decodeSaveTubeData(enc: string): {
  title?: string;
  duration?: number;
  thumbnail?: string;
  key: string;
} {
  const secretKey = 'C5D58EF67A7584E4A29F6C35BBC4EB12';
  const data = Buffer.from(enc, 'base64');
  const iv = data.subarray(0, 16);
  const content = data.subarray(16);
  const key = Buffer.from(secretKey, 'hex');
  const decipher = createDecipheriv('aes-128-cbc', key, iv);
  const decrypted = Buffer.concat([decipher.update(content), decipher.final()]);
  return JSON.parse(decrypted.toString('utf8'));
}

async function requestSaveTubeDownload(
  cdn: string,
  key: string,
  downloadType: 'video' | 'audio',
  quality: string
): Promise<string> {
  const res = await fetch(`https://${cdn}/download`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': BROWSER_UA,
      Referer: 'https://save-tube.com/',
    },
    body: JSON.stringify({ downloadType, quality, key }),
    signal: AbortSignal.timeout(14000),
  });
  if (!res.ok) return '';
  const json = (await res.json()) as { data?: { downloadUrl?: string } };
  return json?.data?.downloadUrl || '';
}

async function extractYouTube(url: string): Promise<ExtractedMediaResult> {
  const videoId = getYouTubeId(url);
  if (!videoId) {
    throw new Error('Tautan YouTube tidak valid.');
  }

  const canonicalUrl = `https://www.youtube.com/watch?v=${videoId}`;

  const cdnRes = await fetch('https://media.savetube.vip/api/random-cdn', {
    signal: AbortSignal.timeout(8000),
  });
  if (!cdnRes.ok) {
    throw new Error('Server konversi YouTube sedang sibuk. Coba sesaat lagi.');
  }
  const { cdn } = (await cdnRes.json()) as { cdn: string };

  const infoRes = await fetch(`https://${cdn}/v2/info`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': BROWSER_UA,
      Referer: 'https://save-tube.com/',
    },
    body: JSON.stringify({ url: canonicalUrl }),
    signal: AbortSignal.timeout(12000),
  });

  if (!infoRes.ok) {
    throw new Error('Gagal membaca informasi video YouTube.');
  }

  const infoPayload = (await infoRes.json()) as { data?: string };
  if (!infoPayload.data) {
    throw new Error('Video YouTube tidak tersedia untuk diunduh.');
  }

  const info = decodeSaveTubeData(infoPayload.data);

  const [hd1080Url, hd720Url, sd480Url, sd360Url, mp3HighUrl, mp3StdUrl] = await Promise.all([
    requestSaveTubeDownload(cdn, info.key, 'video', '1080').catch(() => ''),
    requestSaveTubeDownload(cdn, info.key, 'video', '720').catch(() => ''),
    requestSaveTubeDownload(cdn, info.key, 'video', '480').catch(() => ''),
    requestSaveTubeDownload(cdn, info.key, 'video', '360').catch(() => ''),
    requestSaveTubeDownload(cdn, info.key, 'audio', '320').catch(() => ''),
    requestSaveTubeDownload(cdn, info.key, 'audio', '128').catch(() => ''),
  ]);

  const ytQualities: MediaQualityOption[] = [];
  if (hd1080Url) {
    ytQualities.push({
      id: '1080p',
      label: '1080p Full HD',
      resolution: '1080p',
      url: hd1080Url,
      isHd: true,
    });
  }
  if (hd720Url && hd720Url !== hd1080Url) {
    ytQualities.push({
      id: '720p',
      label: '720p HD',
      resolution: '720p',
      url: hd720Url,
      isHd: true,
    });
  }
  if (sd480Url && sd480Url !== hd720Url && sd480Url !== hd1080Url) {
    ytQualities.push({
      id: '480p',
      label: '480p SD',
      resolution: '480p',
      url: sd480Url,
      isHd: false,
    });
  }
  if (sd360Url && sd360Url !== sd480Url && sd360Url !== hd720Url) {
    ytQualities.push({
      id: '360p',
      label: '360p Hemat Data',
      resolution: '360p',
      url: sd360Url,
      isHd: false,
    });
  }

  const sdUrl = sd480Url || sd360Url || hd720Url || hd1080Url;
  const bestHdUrl = hd1080Url || hd720Url || sd480Url || sd360Url;
  const hdLabel = hd1080Url
    ? '1080p Full HD'
    : hd720Url
      ? '720p HD'
      : sd480Url
        ? '480p SD'
        : '360p';
  const bestMp3Url = mp3HighUrl || mp3StdUrl;

  if (!sdUrl && !bestHdUrl && !bestMp3Url) {
    throw new Error('Gagal menyiapkan tautan unduhan YouTube.');
  }

  let authorName = 'Channel YouTube';
  try {
    const oembed = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(canonicalUrl)}&format=json`,
      { signal: AbortSignal.timeout(4000) }
    );
    if (oembed.ok) {
      const oj = (await oembed.json()) as { author_name?: string };
      if (oj.author_name) authorName = oj.author_name;
    }
  } catch {
    // ignore oembed failure
  }

  return {
    platform: 'youtube',
    id: videoId,
    title: info.title || 'Video YouTube',
    cover: info.thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    play: bestHdUrl,
    hdplay: bestHdUrl,
    music: bestMp3Url,
    sdLabel: hdLabel,
    hdLabel,
    qualityOptions: ytQualities,
    duration: info.duration || 0,
    size: 0,
    hdSize: 0,
    stats: {},
    author: {
      nickname: authorName,
      uniqueId: 'youtube',
      avatar: '',
    },
  };
}

function parseTwitterResolutionTier(url: string): { id: string; resolution: string; label: string; isHd: boolean } {
  const match = url.match(/\/(\d{3,4})x(\d{3,4})\//);
  if (!match) {
    return { id: 'hd', resolution: 'HD', label: 'Kualitas HD', isHd: true };
  }
  const w = Number(match[1]);
  const h = Number(match[2]);
  const longSide = Math.max(w, h);
  const shortSide = Math.min(w, h);
  if (shortSide >= 1080 || longSide >= 1920) {
    return { id: '1080p', resolution: '1080p', label: '1080p Full HD', isHd: true };
  }
  if (shortSide >= 720 || longSide >= 1280) {
    return { id: '720p', resolution: '720p', label: '720p HD', isHd: true };
  }
  if (shortSide >= 480 || longSide >= 850) {
    return { id: '480p', resolution: '480p', label: '480p SD', isHd: false };
  }
  return { id: '360p', resolution: '360p', label: `360p (${w}×${h})`, isHd: false };
}

function parseResolutionFromTwitterUrl(url: string): string {
  return parseTwitterResolutionTier(url).label;
}

function upgradeTwitterPhotoToOrig(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname.includes('twimg.com') && parsed.pathname.includes('/media/')) {
      parsed.searchParams.set('name', 'orig');
      return parsed.toString();
    }
    return rawUrl;
  } catch {
    return rawUrl;
  }
}

async function extractTwitter(url: string): Promise<ExtractedMediaResult> {
  const match = url.match(/(?:x\.com|twitter\.com)\/([^/]+)\/status\/(\d+)/i);
  if (!match) {
    throw new Error('Tautan X / Twitter tidak valid. Gunakan link postingan status.');
  }

  const [, user, statusId] = match;
  const fxRes = await fetch(`https://api.fxtwitter.com/${user}/status/${statusId}`, {
    signal: AbortSignal.timeout(10000),
  });

  if (!fxRes.ok) {
    throw new Error('Postingan X / Twitter tidak ditemukan atau bersifat privat.');
  }

  const fxData = (await fxRes.json()) as {
    code?: number;
    tweet?: {
      id?: string;
      text?: string;
      likes?: number;
      replies?: number;
      retweets?: number;
      views?: number;
      author?: {
        name?: string;
        screen_name?: string;
        avatar_url?: string;
      };
      media?: {
        videos?: Array<{
          url?: string;
          thumbnail_url?: string;
          duration?: number;
          variants?: Array<{ url?: string; bitrate?: number; content_type?: string }>;
        }>;
        photos?: Array<{ url?: string }>;
      };
    };
  };

  const tweet = fxData.tweet;
  if (!tweet) {
    throw new Error('Postingan X / Twitter tidak ditemukan.');
  }

  const videos = tweet.media?.videos || [];
  const firstVideo = videos[0];
  const photoUrls = (tweet.media?.photos || [])
    .map((p) => (p.url ? upgradeTwitterPhotoToOrig(p.url) : ''))
    .filter(Boolean);

  let hdUrl = firstVideo?.url || '';
  const twitterQualities: MediaQualityOption[] = [];

  if (firstVideo?.variants && firstVideo.variants.length > 0) {
    const mp4s = firstVideo.variants
      .filter((v) => v.url && v.content_type === 'video/mp4')
      .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0));
    if (mp4s.length > 0) {
      hdUrl = mp4s[0].url || hdUrl;
      const seenTiers = new Set<string>();
      for (const variant of mp4s) {
        if (!variant.url) continue;
        const tier = parseTwitterResolutionTier(variant.url);
        if (seenTiers.has(tier.id)) continue;
        seenTiers.add(tier.id);
        twitterQualities.push({
          id: tier.id,
          label: tier.label,
          resolution: tier.resolution,
          url: variant.url,
          isHd: tier.isHd,
        });
      }
    }
  }

  if (!hdUrl && photoUrls.length === 0) {
    throw new Error('Postingan X / Twitter ini tidak berisi video atau gambar.');
  }

  const combinedMediaItems = [
    ...videos
      .filter((v) => v.url)
      .map((v) => ({
        type: 'video' as const,
        url: v.url as string,
        thumbnail: v.thumbnail_url || '',
      })),
    ...photoUrls.map((p) => ({
      type: 'image' as const,
      url: p,
      thumbnail: p,
    })),
  ];

  return {
    platform: 'twitter',
    id: tweet.id || statusId,
    title: tweet.text || (photoUrls.length > 0 && !hdUrl ? 'Foto X / Twitter' : 'Postingan X / Twitter'),
    cover: firstVideo?.thumbnail_url || photoUrls[0] || '',
    play: hdUrl,
    hdplay: hdUrl,
    music: '',
    sdLabel: hdUrl ? parseResolutionFromTwitterUrl(hdUrl) : 'Foto HD Asli',
    hdLabel: hdUrl ? parseResolutionFromTwitterUrl(hdUrl) : 'Foto Kualitas Asli',
    qualityOptions: twitterQualities.length > 0 ? twitterQualities : undefined,
    image: photoUrls[0] || undefined,
    mediaItems: combinedMediaItems.length > 1 ? combinedMediaItems : undefined,
    duration: Math.round(firstVideo?.duration || 0),
    size: 0,
    hdSize: 0,
    stats: {
      likes: tweet.likes ?? 0,
      comments: tweet.replies ?? 0,
      shares: tweet.retweets ?? 0,
      views: tweet.views ?? 0,
    },
    author: {
      nickname: tweet.author?.name || user,
      uniqueId: tweet.author?.screen_name || user,
      avatar: tweet.author?.avatar_url || '',
    },
  };
}

async function extractPinterest(url: string): Promise<ExtractedMediaResult> {
  let targetUrl = url;
  if (/pin\.it/i.test(url)) {
    try {
      const resolved = await fetch(url, {
        redirect: 'follow',
        headers: { 'User-Agent': BROWSER_UA },
        signal: AbortSignal.timeout(7000),
      });
      if (resolved.url) targetUrl = resolved.url;
    } catch {
      // continue with original URL
    }
  }

  try {
    const res = await fetch(
      `https://backend1.tioo.eu.org/pinterest?url=${encodeURIComponent(targetUrl)}`,
      {
        headers: BTCH_HEADERS,
        signal: AbortSignal.timeout(15000),
      }
    );

    if (res.ok) {
      const json = (await res.json()) as {
        success?: boolean;
        result?: {
          id?: string;
          title?: string;
          description?: string;
          image?: string;
          video_url?: string;
          videos?: {
            V_1080P?: { url?: string };
            V_720P?: { url?: string };
            V_HLSV4?: { url?: string };
          };
        };
      };

      if (json.success && json.result) {
        const r = json.result;
        const hdVideoUrl =
          r.videos?.V_1080P?.url || r.videos?.V_720P?.url || r.video_url || '';
        const imageUrl = r.image || '';
        const pinQualities: MediaQualityOption[] = [];
        if (r.videos?.V_1080P?.url) {
          pinQualities.push({
            id: '1080p',
            label: '1080p Full HD',
            resolution: '1080p',
            url: r.videos.V_1080P.url,
            isHd: true,
          });
        }
        if (r.videos?.V_720P?.url && r.videos.V_720P.url !== r.videos?.V_1080P?.url) {
          pinQualities.push({
            id: '720p',
            label: '720p HD',
            resolution: '720p',
            url: r.videos.V_720P.url,
            isHd: true,
          });
        }
        if (
          r.video_url &&
          r.video_url !== r.videos?.V_1080P?.url &&
          r.video_url !== r.videos?.V_720P?.url
        ) {
          pinQualities.push({
            id: '480p',
            label: '480p Standar',
            resolution: '480p',
            url: r.video_url,
            isHd: false,
          });
        }

        if (hdVideoUrl || imageUrl) {
          return {
            platform: 'pinterest',
            id: r.id || String(Date.now()),
            title: r.title || r.description || 'Pin Pinterest',
            cover: imageUrl,
            play: hdVideoUrl,
            hdplay: hdVideoUrl,
            music: '',
            sdLabel: hdVideoUrl
              ? r.videos?.V_1080P?.url
                ? '1080p Full HD'
                : '720p HD'
              : 'Foto HD Asli',
            hdLabel: hdVideoUrl
              ? r.videos?.V_1080P?.url
                ? '1080p Full HD'
                : '720p HD'
              : 'Foto Resolusi Asli',
            qualityOptions: pinQualities.length > 0 ? pinQualities : undefined,
            image: hdVideoUrl ? undefined : imageUrl || undefined,
            duration: 0,
            size: 0,
            hdSize: 0,
            stats: {},
            author: {
              nickname: 'Pinterest',
              uniqueId: 'pinterest',
              avatar: '',
            },
          };
        }
      }
    }
  } catch {
    // Fallback to direct Pinterest HTML extraction below
  }

  // Fallback: direct Pinterest HTML scraping for photos & videos
  try {
    const htmlRes = await fetch(targetUrl, {
      headers: {
        'User-Agent': BROWSER_UA,
        Accept: 'text/html,application/xhtml+xml',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
    });
    if (htmlRes.ok) {
      const html = await htmlRes.text();
      const origImgMatch =
        html.match(/https:\/\/i\.pinimg\.com\/originals\/[^"'\s\\<>]+/i) ||
        html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i);
      const videoMatch = html.match(/https:\/\/v\d*\.pinimg\.com\/videos\/[^"'\s\\<>]+\.mp4/i);
      const titleMatch =
        html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ||
        html.match(/<title>([^<]+)<\/title>/i);

      const imageUrl = origImgMatch ? decodeHtmlEntities(origImgMatch[1] || origImgMatch[0]) : '';
      const videoUrl = videoMatch ? unescapeJsonString(videoMatch[0]) : '';
      if (imageUrl || videoUrl) {
        return {
          platform: 'pinterest',
          id: targetUrl.match(/pin\/(\d+)/)?.[1] || String(Date.now()),
          title: titleMatch ? decodeHtmlEntities(titleMatch[1]) : 'Pin Pinterest',
          cover: imageUrl,
          play: videoUrl,
          hdplay: videoUrl,
          music: '',
          sdLabel: videoUrl ? 'HD MP4' : 'Foto HD Asli',
          hdLabel: videoUrl ? 'HD MP4' : 'Foto Resolusi Asli',
          image: videoUrl ? undefined : imageUrl || undefined,
          duration: 0,
          size: 0,
          hdSize: 0,
          stats: {},
          author: {
            nickname: 'Pinterest',
            uniqueId: 'pinterest',
            avatar: '',
          },
        };
      }
    }
  } catch {
    // ignore HTML fallback error
  }

  throw new Error('Media Pinterest tidak ditemukan. Pastikan tautan pin valid.');
}

async function extractThreads(url: string): Promise<ExtractedMediaResult> {
  const canonicalUrl = url.replace('threads.com', 'threads.net');

  for (const endpoint of ['threads', 'igdl']) {
    try {
      const apiRes = await fetch(
        `https://backend1.tioo.eu.org/${endpoint}?url=${encodeURIComponent(canonicalUrl)}`,
        {
          headers: BTCH_HEADERS,
          signal: AbortSignal.timeout(15000),
        }
      );
      if (apiRes.ok) {
        const json = (await apiRes.json()) as {
          status?: number | boolean;
          result?: Array<{ url?: string; thumbnail?: string; wm?: string; type?: string }> | {
            video?: string[];
            image?: string[];
            video_urls?: Array<{ download_url?: string }>;
            image_urls?: string[];
          };
          video?: string[];
          image?: string[];
        };

        const videos: string[] = [];
        const images: string[] = [];
        let thumb = '';

        if (Array.isArray(json.result)) {
          for (const item of json.result) {
            if (!item?.url) continue;
            if (!thumb && item.thumbnail) thumb = item.thumbnail;
            if (isImageMediaUrl(item.url, item.type)) {
              images.push(item.url);
            } else if (/\.mp4|video|\.m3u8/i.test(item.url) || item.type === 'video') {
              videos.push(item.url);
            } else {
              images.push(item.url);
            }
          }
        } else if (json.result && typeof json.result === 'object') {
          if (Array.isArray(json.result.video)) videos.push(...json.result.video);
          if (Array.isArray(json.result.image)) images.push(...json.result.image);
          if (Array.isArray(json.result.video_urls)) {
            for (const v of json.result.video_urls) {
              if (v?.download_url) videos.push(v.download_url);
            }
          }
          if (Array.isArray(json.result.image_urls)) images.push(...json.result.image_urls);
        }

        if (Array.isArray(json.video)) videos.push(...json.video);
        if (Array.isArray(json.image)) images.push(...json.image);

        if (videos.length > 0 || images.length > 0) {
          const mediaItems = [
            ...videos.map((v) => ({
              type: 'video' as const,
              url: v,
              thumbnail: thumb || images[0],
            })),
            ...images.map((img) => ({ type: 'image' as const, url: img, thumbnail: img })),
          ];
          return {
            platform: 'threads',
            id: String(Date.now()),
            title: videos.length > 0 ? 'Postingan Threads' : 'Foto Threads HD',
            cover: thumb || images[0] || '',
            play: videos[0] || '',
            hdplay: videos[0] || '',
            music: '',
            sdLabel: videos[0] ? 'HD (No Watermark)' : 'Foto HD Asli',
            hdLabel: videos[0] ? '1080p HD (No Watermark)' : 'Foto Kualitas Asli',
            qualityOptions: videos[0]
              ? [
                  {
                    id: '1080p',
                    label: '1080p HD (No Watermark)',
                    resolution: '1080p HD',
                    url: videos[0],
                    isHd: true,
                  },
                ]
              : undefined,
            image: images[0] || undefined,
            mediaItems: mediaItems.length > 1 ? mediaItems : undefined,
            duration: 0,
            size: 0,
            hdSize: 0,
            stats: {},
            author: {
              nickname: 'Kreator Threads',
              uniqueId: 'threads',
              avatar: '',
            },
          };
        }
      }
    } catch {
      // try next fallback
    }
  }

  // SnapSave fallback (supports Threads videos & photos)
  const snap = await querySnapSave(canonicalUrl);
  if (snap && (snap.videos.length > 0 || snap.images.length > 0)) {
    const mediaItems = [
      ...snap.videos.map((v) => ({
        type: 'video' as const,
        url: v.url,
        thumbnail: snap.thumbnail,
      })),
      ...snap.images.map((img) => ({
        type: 'image' as const,
        url: img,
        thumbnail: img,
      })),
    ];
    return {
      platform: 'threads',
      id: String(Date.now()),
      title: snap.videos.length > 0 ? 'Postingan Threads' : 'Foto Threads HD',
      cover: snap.thumbnail || snap.images[0] || '',
      play: snap.videos[0]?.url || '',
      hdplay: snap.videos[0]?.url || '',
      music: '',
      sdLabel: snap.videos[0] ? 'HD (No Watermark)' : 'Foto HD Asli',
      hdLabel: snap.videos[0] ? '1080p HD (No Watermark)' : 'Foto Kualitas Asli',
      qualityOptions: snap.videos[0]
        ? [
            {
              id: '1080p',
              label: '1080p HD (No Watermark)',
              resolution: '1080p HD',
              url: snap.videos[0].url,
              isHd: true,
            },
          ]
        : undefined,
      image: snap.images[0] || undefined,
      mediaItems: mediaItems.length > 1 ? mediaItems : undefined,
      duration: 0,
      size: 0,
      hdSize: 0,
      stats: {},
      author: {
        nickname: 'Kreator Threads',
        uniqueId: 'threads',
        avatar: '',
      },
    };
  }

  // Direct HTML fallback (supports both videos and og:image / scontent photos)
  try {
    const htmlRes = await fetch(canonicalUrl, {
      headers: {
        'User-Agent': BROWSER_UA,
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: AbortSignal.timeout(10000),
    });
    if (htmlRes.ok) {
      const html = await htmlRes.text();
      const videoMatches = html.match(/https:\/\/[^"\\]+\.mp4[^"\\]*/gi) || [];
      const cleanVideos = Array.from(new Set(videoMatches.map((u) => unescapeJsonString(u))));
      const ogImgMatch =
        html.match(/property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
        html.match(/content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
      const cover = ogImgMatch ? decodeHtmlEntities(ogImgMatch[1]) : '';
      const photoMatches =
        html.match(/https:\/\/scontent[^"\\]+cdninstagram\.com[^"\\]+\.(?:jpg|jpeg|webp)[^"\\]*/gi) ||
        [];
      const cleanPhotos = Array.from(
        new Set([cover, ...photoMatches.map((u) => unescapeJsonString(u))].filter(Boolean))
      ).filter((u) => !/s150x150|s320x320|static\.cdninstagram/i.test(u));

      if (cleanVideos.length > 0 || cleanPhotos.length > 0) {
        const mediaItems = [
          ...cleanVideos.map((v) => ({
            type: 'video' as const,
            url: v,
            thumbnail: cover || cleanPhotos[0],
          })),
          ...cleanPhotos.map((img) => ({
            type: 'image' as const,
            url: img,
            thumbnail: img,
          })),
        ];

        return {
          platform: 'threads',
          id: String(Date.now()),
          title: cleanVideos.length > 0 ? 'Video Threads' : 'Foto Threads HD',
          cover: cover || cleanPhotos[0] || '',
          play: cleanVideos[0] || '',
          hdplay: cleanVideos[0] || '',
          music: '',
          sdLabel: cleanVideos[0] ? 'HD (No Watermark)' : 'Foto HD Asli',
          hdLabel: cleanVideos[0] ? '1080p HD (No Watermark)' : 'Foto Kualitas Asli',
          qualityOptions: cleanVideos[0]
            ? [
                {
                  id: '1080p',
                  label: '1080p HD (No Watermark)',
                  resolution: '1080p HD',
                  url: cleanVideos[0],
                  isHd: true,
                },
              ]
            : undefined,
          image: cleanPhotos[0] || undefined,
          mediaItems: mediaItems.length > 1 ? mediaItems : undefined,
          duration: 0,
          size: 0,
          hdSize: 0,
          stats: {},
          author: {
            nickname: 'Kreator Threads',
            uniqueId: 'threads',
            avatar: '',
          },
        };
      }
    }
  } catch {
    // ignore HTML fallback error
  }

  throw new Error(
    'Media Threads tidak ditemukan. Pastikan postingan bersifat publik dan berisi video atau foto.'
  );
}

function cleanCapCutWatermarkUrl(raw: string): string {
  if (!raw) return '';
  try {
    const parsed = new URL(raw);
    if (parsed.searchParams.has('watermark')) {
      parsed.searchParams.set('watermark', '0');
    }
    return parsed.toString();
  } catch {
    return raw;
  }
}

async function extractCapCut(url: string): Promise<ExtractedMediaResult> {
  let resolvedUrl = url;
  try {
    const headRes = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      headers: { 'User-Agent': BROWSER_UA },
      signal: AbortSignal.timeout(10000),
    });
    if (headRes.url) resolvedUrl = headRes.url;

    const html = await headRes.text();

    const noWmHtmlMatch =
      html.match(/"without_watermark_url"\s*:\s*"([^"]+\.mp4[^"]*)"/i) ||
      html.match(/"original_video_url"\s*:\s*"([^"]+\.mp4[^"]*)"/i) ||
      html.match(/"video_no_watermark"\s*:\s*"([^"]+\.mp4[^"]*)"/i) ||
      html.match(/"hd_video_url"\s*:\s*"([^"]+\.mp4[^"]*)"/i);
    const cleanHtmlVideo = noWmHtmlMatch
      ? cleanCapCutWatermarkUrl(unescapeJsonString(noWmHtmlMatch[1]))
      : '';
    const coverHtmlMatch =
      html.match(/"cover_url"\s*:\s*"([^"]+)"/i) ||
      html.match(/property=["']og:image["'][^>]+content=["']([^"']+)["']/i);
    const titleHtmlMatch =
      html.match(/"short_title"\s*:\s*"([^"]+)"/i) ||
      html.match(/property=["']og:title["'][^>]+content=["']([^"']+)["']/i);

    if (cleanHtmlVideo && !cleanHtmlVideo.includes('cc_landing/video_en')) {
      return {
        platform: 'capcut',
        id: String(Date.now()),
        title: titleHtmlMatch
          ? decodeHtmlEntities(unescapeJsonString(titleHtmlMatch[1]))
          : 'Template CapCut',
        cover: coverHtmlMatch ? unescapeJsonString(coverHtmlMatch[1]) : '',
        play: cleanHtmlVideo,
        hdplay: cleanHtmlVideo,
        music: '',
        sdLabel: '1080p HD (No Watermark)',
        hdLabel: '1080p Full HD (No Watermark)',
        qualityOptions: [
          {
            id: '1080p',
            label: '1080p Full HD (No Watermark)',
            resolution: '1080p HD',
            url: cleanHtmlVideo,
            isHd: true,
          },
        ],
        duration: 0,
        size: 0,
        hdSize: 0,
        stats: {},
        author: {
          nickname: 'Kreator CapCut',
          uniqueId: 'capcut',
          avatar: '',
        },
      };
    }

    for (const endpoint of ['capcut', 'aio']) {
      try {
        const apiRes = await fetch(
          `https://backend1.tioo.eu.org/${endpoint}?url=${encodeURIComponent(resolvedUrl)}`,
          {
            headers: BTCH_HEADERS,
            signal: AbortSignal.timeout(15000),
          }
        );
        if (apiRes.ok) {
          const json = (await apiRes.json()) as {
            status?: boolean | number;
            title?: string;
            video?: string;
            nowm?: string;
            no_watermark?: string;
            without_watermark?: string;
            originalVideoUrl?: string;
            hd?: string;
            url?: string;
            cover?: string;
            thumbnail?: string;
            result?: {
              title?: string;
              video?: string;
              nowm?: string;
              no_watermark?: string;
              without_watermark?: string;
              video_no_watermark?: string;
              originalVideoUrl?: string;
              hd?: string;
              video_hd?: string;
              videoUrl?: string;
              url?: string;
              cover?: string;
              thumbnail?: string;
              author?: string;
            };
          };

          const noWmUrl =
            json.result?.nowm ||
            json.result?.no_watermark ||
            json.result?.without_watermark ||
            json.result?.video_no_watermark ||
            json.result?.originalVideoUrl ||
            json.result?.video_hd ||
            json.result?.hd ||
            json.nowm ||
            json.no_watermark ||
            json.without_watermark ||
            json.originalVideoUrl ||
            json.hd ||
            '';
          const fallbackVideoUrl =
            json.result?.videoUrl ||
            json.result?.video ||
            json.result?.url ||
            json.video ||
            json.url ||
            '';
          const rawChosen = noWmUrl || fallbackVideoUrl;
          const videoUrl = cleanCapCutWatermarkUrl(rawChosen);
          const coverUrl =
            json.result?.cover || json.result?.thumbnail || json.cover || json.thumbnail || '';
          const title = json.result?.title || json.title || 'Template CapCut';

          if (videoUrl) {
            return {
              platform: 'capcut',
              id: String(Date.now()),
              title: decodeHtmlEntities(title),
              cover: coverUrl,
              play: videoUrl,
              hdplay: videoUrl,
              music: '',
              sdLabel: '1080p HD (No Watermark)',
              hdLabel: '1080p Full HD (No Watermark)',
              qualityOptions: [
                {
                  id: '1080p',
                  label: '1080p Full HD (No Watermark)',
                  resolution: '1080p HD',
                  url: videoUrl,
                  isHd: true,
                },
              ],
              duration: 0,
              size: 0,
              hdSize: 0,
              stats: {},
              author: {
                nickname: json.result?.author || 'Kreator CapCut',
                uniqueId: 'capcut',
                avatar: '',
              },
            };
          }
        }
      } catch {
        // continue to HTML extraction
      }
    }

    const videoJsonMatch =
      html.match(/"video_url"\s*:\s*"([^"]+\.mp4[^"]*)"/i) ||
      html.match(/"play_url"\s*:\s*"([^"]+)"/i) ||
      html.match(/property=["']og:video(?::url)?["'][^>]+content=["']([^"']+)["']/i);
    const rawVideo = videoJsonMatch
      ? cleanCapCutWatermarkUrl(unescapeJsonString(videoJsonMatch[1]))
      : '';

    if (rawVideo && !rawVideo.includes('cc_landing/video_en')) {
      return {
        platform: 'capcut',
        id: String(Date.now()),
        title: titleHtmlMatch
          ? decodeHtmlEntities(unescapeJsonString(titleHtmlMatch[1]))
          : 'Template CapCut',
        cover: coverHtmlMatch ? unescapeJsonString(coverHtmlMatch[1]) : '',
        play: rawVideo,
        hdplay: rawVideo,
        music: '',
        sdLabel: '1080p HD (No Watermark)',
        hdLabel: '1080p Full HD (No Watermark)',
        qualityOptions: [
          {
            id: '1080p',
            label: '1080p Full HD (No Watermark)',
            resolution: '1080p HD',
            url: rawVideo,
            isHd: true,
          },
        ],
        duration: 0,
        size: 0,
        hdSize: 0,
        stats: {},
        author: {
          nickname: 'Kreator CapCut',
          uniqueId: 'capcut',
          avatar: '',
        },
      };
    }
  } catch {
    // ignore and throw friendly Indonesian error
  }

  throw new Error(
    'Video CapCut tidak ditemukan. Pastikan tautan template/video CapCut valid dan bersifat publik.'
  );
}

export async function extractMediaFromUrl(rawUrl: string): Promise<ExtractedMediaResult> {
  const normalizedUrl = normalizeUserLink(rawUrl);
  if (!normalizedUrl) {
    throw new Error('Masukkan tautan media terlebih dahulu.');
  }

  const platform = detectPlatform(normalizedUrl);
  if (!platform) {
    throw new Error(
      'Platform belum didukung atau tautan tidak valid. Gunakan tautan TikTok, Instagram, Facebook, YouTube, X/Twitter, Pinterest, Threads, atau CapCut.'
    );
  }

  switch (platform) {
    case 'tiktok':
      return extractTikTok(normalizedUrl);
    case 'instagram':
      return extractInstagram(normalizedUrl);
    case 'facebook':
      return extractFacebook(normalizedUrl);
    case 'youtube':
      return extractYouTube(normalizedUrl);
    case 'twitter':
      return extractTwitter(normalizedUrl);
    case 'pinterest':
      return extractPinterest(normalizedUrl);
    case 'threads':
      return extractThreads(normalizedUrl);
    case 'capcut':
      return extractCapCut(normalizedUrl);
  }
}
