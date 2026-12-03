// Profile favorites are not part of the diary RSS feed.
// Use public HTML when available, otherwise retain the last manually confirmed selection.
interface FavoriteFilm { title: string; year: string; slug: string; poster: string }
const fallback: FavoriteFilm[] = [
  { title: 'The God of Cookery', year: '1996', slug: 'the-god-of-cookery', poster: '' },
  { title: 'Hackers', year: '1995', slug: 'hackers', poster: '' },
  { title: 'Akira', year: '1988', slug: 'akira', poster: '' },
  { title: 'The Matrix', year: '1999', slug: 'the-matrix', poster: '' },
];
function entities(s: string): string {
  return s.replace(/&(?:amp|quot|apos|lt|gt|#\d+|#x[0-9a-f]+);/gi, token => {
    const map: Record<string,string> = { '&amp;': '&', '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>' };
    if (token in map) return map[token];
    const hex = token.startsWith('&#x');
    const n = parseInt(token.slice(hex ? 3 : 2, -1), hex ? 16 : 10);
    return Number.isFinite(n) && n >= 0 && n <= 0x10ffff ? String.fromCodePoint(n) : token;
  });
}
function attr(tag: string, key: string): string {
  const match = new RegExp('\\s' + key + '\\s*=\\s*(?:"([^"]*)"|\\x27([^\\x27]*)\\x27)', 'i').exec(tag);
  return entities(match?.[1] ?? match?.[2] ?? '');
}
function posterUrl(raw: string): string {
  try {
    const url = new URL(entities(raw));
    return url.protocol === 'https:' && /^(?:a|s)\.ltrbxd\.com$/.test(url.hostname) && !url.pathname.includes('empty-poster') && url.pathname.includes('/resized/') ? url.href : '';
  } catch { return ''; }
}
export function parseProfileFavorites(html: string): FavoriteFilm[] | null {
  const section = /<(section|div)\b[^>]*\bid\s*=\s*["']favourites["'][^>]*>/i.exec(html);
  if (!section || section.index === undefined) return null;
  const tail = html.slice(section.index + section[0].length);
  // Restrict extraction to the favorites poster list; never mix in recent activity.
  const list = /<ul\b[^>]*>([\s\S]*?)<\/ul>/i.exec(tail.slice(0, 60000));
  if (!list) return null;
  const films: FavoriteFilm[] = [];
  for (const item of list[1].matchAll(/<li\b[^>]*>[\s\S]*?<\/li>/gi)) {
    const tags = item[0].match(/<[a-z][^>]*>/gi) ?? [];
    const tag = tags.find(t => attr(t, 'data-item-slug') || attr(t, 'data-film-slug'));
    if (!tag) continue;
    const slug = attr(tag, 'data-item-slug') || attr(tag, 'data-film-slug');
    const label = attr(tag, 'data-item-name') || attr(tag, 'data-film-name') || attr(tag, 'data-film-title') || tags.map(t => attr(t, 'alt')).find(Boolean) || '';
    if (!/^[a-z0-9][a-z0-9-]*$/i.test(slug) || !label || films.some(f => f.slug === slug)) continue;
    const name = /^(.*?)\s+\((\d{4})\)$/.exec(label);
    const image = tags.map(t => posterUrl(attr(t, 'data-src') || attr(t, 'src'))).find(Boolean) || '';
    films.push({ slug, title: name?.[1] || label, year: name?.[2] || '', poster: image });
    if (films.length === 4) break;
  }
  return films.length ? films : null;
}
async function fetchPoster(slug: string): Promise<string> {
  try {
    const res = await fetch('https://letterboxd.com/film/' + slug + '/', { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return '';
    const html = await res.text();
    // Prefer the film's structured poster metadata, not the social banner.
    const raw = /"image"\s*:\s*"(https:\/\/a\.ltrbxd\.com\/resized\/[^"]+)"/.exec(html)?.[1]
      || /https:\/\/a\.ltrbxd\.com\/resized\/film-poster\/[^"'\s\\<]+/.exec(html)?.[0] || '';
    return posterUrl(raw);
  } catch { return ''; }
}
export async function fetchFavoriteFilms(username: string, diary: {link: string; posterHtml: string}[]): Promise<{films: FavoriteFilm[]; fromProfile: boolean}> {
  let films = fallback;
  let fromProfile = false;
  try {
    const res = await fetch('https://letterboxd.com/' + encodeURIComponent(username) + '/', { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const parsed = parseProfileFavorites(await res.text());
    if (!parsed) throw new Error('Favorites section not recognized');
    films = parsed;
    fromProfile = true;
    console.info('[Letterboxd favorites] profile: ' + films.length + ' films');
  } catch (error) {
    console.warn('[Letterboxd favorites] using confirmed fallback: ' + String(error));
  }
  const enriched = await Promise.all(films.map(async f => {
    const recent = diary.find(d => d.link.split('/').includes(f.slug));
    const rssPoster = recent ? posterUrl(/src="([^"]+)"/.exec(recent.posterHtml)?.[1] || '') : '';
    return { ...f, poster: f.poster || rssPoster || await fetchPoster(f.slug) };
  }));
  return { films: enriched, fromProfile };
}
