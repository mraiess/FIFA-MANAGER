import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaFutbol } from 'react-icons/fa';
import { clearError, login, register } from '../store';
import { Field } from '../components/common';

export function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useSelector((s) => s.auth);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  useEffect(() => { if (auth.isAuthenticated) navigate('/', { replace: true }); }, [auth.isAuthenticated, navigate]);
  const submit = (e) => {
    e.preventDefault();
    const ok = auth.users.some((u) => u.username === username && u.password === password);
    dispatch(login(username, password));
    if (ok) navigate('/');
  };
  return <div className="auth-page"><form className="card auth-card" onSubmit={submit}>
    <div className="auth-logo"><FaFutbol /></div><h1>Connexion</h1>
    <p className="muted">Compte de démonstration : admin / admin</p>
    <Field label="Nom utilisateur"><input value={username} onChange={(e) => { setUsername(e.target.value); dispatch(clearError()); }} required /></Field>
    <Field label="Mot de passe"><input type="password" value={password} onChange={(e) => { setPassword(e.target.value); dispatch(clearError()); }} required /></Field>
    {auth.error && <p className="error">{auth.error}</p>}
    <button className="btn block" type="submit">Se connecter</button>
    <Link className="auth-link" to="/register">Si vous n'êtes pas inscrit, inscrivez-vous maintenant !!!</Link>
  </form></div>;
}

export function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nom: '', prenom: '', username: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { setError('Les mots de passe ne correspondent pas'); return; }
    const { confirm, ...user } = form;
    dispatch(register(user));
    navigate('/login');
  };
  return <div className="auth-page"><form className="card auth-card" onSubmit={submit}>
    <div className="auth-logo"><FaFutbol /></div><h1>Inscription</h1>
    {[['nom', 'Nom'], ['prenom', 'Prénom'], ['username', 'Nom utilisateur'], ['email', 'Email'], ['password', 'Mot de passe'], ['confirm', 'Confirmation mot de passe']].map(([name, label]) =>
      <Field key={name} label={label}><input type={name.includes('password') || name === 'confirm' ? 'password' : name === 'email' ? 'email' : 'text'} name={name} value={form[name]} onChange={change} required /></Field>)}
    {error && <p className="error">{error}</p>}
    <button className="btn block" type="submit">S'inscrire</button>
    <Link className="auth-link" to="/login">Déjà inscrit ? Se connecter</Link>
  </form></div>;
}
