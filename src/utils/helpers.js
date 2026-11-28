// ---- Petits utilitaires ----
export const byId = (list, id) => list.find((x) => x.id === Number(id));
export const sortBy = (list, key) => [...list].sort((a, b) => String(a[key] ?? '').localeCompare(String(b[key] ?? ''), 'fr'));
export const show = (v) => (v === null || v === undefined || v === '' ? '—' : v);
export const isImage = (src) => Boolean(src) && String(src).startsWith('http');
export const when = (value) => value ? new Date(value).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '—';
export const isSyncing = (meta) => !meta.loadedAt || meta.loading || meta.loadingClubs || meta.loadingPlayers || meta.loadingMatchs;

// Les matchs de l'API peuvent arriver avant les clubs : on garde les noms/logos fournis par le fixture.
export const matchTeam = (match, side, clubs = []) => {
  const id = Number(side === 'home' ? match.homeClubId : match.awayClubId);
  const club = clubs.find((c) => c.id === id);
  const apiName = side === 'home' ? match.homeTeam : match.awayTeam;
  const apiLogo = side === 'home' ? match.homeLogo : match.awayLogo;
  const name = club?.name || apiName || `Équipe ${id || '?'}`;
  return { id, name, logo: club?.logo || apiLogo || '', abbreviation: club?.abbreviation || name.slice(0, 3).toUpperCase() };
};
