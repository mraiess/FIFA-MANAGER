import { useMemo, useState } from 'react';
import { sortBy } from '../utils/helpers';

// Recherche + tri génériques pour les listes CRUD.
export function useCrudUI(items, toText = () => '', initialSort = 'id') {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState(initialSort);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q ? items.filter((item) => toText(item).toLowerCase().includes(q)) : items;
    return sort === 'id'
      ? [...filtered].sort((a, b) => Number(a.id) - Number(b.id))
      : sortBy(filtered, sort);
  }, [items, query, sort, toText]);

  return { query, setQuery, sort, setSort, rows };
}
