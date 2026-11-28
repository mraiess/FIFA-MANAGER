export const makeCrud = (seed) => (state = seed, action) => {
  switch (action.type) {
    case `${action.entity}/add`: return [...state, { ...action.payload, id: action.payload.id ?? Math.max(0, ...state.map((x) => Number(x.id) || 0)) + 1 }];
    case `${action.entity}/edit`: return state.map((x) => x.id === Number(action.payload.id) ? { ...x, ...action.payload } : x);
    case `${action.entity}/delete`: return state.filter((x) => x.id !== Number(action.payload));
    case `${action.entity}/set`: return action.payload;
    default: return state;
  }
};
