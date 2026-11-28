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
export const getJson = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`API ${response.status}`);
  return response.json();
};
