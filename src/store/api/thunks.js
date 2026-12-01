// ---- Thunks : chargement API, mapping et orchestration des synchronisations ----
import { API, getJson, apiLeagueId, clearApiCache } from './apiHelpers';
import { mapLeague, mapClub, mapPlayer, mapMatch, mapStandings } from './mappers';

// Deduplique une liste d'objets par identifiant.
const uniqueBy = (list) => [...new Map(list.filter((x) => x.id).map((x) => [x.id, x])).values()];

// Ensemble des competitions exposees : garde des ligues verifiees et pertinentes.
const FAMOUS_LEAGUES = new Set([
  'eng.1', 'esp.1', 'ger.1', 'ita.1', 'fra.1', 'ned.1', 'por.1',
  'bra.1', 'arg.1', 'mex.1', 'usa.1', 'ksa.1', 'jpn.1',
]);

// Nombre maximum de workers concurrents pour les requetes API.
const MAX_REQUESTS = 2;
// Execute un worker sur une liste avec concurrence limitee et capture les erreurs.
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

// Signale une erreur partielle concise quand des sous-requetes echouent.
const reportErrors = (dispatch, results, label) => {
  const failed = results.filter((r) => !r.ok).length;
  if (failed) dispatch({ type: 'data/error', payload: `${label} : ${failed} ressource(s) indisponible(s)` });
  return failed;
};
// Transforme une promesse en resultat {ok,value/error} sans lever d'exception.
const settle = (promise) => promise.then((value) => ({ ok: true, value })).catch((error) => ({ ok: false, error }));

// Ensemble des thunks en cours pour eviter les doublons d'execution.
const inflightThunks = new Set();
// Enveloppe un thunk pour empecher les executions concurrentes du meme nom.
const dedupe = (name, thunk) => (dispatch, getState) => {
  if (inflightThunks.has(name)) return Promise.resolve(getState());
  inflightThunks.add(name);
  return Promise.resolve(thunk(dispatch, getState)).finally(() => inflightThunks.delete(name));
};

// Charge les championnats connus depuis l'API et met a jour le store.
const loadLeagues = () => async (dispatch, getState) => {
  dispatch({ type: 'data/loading' });
  try {
    const data = await getJson(`${API}/leagues`);
    // On n'expose que les competitions connues : leurs clubs, joueurs, matchs
    // et classements sont verifies, contrairement au catalogue complet de l'API.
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

// Charge les clubs pour les championnats presents dans le store.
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

// Charge les effectifs des clubs (limites) et met a jour les joueurs.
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

// Charge les fixtures programmes par championnat et les normalise en matchs.
const loadMatchs = () => async (dispatch, getState) => {
  const leagues = getState().leagues;
  if (!leagues.length) return getState().matchs;
  dispatch({ type: 'data/loadingMatchs' });
  try {
    // Les classements sont charges a la demande dans la fiche championnat :
    // inutile de recuperer 35 classements ici, les donnees de clubs suffisent.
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

// Charge le classement d'un championnat et l'enregistre dans le store.
const loadLeagueStandings = (leagueId) => async (dispatch, getState) => {
  const slug = apiLeagueId(getState(), leagueId);
  try {
    const data = await getJson(`${API}/${slug}/standings`);
    dispatch({ type: 'standings/set', payload: { ...getState().standings, [Number(leagueId)]: mapStandings(data) } });
  } catch (error) {
    dispatch({ type: 'data/error', payload: `Classement : ${error.message || error}` });
  }
};

// Thunks publics : chargent les championnats avec deduplication.
export const fetchLeagues = () => dedupe('leagues', loadLeagues());
// Thunk public : charge les clubs avec deduplication.
export const fetchClubs = () => dedupe('clubs', loadClubs());
// Thunk public : charge les joueurs avec deduplication.
export const fetchPlayers = () => dedupe('players', loadPlayers());
// Thunk public : charge les matchs avec deduplication.
export const fetchMatchs = () => dedupe('matchs', loadMatchs());
// Thunk public : charge le classement d'un championnat avec deduplication.
export const fetchLeagueStandings = (leagueId) => dedupe(`standings-${leagueId}`, loadLeagueStandings(leagueId));

// Promesse partagee pour eviter les rafraîchissements globaux concurrents.
let refreshPromise = null;
// Rafraîchit toutes les donnees en vidant le cache puis en chaînant les chargements.
export const refreshAll = () => (dispatch) => {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    // Le bouton « Actualiser » doit relire l'API, malgre le cache anti-429.
    clearApiCache();
    await dispatch(fetchLeagues());
    await dispatch(fetchClubs());
    await dispatch(fetchPlayers());
    await dispatch(fetchMatchs());
    dispatch({ type: 'data/ready' });
  })().finally(() => { refreshPromise = null; });
  return refreshPromise;
};
