import { createStore, applyMiddleware } from 'redux';
import { thunk } from 'redux-thunk';
import rootReducer from './rootReducer';
import loggerMiddleware from './middleware/loggerMiddlware';

export const store = createStore(rootReducer, applyMiddleware(thunk, loggerMiddleware));

export * from './actions';
export * from './api/thunks';
