// Configuration du store Redux : assemble le reducer racine avec thunk et le middleware logger.
import { createStore, applyMiddleware } from 'redux';
import { thunk } from 'redux-thunk';
import rootReducer from './rootReducer';
import loggerMiddleware from './middleware/loggerMiddleware';

// Instance unique du store utilisee par l'application.
export const store = createStore(rootReducer, applyMiddleware(thunk, loggerMiddleware));

// Reexporte les actions et thunks pour simplifier les imports.
export * from './actions';
export * from './api/thunks';
