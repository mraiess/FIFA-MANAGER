import { useState } from 'react';

// État de formulaire minimal, partagé par les pages d'ajout / d'édition.
export function useFormState(initial) {
  const [form, setForm] = useState(initial);
  return [form, setForm];
}

// Variante avec gestionnaire de changement, pour les formulaires du sujet.
export function useForm(initial) {
  const [form, setForm] = useFormState(initial);
  const change = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
  };
  return [form, change, setForm];
}
