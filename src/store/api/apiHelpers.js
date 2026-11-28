// ---- API helpers ----
export const API = 'https://worldcup26.ir/get/soccer';

export const toNumber = (v) => Number(String(v ?? '').replace(/\D/g, '')) || 0;
export const toFrenchStatus = (name = '', detail = '', state = '') => {
  const s = `${name} ${detail} ${state}`.toLowerCase();
  if (/post|final|finished|complete/.test(s)) return 'Terminé';
  if (/live|in progress|halftime|half/.test(s)) return 'En cours';
  return 'À venir';
};
export const toFrenchPosition = (position = '') => {
  const s = String(position).toLowerCase();
  if (/goalkeeper|keeper|gk/.test(s)) return 'Gardien';
  if (/defender|back|df/.test(s)) return 'Défenseur';
  if (/midfielder|mid|mf/.test(s)) return 'Milieu';
  return 'Attaquant';
};
export const logoFrom = (obj) => obj?.logo || obj?.logos?.[0]?.href || '';
export const localDate = (value) => {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value).slice(0, 16) : new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
export const apiLeagueId = (state, numericId) => state.leagues.find((l) => Number(l.id) === Number(numericId))?.slug || String(numericId);

// L'API publique limite à 120 requêtes / 60s. On file les appels, on met en
// cache les réponses et on deduplique les appels simultanés pour éviter les 429.
const CACHE_TTL = 10 * 60 * 1000;
const MIN_INTERVAL = 600;
const MAX_RETRIES = 3;
const cache = new Map();
const inflight = new Map();
let queue = Promise.resolve();
let lastRequestAt = 0;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const enqueue = (task) => {
  const run = queue.then(async () => {
    const wait = Math.max(0, MIN_INTERVAL - (Date.now() - lastRequestAt));
    if (wait) await sleep(wait);
    lastRequestAt = Date.now();
    return task();
  });
  queue = run.catch(() => {});
  return run;
};

const fetchAttempt = async (url, attempt = 0) => {
  const response = await enqueue(() => fetch(url));
  if (response.status === 429 && attempt < MAX_RETRIES) {
    // Les en-têtes de rate limit ne sont pas exposés en CORS : backoff progressif.
    await sleep(Math.min(9000, 1200 * (attempt + 1)));
    return fetchAttempt(url, attempt + 1);
  }
  if (!response.ok) throw new Error(`API ${response.status}`);
  return response.json();
};

export const getJson = (url) => {
  const cached = cache.get(url);
  if (cached && cached.expiresAt > Date.now()) return Promise.resolve(cached.value);
  if (inflight.has(url)) return inflight.get(url);
  const promise = fetchAttempt(url)
    .then((value) => {
      cache.set(url, { value, expiresAt: Date.now() + CACHE_TTL });
      return value;
    })
    .finally(() => inflight.delete(url));
  inflight.set(url, promise);
  return promise;
};

export const clearApiCache = () => { cache.clear(); };
