// ---- Mappers API -> format du sujet ----
import { toNumber, toFrenchStatus, toFrenchPosition, logoFrom, localDate } from './apiHelpers';

// Convertit un championnat API vers le format interne de l'application.
export const mapLeague = (l) => ({
  id: toNumber(l.id),
  slug: l.slug,
  name: l.abbreviation || l.name,
  country: l.country,
  season: l.season?.display_name || `${l.season?.year || ''} saison`,
  year: l.season?.year,
  statistics: { matchs: 0, clubs: Number(l.coverage?.clubs) || 0 },
  status: l.season?.current ? 'active' : 'suspendu',
});

// Convertit un club API vers le format interne, en le reliant a son championnat.
export const mapClub = (c, leagueId, leagueSlug) => ({
  id: toNumber(c.id),
  name: c.displayName || c.name,
  abbreviation: c.abbreviation || c.shortDisplayName || c.name?.slice(0, 3).toUpperCase(),
  city: c.city || c.location || '',
  country: c.country || '',
  logo: logoFrom(c),
  leagueId,
  leagueSlug,
});

// Convertit un joueur API vers le format interne, en le reliant a son club.
export const mapPlayer = (p, clubId, leagueSlug) => ({
  id: toNumber(p.id),
  name: p.fullName || p.displayName || [p.firstName, p.lastName].filter(Boolean).join(' '),
  position: toFrenchPosition(p.position?.name || p.position?.abbreviation || p.position),
  clubId,
  age: Number(p.age) || 0,
  number: Number(p.jersey) || 0,
  country: p.citizenshipCountry?.abbreviation || p.citizenship || '',
  photo: '', // la API ne fournit pas de portraits dans les effectifs
});

// Convertit un evenement fixture API vers le format match interne.
export const mapMatch = (event, leagueId, teams = {}) => {
  const comp = event.competitions?.[0] || {};
  const home = comp.competitors?.find((c) => c.homeAway === 'home');
  const away = comp.competitors?.find((c) => c.homeAway === 'away');
  const status = toFrenchStatus(comp.status?.type?.name, comp.status?.type?.detail, comp.status?.type?.state);
  const homeId = toNumber(home?.team?.id) || toNumber(home?.id);
  const awayId = toNumber(away?.team?.id) || toNumber(away?.id);
  const homeTeam = teams[homeId] || {};
  const awayTeam = teams[awayId] || {};
  return {
    id: toNumber(event.id),
    leagueId,
    homeClubId: homeId,
    awayClubId: awayId,
    homeTeam: home?.team?.displayName || home?.team?.name || homeTeam.name || home?.team?.abbreviation || `Equipe ${homeId || '?'}`,
    awayTeam: away?.team?.displayName || away?.team?.name || awayTeam.name || away?.team?.abbreviation || `Equipe ${awayId || '?'}`,
    homeLogo: logoFrom(home?.team || {}) || homeTeam.logo || '',
    awayLogo: logoFrom(away?.team || {}) || awayTeam.logo || '',
    date: localDate(comp.date || event.date),
    homeScore: status === 'A venir' ? null : Number(home?.score ?? 0),
    awayScore: status === 'A venir' ? null : Number(away?.score ?? 0),
    status,
    duration: Number(comp.status?.clock) > 0 ? Math.round(Number(comp.status.clock) / 60) : 90,
    scorers: [],
  };
};

// Convertit les donnees de classement API en lignes triees par points.
export const mapStandings = (data) => {
  const rows = [];
  (data.children || []).forEach((child) => {
    (child.standings?.entries || []).forEach((entry) => {
      // Lit une statistique numerique depuis l'entree de classement.
      const stat = (name) => entry.stats?.find((s) => s.name === name)?.displayValue ?? 0;
      rows.push({
        teamId: toNumber(entry.team?.id),
        team: entry.team?.displayName || entry.team?.name || '',
        abbreviation: entry.team?.abbreviation || '',
        logo: logoFrom(entry.team || {}),
        played: Number(stat('gamesPlayed')) || 0,
        wins: Number(stat('wins')) || 0,
        draws: Number(stat('ties')) || 0,
        losses: Number(stat('losses')) || 0,
        points: Number(stat('points')) || 0,
      });
    });
  });
  return [...rows].sort((a, b) => b.points - a.points || b.wins - a.wins);
};
