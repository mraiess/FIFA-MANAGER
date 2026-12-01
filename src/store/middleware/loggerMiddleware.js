// Middleware logger maison : journalise les actions et bloque les ecritures sans authentification.
// Intercepte chaque action, refuse */add et */edit si l'utilisateur n'est pas connecte.
const loggerMiddleware = ({ getState }) => (next) => (action) => {
  console.log('[logger]', action.type, action.payload ?? '');
  const isProtected = /\/(add|edit)$/.test(action.type);
  if (isProtected && !getState().auth.isAuthenticated) {
    console.warn('[logger] action refusee : utilisateur non connecte');
    if (typeof window !== 'undefined') window.location.assign('/login');
    return action;
  }
  return next(action);
};

export default loggerMiddleware;
