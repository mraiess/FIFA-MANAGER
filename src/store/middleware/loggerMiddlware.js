// Middleware logger maison : protège les actions */add et */edit.
const loggerMiddleware = ({ getState }) => (next) => (action) => {
  console.log('[logger]', action.type, action.payload ?? '');
  const isProtected = /\/(add|edit)$/.test(action.type);
  if (isProtected && !getState().auth.isAuthenticated) {
    console.warn('[logger] action refusée : utilisateur non connecté');
    if (typeof window !== 'undefined') window.location.assign('/login');
    return action;
  }
  return next(action);
};

export default loggerMiddleware;
