// Hook partage pour la gestion d'etat des formulaires.
import { useState } from 'react';

// Etat de formulaire partage par les pages d'ajout / d'edition.
export function useForm(initial) {
  const [form, setForm] = useState(initial);
  const change = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
  };
  return [form, change, setForm];
}
