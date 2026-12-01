// ---- Action creators ----
// Cree une action d'ajout generique pour une entite (league/club/player/match).
export const add = (entity, payload) => ({ type: `${entity}/add`, payload });
// Cree une action de modification generique pour une entite.
export const edit = (entity, payload) => ({ type: `${entity}/edit`, payload });
// Cree une action de connexion avec identifiant et mot de passe.
export const login = (username, password) => ({ type: 'auth/login', payload: { username, password } });
// Cree une action d'inscription d'un nouvel utilisateur.
export const register = (user) => ({ type: 'auth/register', payload: user });
// Cree une action de deconnexion.
export const logout = () => ({ type: 'auth/logout' });
// Cree une action pour effacer l'erreur d'authentification.
export const clearError = () => ({ type: 'auth/clearError' });
