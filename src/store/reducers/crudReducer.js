// Fabrique un reducer CRUD generique (add/edit/delete/set) pour une entite donnee.
export const makeCrud = (seed) => (state = seed, action) => {
  switch (action.type) {
    // Ajoute un element en generant un id si necessaire.
    case `${action.entity}/add`: return [...state, { ...action.payload, id: action.payload.id ?? Math.max(0, ...state.map((x) => Number(x.id) || 0)) + 1 }];
    // Met a jour un element existant identifie par son id.
    case `${action.entity}/edit`: return state.map((x) => x.id === Number(action.payload.id) ? { ...x, ...action.payload } : x);
    // Supprime un element par id.
    case `${action.entity}/delete`: return state.filter((x) => x.id !== Number(action.payload));
    // Remplace entierement la collection.
    case `${action.entity}/set`: return action.payload;
    default: return state;
  }
};
