/**
 * Goodreads shelf widget and RSS utilities for Letterboxd and YouTube.
 * Feeds are fetched at build time for zero client-side API calls.
 */

export interface BookItem {
  title: string;
  author: string;
  link: string;
  imageUrl: string;
  rating: number;
  readAt: string;
}

export interface FilmItem {
  title: string;
  year: string;
  link: string;
  rating: number;
  watchedDate: string;
  posterHtml: string;
  review: string;
}

export interface VideoItem {
  title: string;
  videoId: string;
  thumbnailUrl: string;
  description: string;
  publishedDate: string;
  link: string;
}

/** Decode common XML/HTML entities */
function decodeEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'");
}

function extractTag(xml: string, tag: string): string {
  // Handle CDATA wrapped content
  const cdataRegex = new RegExp(`<${tag}><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>`);
  const cdataMatch = cdataRegex.exec(xml);
  if (cdataMatch) return cdataMatch[1].trim();

  // Handle plain content
  const plainRegex = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`);
  const plainMatch = plainRegex.exec(xml);
  return plainMatch ? plainMatch[1].trim() : '';
}

/** Extract attribute value from a tag */
function extractAttr(xml: string, tag: string, attr: string): string {
  const regex = new RegExp(`<${tag}[^>]*${attr}="([^"]*)"`, 'i');
  const match = regex.exec(xml);
  return match ? match[1] : '';
}

function extractItems(xml: string): string[] {
  const items: string[] = [];
  const regex = /<item>([\s\S]*?)<\/item>/g;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    items.push(match[1]);
  }
  return items;
}

/** Extract Atom <entry> elements (for YouTube feeds) */
function extractEntries(xml: string): string[] {
  const entries: string[] = [];
  const regex = /<entry>([\s\S]*?)<\/entry>/g;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    entries.push(match[1]);
  }
  return entries;
}

/** Extract review text from Letterboxd description HTML.
 *  The description contains a poster <img> in the first <p>,
 *  followed by review text in subsequent <p> tags. */
function extractReviewText(html: string): string {
  if (!html) return '';
  // Get all <p> contents
  const pTags: string[] = [];
  const pRegex = /<p>([\s\S]*?)<\/p>/g;
  let match;
  while ((match = pRegex.exec(html)) !== null) {
    pTags.push(match[1].trim());
  }
  // First <p> is the poster image, rest are review text
  const reviewParts = pTags.slice(1).filter(p => p.length > 0);
  if (reviewParts.length === 0) return '';
  // Strip remaining HTML tags, keep text
  const raw = reviewParts
    .join(' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '');
  return decodeEntities(raw).replace(/\s+/g, ' ').trim();
}

/** Decode a quoted JavaScript string as data, never execute widget code. */
function decodeWidgetString(value: string): string {
  return value.replace(/\\(?:u([0-9a-f]{4})|x([0-9a-f]{2})|(\r\n|[\s\S]))/gi,
    (_match, unicode, hex, escaped) => {
      if (unicode || hex) return String.fromCharCode(parseInt(unicode || hex, 16));
      const escapes: Record<string, string> = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', v: '\v', '\n': '', '\r': '', '\r\n': '' };
      return escapes[escaped] ?? escaped;
    });
}

function widgetEntities(value: string): string {
  return decodeEntities(value).replace(/&#(x[0-9a-f]+|\d+);/gi, (match, code) => {
    const n = code[0].toLowerCase() === 'x' ? parseInt(code.slice(1), 16) : Number(code);
    return n >= 0 && n <= 0x10ffff ? String.fromCodePoint(n) : match;
  });
}

function widgetAttr(tag: string, name: string): string {
  const match = new RegExp('\\s' + name + '\\s*=\\s*(?:"([^"]*)"|\\x27([^\\x27]*)\\x27)', 'i').exec(tag);
  return match ? widgetEntities(match[1] ?? match[2]) : '';
}

/** Parse the public Goodreads grid widget, which wraps HTML in a JS string. */
function parseGoodreadsWidget(source: string, limit: number): BookItem[] {
  const wrapper = /\bwidget_code\s*=\s*('(?:\\[\s\S]|[^'\\])*'|"(?:\\[\s\S]|[^"\\])*")/.exec(source);
  if (!wrapper) throw new Error('Goodreads widget payload not found');
  const html = decodeWidgetString(wrapper[1].slice(1, -1));
  const blocks = html.split(/<div\b[^>]*\bclass\s*=\s*["'][^"']*\bgr_grid_book_container\b[^"']*["'][^>]*>/i);
  const books: BookItem[] = [];
  const seen = new Set<string>();
  for (const block of blocks.slice(1)) {
    const anchor = /<a\b[^>]*>/i.exec(block)?.[0] ?? '';
    const img = /<img\b[^>]*>/i.exec(block)?.[0] ?? '';
    const title = widgetAttr(anchor, 'title') || widgetAttr(img, 'alt');
    const imageUrl = widgetAttr(img, 'src');
    const href = widgetAttr(anchor, 'href');
    if (!title || !href) continue;
    let link: URL;
    try { link = new URL(href, 'https://www.goodreads.com'); } catch { continue; }
    if (link.protocol !== 'https:' || !['www.goodreads.com', 'goodreads.com'].includes(link.hostname)) continue;
    if (!/^\/(?:review|book)\/show\//.test(link.pathname)) continue;
    const key = link.pathname;
    if (seen.has(key)) continue;
    seen.add(key);
    const cover = /^https:\/\/[^/]+\//i.test(imageUrl) ? imageUrl : '';
    books.push({ title, author: '', link: link.origin + link.pathname, imageUrl: cover, rating: 0, readAt: '' });
    if (books.length >= limit) break;
  }
  return books;
}

export async function fetchGoodreadsBooks(
  userId: string,
  shelf: string = 'read',
  limit: number = 20
): Promise<BookItem[]> {
  const url = new URL('https://www.goodreads.com/review/grid_widget/' + encodeURIComponent(userId));
  url.search = new URLSearchParams({
    shelf, num_books: String(limit), cover_size: 'medium',
    sort: shelf === 'read' ? 'date_read' : 'date_added',
    order: 'd', hide_link: 'true', hide_title: 'true',
    widget_id: '1764782400',
  }).toString();

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { Accept: 'application/javascript, text/javascript, */*' },
        signal: AbortSignal.timeout(15000),
      });
      if (res.status !== 200) throw new Error('HTTP ' + res.status);
      const books = parseGoodreadsWidget(await res.text(), limit);
      if (shelf === 'read' && books.length === 0) throw new Error('No book entries parsed');
      console.info('[Goodreads widget] ' + shelf + ': ' + books.length + ' books');
      return books;
    } catch (error) {
      console.warn('[Goodreads widget] ' + shelf + ' attempt ' + attempt + ': ' + String(error));
    }
  }
  return [];
}

export async function fetchLetterboxdFilms(
  username: string,
  limit: number = 20
): Promise<FilmItem[]> {
  try {
    const res = await fetch(`https://letterboxd.com/${username}/rss/`, {
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return extractItems(xml).map((item) => {
      const posterHtml = extractTag(item, 'description');
      return {
        title: decodeEntities(extractTag(item, 'letterboxd:filmTitle') || extractTag(item, 'title')),
        year: extractTag(item, 'letterboxd:filmYear'),
        link: extractTag(item, 'link'),
        rating: parseFloat(extractTag(item, 'letterboxd:memberRating')) || 0,
        watchedDate: extractTag(item, 'letterboxd:watchedDate'),
        posterHtml,
        review: extractReviewText(posterHtml),
      };
    }).slice(0, limit);
  } catch {
    return [];
  }
}

export async function fetchYouTubeVideos(
  channelId: string,
  limit: number = 15
): Promise<VideoItem[]> {
  try {
    const res = await fetch(
      `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`,
      { signal: AbortSignal.timeout(15000) }
    );
    if (!res.ok) return [];
    const xml = await res.text();
    return extractEntries(xml).map((entry) => {
      const videoId = extractTag(entry, 'yt:videoId');
      return {
        title: decodeEntities(extractTag(entry, 'title')),
        videoId,
        thumbnailUrl: extractAttr(entry, 'media:thumbnail', 'url')
          || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        description: decodeEntities(extractTag(entry, 'media:description')),
        publishedDate: extractTag(entry, 'published'),
        link: `https://www.youtube.com/watch?v=${videoId}`,
      };
    }).slice(0, limit);
  } catch {
    return [];
  }
}

export async function fetchYouTubePlaylist(
  playlistId: string,
  limit: number = 15
): Promise<VideoItem[]> {
  try {
    const res = await fetch(
      `https://www.youtube.com/feeds/videos.xml?playlist_id=${playlistId}`,
      { signal: AbortSignal.timeout(15000) }
    );
    if (!res.ok) return [];
    const xml = await res.text();
    return extractEntries(xml).map((entry) => {
      const videoId = extractTag(entry, 'yt:videoId');
      return {
        title: decodeEntities(extractTag(entry, 'title')),
        videoId,
        thumbnailUrl: extractAttr(entry, 'media:thumbnail', 'url')
          || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        description: decodeEntities(extractTag(entry, 'media:description')),
        publishedDate: extractTag(entry, 'published'),
        link: `https://www.youtube.com/watch?v=${videoId}`,
      };
    }).slice(0, limit);
  } catch {
    return [];
  }
}

/** Convert numeric rating to FF6-style stars */
export function ratingToStars(rating: number, maxStars: number = 5): string {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = maxStars - full - half;
  return '★'.repeat(full) + (half ? '☆' : '') + '·'.repeat(empty);
}
