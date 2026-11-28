// ---- Action creators ----
export const add = (entity, payload) => ({ type: `${entity}/add`, payload });
export const edit = (entity, payload) => ({ type: `${entity}/edit`, payload });
export const login = (username, password) => ({ type: 'auth/login', payload: { username, password } });
export const register = (user) => ({ type: 'auth/register', payload: user });
export const logout = () => ({ type: 'auth/logout' });
export const clearError = () => ({ type: 'auth/clearError' });
