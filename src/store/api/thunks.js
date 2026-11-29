// ---- Thunks ----
import { API, getJson, apiLeagueId, clearApiCache } from './apiHelpers';
import { mapLeague, mapClub, mapPlayer, mapMatch, mapStandings } from './mappers';

const uniqueBy = (list) => [...new Map(list.filter((x) => x.id).map((x) => [x.id, x])).values()];

// Only the well-known competitions are exposed: this keeps clubs, players and
// fixtures focused on the leagues whose detail/standings are verified.
const FAMOUS_LEAGUES = new Set([
  'eng.1', 'esp.1', 'ger.1', 'ita.1', 'fra.1', 'ned.1', 'por.1',
  'bra.1', 'arg.1', 'mex.1', 'usa.1', 'ksa.1', 'jpn.1',
]);

// getJson() file les requêtes et respecte le rythme de l'API ; un petit
// nombre de workers suffit et évite d'accumuler des appels en attente.
const MAX_REQUESTS = 2;
const mapLimited = async (items, limit, worker) => {
  const results = new Array(items.length);
  let cursor = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      try {
        results[index] = { ok: true, value: await worker(items[index], index) };
      } catch (error) {
        results[index] = { ok: false, error };
      }
    }
  }));
  return results;
};

// Un seul avertissement concis, même si plusieurs sous-requêtes échouent.
const reportErrors = (dispatch, results, label) => {
  const failed = results.filter((r) => !r.ok).length;
  if (failed) dispatch({ type: 'data/error', payload: `${label} : ${failed} ressource(s) indisponible(s)` });
  return failed;
};
const settle = (promise) => promise.then((value) => ({ ok: true, value })).catch((error) => ({ ok: false, error }));

// StrictMode et clics répétés ne doivent pas relancer la même récupération.
const inflightThunks = new Set();
const dedupe = (name, thunk) => (dispatch, getState) => {
  if (inflightThunks.has(name)) return Promise.resolve(getState());
  inflightThunks.add(name);
  return Promise.resolve(thunk(dispatch, getState)).finally(() => inflightThunks.delete(name));
};

const loadLeagues = () => async (dispatch, getState) => {
  dispatch({ type: 'data/loading' });
  try {
    const data = await getJson(`${API}/leagues`);
    // On n'expose que les compétitions connues : leurs clubs, joueurs, matchs
    // et classements sont vérifiés, contrairement au catalogue complet de l'API.
    const list = data.leagues.filter((league) => FAMOUS_LEAGUES.has(league.slug)).map(mapLeague);
    dispatch({ type: 'leagues/set', payload: list });
    return list;
  } catch (error) {
    dispatch({ type: 'data/error', payload: `Championnats : ${error.message || error}` });
    return getState().leagues;
  } finally {
    dispatch({ type: 'data/ready' });
  }
};

const loadClubs = () => async (dispatch, getState) => {
  const leagues = getState().leagues;
  if (!leagues.length) return getState().clubs;
  dispatch({ type: 'data/loadingClubs' });
  try {
    const results = await mapLimited(leagues, MAX_REQUESTS, async (league) => {
      const data = await getJson(`${API}/${league.slug}/clubs`);
      return (data.clubs || []).map((c) => mapClub(c, league.id, league.slug));
    });
    const all = results.flatMap((r) => (r.ok ? r.value : []));
    if (all.length) dispatch({ type: 'clubs/set', payload: uniqueBy(all) });
    reportErrors(dispatch, results, 'Clubs');
  } finally {
    dispatch({ type: 'data/readyClubs' });
  }
  return getState().clubs;
};

const loadPlayers = () => async (dispatch, getState) => {
  const clubs = getState().clubs;
  if (!clubs.length) return getState().players;
  dispatch({ type: 'data/loadingPlayers' });
  try {
    const results = await mapLimited(clubs.slice(0, 60), MAX_REQUESTS, async (club) => {
      const data = await getJson(`${API}/${club.leagueSlug}/clubs/${club.id}`);
      return (data.roster || []).map((p) => mapPlayer(p, club.id, club.leagueSlug));
    });
    const all = results.flatMap((r) => (r.ok ? r.value : []));
    if (all.length) dispatch({ type: 'players/set', payload: uniqueBy(all) });
    reportErrors(dispatch, results, 'Joueurs');
  } finally {
    dispatch({ type: 'data/readyPlayers' });
  }
  return getState().players;
};

const loadMatchs = () => async (dispatch, getState) => {
  const leagues = getState().leagues;
  if (!leagues.length) return getState().matchs;
  dispatch({ type: 'data/loadingMatchs' });
  try {
    // Les classements sont chargés à la demande dans la fiche championnat :
    // inutile de récupérer 35 classements ici, les données de clubs suffisent.
    const results = await mapLimited(leagues, MAX_REQUESTS, async (league) => {
      const fixtures = await settle(getJson(`${API}/${league.slug}/fixtures?status=scheduled&limit=200`));
      const teams = {};
      getState().clubs.filter((c) => c.leagueId === league.id).forEach((c) => {
        teams[c.id] = { name: c.name, logo: c.logo };
      });
      const matchs = (fixtures.value?.events || []).map((event) => mapMatch(event, league.id, teams));
      return { matchs, errors: fixtures.ok ? 0 : 1 };
    });
    const all = [];
    let failed = 0;
    results.forEach((result) => {
      if (!result.ok) { failed += 1; return; }
      failed += result.value.errors;
      all.push(...result.value.matchs);
    });
    if (all.length) dispatch({ type: 'matchs/set', payload: uniqueBy(all).sort((a, b) => a.date.localeCompare(b.date)) });
    if (failed) dispatch({ type: 'data/error', payload: `Matchs : ${failed} ressource(s) indisponible(s)` });
  } finally {
    dispatch({ type: 'data/readyMatchs' });
  }
  return getState().matchs;
};

const loadLeagueStandings = (leagueId) => async (dispatch, getState) => {
  const slug = apiLeagueId(getState(), leagueId);
  try {
    const data = await getJson(`${API}/${slug}/standings`);
    dispatch({ type: 'standings/set', payload: { ...getState().standings, [Number(leagueId)]: mapStandings(data) } });
  } catch (error) {
    dispatch({ type: 'data/error', payload: `Classement : ${error.message || error}` });
  }
};

export const fetchLeagues = () => dedupe('leagues', loadLeagues());
export const fetchClubs = () => dedupe('clubs', loadClubs());
export const fetchPlayers = () => dedupe('players', loadPlayers());
export const fetchMatchs = () => dedupe('matchs', loadMatchs());
export const fetchLeagueStandings = (leagueId) => dedupe(`standings-${leagueId}`, loadLeagueStandings(leagueId));

let refreshPromise = null;
export const refreshAll = () => (dispatch) => {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    // Le bouton « Actualiser » doit relire l'API, malgré le cache anti-429.
    clearApiCache();
    await dispatch(fetchLeagues());
    await dispatch(fetchClubs());
    await dispatch(fetchPlayers());
    await dispatch(fetchMatchs());
    dispatch({ type: 'data/ready' });
  })().finally(() => { refreshPromise = null; });
  return refreshPromise;
};
