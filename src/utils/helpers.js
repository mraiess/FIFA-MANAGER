// ---- Petits utilitaires partages par les pages et composants ----
// Recherche un element par identifiant numerique dans une liste.
export const byId = (list, id) => list.find((x) => x.id === Number(id));
// Trie une liste par cle en respectant l'ordre alphabetique français.
export const sortBy = (list, key) => [...list].sort((a, b) => String(a[key] ?? '').localeCompare(String(b[key] ?? ''), 'fr'));
// Affiche une valeur ou un tiret quand elle est absente.
export const show = (v) => (v === null || v === undefined || v === '' ? '—' : v);
// Indique si une source correspond a une image distante HTTP(S).
export const isImage = (src) => Boolean(src) && String(src).startsWith('http');
// Formate une date ISO en date/heure lisible en français.
export const when = (value) => value ? new Date(value).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '—';
// Indique si une synchronisation de donnees est en cours ou jamais terminee.
export const isSyncing = (meta) => !meta.loadedAt || meta.loading || meta.loadingClubs || meta.loadingPlayers || meta.loadingMatchs;

// Resout l'equipe domicile/exterieur d'un match, avec repli sur les donnees du fixture API.
export const matchTeam = (match, side, clubs = []) => {
  const id = Number(side === 'home' ? match.homeClubId : match.awayClubId);
  const club = clubs.find((c) => c.id === id);
  const apiName = side === 'home' ? match.homeTeam : match.awayTeam;
  const apiLogo = side === 'home' ? match.homeLogo : match.awayLogo;
  const name = club?.name || apiName || `Equipe ${id || '?'}`;
  return { id, name, logo: club?.logo || apiLogo || '', abbreviation: club?.abbreviation || name.slice(0, 3).toUpperCase() };
};
