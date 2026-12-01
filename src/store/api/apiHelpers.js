// ---- API helpers : utilitaires de conversion, cache et limitation de debit pour l'API externe ----
// URL de base de l'API football utilisee par l'application.
export const API = 'https://worldcup26.ir/get/soccer';

// Extrait un nombre depuis une valeur arbitraire.
export const toNumber = (v) => Number(String(v ?? '').replace(/\D/g, '')) || 0;
// Convertit un statut API en statut français lisible.
export const toFrenchStatus = (name = '', detail = '', state = '') => {
  const s = `${name} ${detail} ${state}`.toLowerCase();
  if (/post|final|finished|complete/.test(s)) return 'Termine';
  if (/live|in progress|halftime|half/.test(s)) return 'En cours';
  return 'A venir';
};
// Convertit une position API en position française.
export const toFrenchPosition = (position = '') => {
  const s = String(position).toLowerCase();
  if (/goalkeeper|keeper|gk/.test(s)) return 'Gardien';
  if (/defender|back|df/.test(s)) return 'Defenseur';
  if (/midfielder|mid|mf/.test(s)) return 'Milieu';
  return 'Attaquant';
};
// Recupere l'URL du logo depuis les formes possibles retournees par l'API.
export const logoFrom = (obj) => obj?.logo || obj?.logos?.[0]?.href || '';
// Convertit une date API en chaîne locale compatible input datetime-local.
export const localDate = (value) => {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value).slice(0, 16) : new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
// Resout le slug API d'un championnat a partir de son id numerique dans le state.
export const apiLeagueId = (state, numericId) => state.leagues.find((l) => Number(l.id) === Number(numericId))?.slug || String(numericId);

// L'API publique limite a 120 requetes / 60s. On file les appels, on met en
// cache les reponses et on deduplique les appels simultanes pour eviter les 429.
const CACHE_TTL = 10 * 60 * 1000;
const MIN_INTERVAL = 600;
const MAX_RETRIES = 3;
const cache = new Map();
const inflight = new Map();
let queue = Promise.resolve();
let lastRequestAt = 0;

// Pause asynchrone utilisee pour le rythme des requetes et les retries.
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Serialise les requetes pour respecter l'intervalle minimum entre appels.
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

// Effectue une tentative fetch avec gestion du 429 et retries progressifs.
const fetchAttempt = async (url, attempt = 0) => {
  const response = await enqueue(() => fetch(url));
  if (response.status === 429 && attempt < MAX_RETRIES) {
    // Les en-tetes de rate limit ne sont pas exposes en CORS : backoff progressif.
    await sleep(Math.min(9000, 1200 * (attempt + 1)));
    return fetchAttempt(url, attempt + 1);
  }
  if (!response.ok) throw new Error(`API ${response.status}`);
  return response.json();
};

// Recupere un JSON avec cache TTL, deduplication en vol et file de requetes.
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

// Vide le cache API, utilise lors d'un rafraîchissement manuel.
export const clearApiCache = () => { cache.clear(); };
