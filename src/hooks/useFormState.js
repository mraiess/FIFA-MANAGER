import { useState } from 'react';

// État de formulaire partagé par les pages d'ajout / d'édition.
export function useForm(initial) {
  const [form, setForm] = useState(initial);
  const change = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
  };
  return [form, change, setForm];
}
