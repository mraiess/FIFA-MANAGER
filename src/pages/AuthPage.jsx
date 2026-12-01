// Pages d'authentification : animation de ballon, connexion et inscription.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaFutbol } from 'react-icons/fa';
import { clearError, login, register } from '../store';
import { Field } from '../components/common';

// Intervalle entre les animations automatiques du ballon sur les pages auth.
const BALL_KICK_INTERVAL = 8000;

// Ballon anime decoratif affiche sur les ecrans de connexion/inscription.
function AuthBall() {
  const ballRef = useRef(null);

  const kick = useCallback(() => {
    const ball = ballRef.current;
    if (!ball || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    ball.classList.remove('is-kicking');
    void ball.getBoundingClientRect();
    ball.classList.add('is-kicking');
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const intro = window.setTimeout(kick, 450);
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') kick();
    }, BALL_KICK_INTERVAL);
    return () => {
      window.clearTimeout(intro);
      window.clearInterval(id);
    };
  }, [kick]);

  return <span
    className="auth-ball"
    ref={ballRef}
    aria-hidden="true"
    title="Coup de pied !"
    onClick={kick}
    onAnimationEnd={(event) => {
      if (event.target === event.currentTarget) {
        event.currentTarget.classList.remove('is-kicking');
      }
    }}
  >
    <FaFutbol />
  </span>;
}

// Formulaire de connexion : authentifie l'utilisateur via le store Redux.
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
    <div className="auth-logo"><AuthBall /></div><h1>Connexion</h1>
    <p className="muted">Compte de demonstration : admin / admin</p>
    <Field label="Nom utilisateur"><input value={username} onChange={(e) => { setUsername(e.target.value); dispatch(clearError()); }} required /></Field>
    <Field label="Mot de passe"><input type="password" value={password} onChange={(e) => { setPassword(e.target.value); dispatch(clearError()); }} required /></Field>
    {auth.error && <p className="error">{auth.error}</p>}
    <button className="btn block" type="submit">Se connecter</button>
    <Link className="auth-link" to="/register">Si vous n'etes pas inscrit, inscrivez-vous maintenant !!!</Link>
  </form></div>;
}

// Formulaire d'inscription : cree un utilisateur local puis redirige vers la connexion.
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
    <div className="auth-logo"><AuthBall /></div><h1>Inscription</h1>
    {[['nom', 'Nom'], ['prenom', 'Prenom'], ['username', 'Nom utilisateur'], ['email', 'Email'], ['password', 'Mot de passe'], ['confirm', 'Confirmation mot de passe']].map(([name, label]) =>
      <Field key={name} label={label}><input type={name.includes('password') || name === 'confirm' ? 'password' : name === 'email' ? 'email' : 'text'} name={name} value={form[name]} onChange={change} required /></Field>)}
    {error && <p className="error">{error}</p>}
    <button className="btn block" type="submit">S'inscrire</button>
    <Link className="auth-link" to="/login">Deja inscrit ? Se connecter</Link>
  </form></div>;
}
