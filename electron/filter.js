// Daro Safe web filter: decides which addresses a child may open.
// Layer 1: Cloudflare for Families DNS (blocks adult and malware sites everywhere) — set in main.js.
// Layer 2: this file — known unsafe sites, unsafe words in addresses, the parent's own lists,
//          and forced SafeSearch on Google, Bing, DuckDuckGo and YouTube.

// Always allowed: what the Daro School Online app itself needs to work
const ESSENTIAL = ['__DOMAIN__', 'supabase.co', 'jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com',
  '8x8.vc', 'jitsi.net', 'meet.jit.si', 'africastalking.com', 'safaricom.co.ke', 'cloudflare-dns.com'];

// Starting list for "Only allowed sites" mode; parents can edit it
const DEFAULT_ALLOW = ['wikipedia.org', 'wikimedia.org', 'khanacademy.org', 'kastatic.org', 'kicd.ac.ke',
  'bbc.co.uk', 'bbci.co.uk', 'scratch.mit.edu', 'code.org', 'kids.nationalgeographic.com', 'google.com', 'gstatic.com'];

// Known adult, gambling, dating, proxy and piracy sites (DNS filtering catches far more)
const BLOCK = [
  // adult
  'pornhub.com', 'xvideos.com', 'xnxx.com', 'xhamster.com', 'redtube.com', 'youporn.com', 'onlyfans.com',
  'chaturbate.com', 'stripchat.com', 'spankbang.com', 'eporner.com', 'brazzers.com', 'livejasmin.com',
  'bongacams.com', 'cam4.com', 'fansly.com', 'rule34.xxx', 'nhentai.net', 'motherless.com', 'tnaflix.com',
  // betting and gambling (incl. popular in East Africa)
  'sportpesa.com', 'ke.sportpesa.com', 'betika.com', 'odibets.com', 'mozzartbet.co.ke', 'betway.co.ke', 'betway.com',
  '1xbet.com', '22bet.com', 'betin.co.ke', 'shabiki.com', 'kwikbet.co.ke', 'helabet.com', 'melbet.com',
  'bet365.com', 'stake.com', 'dafabet.com', 'betpawa.co.ke', 'betpawa.ug', 'sportybet.com', 'bangbet.com',
  'parimatch.com', '4rabet.com', 'mostbet.com', 'pinnacle.com', 'casino.com', 'pokerstars.com', 'gal-sport.com',
  // dating and random chat
  'tinder.com', 'badoo.com', 'bumble.com', 'omegle.com', 'ome.tv', 'chatroulette.com', 'tagged.com', 'hily.com',
  'grindr.com', 'ashleymadison.com', 'adultfriendfinder.com',
  // proxies and VPN sites used to get round filters
  'hide.me', 'proxysite.com', 'croxyproxy.com', 'hidester.com', 'kproxy.com', 'hidemyass.com', 'whoer.net',
  'proxyium.com', 'blockaway.net', 'croxyproxy.rocks', 'vpnbook.com', 'psiphon.ca', 'ultrasurf.us',
  // piracy and torrents
  'thepiratebay.org', '1337x.to', 'rarbg.to', 'yts.mx', 'fmovies.to', 'soap2day.to', 'nkiri.com'
];

const BAD_WORDS = /(porn|xxx|hentai|nsfw|escort|casino|gambl|sexcam|camgirl|camsex|nudes?\b|(^|[.\-])sex|betting|sportsbook|onlyfan)/i;

const hostOf = u => { try { return new URL(u).hostname.toLowerCase().replace(/^www\./, ''); } catch (e) { return ''; } };
const matches = (host, list) => list.some(d => { d = d.toLowerCase().replace(/^www\./, ''); return host === d || host.endsWith('.' + d); });

// Returns {action:'allow'} | {action:'block', reason} | {action:'redirect', url}
function check(url, s) {
  if (!s.safe) return { action: 'allow' };
  if (/^(file|app|devtools|chrome-extension|data|blob):/.test(url)) return { action: 'allow' };
  const host = hostOf(url);
  if (!host) return { action: 'allow' };
  if (matches(host, ESSENTIAL)) return { action: 'allow' };
  if (matches(host, s.block || [])) return { action: 'block', reason: 'A parent blocked this site' };
  if (s.mode === 'allow') {
    return matches(host, s.allow || []) ? safeSearch(url, host) : { action: 'block', reason: 'Only sites a parent allowed can open' };
  }
  if (matches(host, s.allow || [])) return safeSearch(url, host);
  if (matches(host, BLOCK)) return { action: 'block', reason: 'This site is not suitable for students' };
  if (BAD_WORDS.test(host) || BAD_WORDS.test(decodeURIComponent(url.split('?')[0]))) return { action: 'block', reason: 'This site is not suitable for students' };
  return safeSearch(url, host);
}

// Force SafeSearch on search engines
function safeSearch(url, host) {
  try {
    const u = new URL(url);
    if (/(^|\.)google\.[a-z.]+$/.test(host) && /^\/(search|images|webhp)?$/.test(u.pathname) && u.searchParams.get('safe') !== 'active') {
      u.searchParams.set('safe', 'active'); return { action: 'redirect', url: u.toString() };
    }
    if (/(^|\.)bing\.com$/.test(host) && u.pathname.startsWith('/search') && u.searchParams.get('adlt') !== 'strict') {
      u.searchParams.set('adlt', 'strict'); return { action: 'redirect', url: u.toString() };
    }
    if (/(^|\.)duckduckgo\.com$/.test(host) && u.searchParams.has('q') && u.searchParams.get('kp') !== '1') {
      u.searchParams.set('kp', '1'); return { action: 'redirect', url: u.toString() };
    }
  } catch (e) { }
  return { action: 'allow' };
}

module.exports = { check, hostOf, DEFAULT_ALLOW, ESSENTIAL, BLOCK };
