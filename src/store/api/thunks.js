// ---- Thunks ----
import { API, getJson, apiLeagueId, toNumber, logoFrom } from './apiHelpers';
import { mapLeague, mapClub, mapPlayer, mapMatch, mapStandings } from './mappers';

const uniqueBy = (list) => [...new Map(list.filter((x) => x.id).map((x) => [x.id, x])).values()];

// Petit pool de requêtes : rapide, mais sans submerger l'API.
const MAX_REQUESTS = 6;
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
const reportErrors = (dispatch, results, label) => {
  const errors = results.filter((r) => !r.ok).map((r) => `${label} : ${r.error}`);
  if (errors.length) dispatch({ type: 'data/error', payload: errors.slice(0, 3).join(' | ') });
  return errors;
};
const settle = (promise) => promise.then((value) => ({ ok: true, value })).catch((error) => ({ ok: false, error }));

export const fetchLeagues = () => async (dispatch, getState) => {
  dispatch({ type: 'data/loading' });
  try {
    const data = await getJson(`${API}/leagues`);
    const list = data.leagues.map(mapLeague);
    dispatch({ type: 'leagues/set', payload: list });
    return list;
  } catch (error) {
    dispatch({ type: 'data/error', payload: String(error) });
    return getState().leagues;
  } finally {
    dispatch({ type: 'data/ready' });
  }
};

export const fetchClubs = () => async (dispatch, getState) => {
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
  } catch (error) {
    dispatch({ type: 'data/error', payload: String(error) });
  } finally {
    dispatch({ type: 'data/readyClubs' });
  }
  return getState().clubs;
};

export const fetchPlayers = () => async (dispatch, getState) => {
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
  } catch (error) {
    dispatch({ type: 'data/error', payload: String(error) });
  } finally {
    dispatch({ type: 'data/readyPlayers' });
  }
  return getState().players;
};

export const fetchMatchs = () => async (dispatch, getState) => {
  const leagues = getState().leagues;
  if (!leagues.length) return getState().matchs;
  dispatch({ type: 'data/loadingMatchs' });
  const errors = [];
  try {
    const results = await mapLimited(leagues, MAX_REQUESTS, async (league) => {
      const [fixtures, table] = await Promise.all([
        settle(getJson(`${API}/${league.slug}/fixtures?status=scheduled&limit=200`)),
        settle(getJson(`${API}/${league.slug}/standings`)),
      ]);
      const teams = {};
      getState().clubs.filter((c) => c.leagueId === league.id).forEach((c) => {
        teams[c.id] = { name: c.name, logo: c.logo };
      });
      (table.value?.children || []).forEach((child) => (child.standings?.entries || []).forEach((entry) => {
        const id = toNumber(entry.team?.id);
        if (id && !teams[id]) teams[id] = { name: entry.team?.displayName || entry.team?.name || '', logo: logoFrom(entry.team || {}) };
      }));
      const matchs = (fixtures.value?.events || []).map((event) => mapMatch(event, league.id, teams));
      return { matchs, table: table.value || {}, errors: [fixtures, table].filter((r) => !r.ok).map((r) => r.error) };
    });
    const all = [];
    const standings = {};
    results.forEach((result) => {
      if (!result.ok) { errors.push(result.error); return; }
      errors.push(...result.value.errors);
      all.push(...result.value.matchs);
      standings[Number(result.value.table.id) || Object.keys(standings).length + 1] = mapStandings(result.value.table);
    });
    if (all.length) dispatch({ type: 'matchs/set', payload: uniqueBy(all).sort((a, b) => a.date.localeCompare(b.date)) });
    if (Object.keys(standings).length) dispatch({ type: 'standings/set', payload: standings });
    if (errors.length) dispatch({ type: 'data/error', payload: errors.slice(0, 3).map(String).join(' | ') });
  } catch (error) {
    dispatch({ type: 'data/error', payload: String(error) });
  } finally {
    dispatch({ type: 'data/readyMatchs' });
  }
  return getState().matchs;
};

export const fetchLeagueStandings = (leagueId) => async (dispatch, getState) => {
  const slug = apiLeagueId(getState(), leagueId);
  try {
    const data = await getJson(`${API}/${slug}/standings`);
    dispatch({ type: 'standings/set', payload: { ...getState().standings, [Number(leagueId)]: mapStandings(data) } });
  } catch (error) {
    dispatch({ type: 'data/error', payload: String(error) });
  }
};

export const refreshAll = () => async (dispatch) => {
  await dispatch(fetchLeagues());
  await Promise.all([dispatch(fetchClubs()), dispatch(fetchMatchs())]);
  await dispatch(fetchPlayers());
  dispatch({ type: 'data/ready' });
};
