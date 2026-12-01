# Explications du code

Ce document rassemble les explications des fichiers, fonctions et composants du projet React « FIFA Manager ». Les repertoires generes `build/` et `node_modules/` sont exclus.

## Racine `src/`

### `src/index.js`
- **Rôle du fichier** : point d'entree DOM qui monte l'application React dans l'element `#root`.
- **`root.render(...)`** : cree la racine React et rend `<App />` en `React.StrictMode`.
- **`reportWebVitals()`** : declenche la collecte optionnelle des metriques Web Vitals.

### `src/App.jsx`
- **Rôle du fichier** : definit le routeur, les routes de l'application et le chargement initial des donnees.
- **`Root`** : composant racine qui dispatch `refreshAll()` au montage et declare les routes publiques (`/login`, `/register`, `/logout`) et les routes protegees sous `Layout`.
- **`App` (export default)** : monte le `Provider` Redux et le `BrowserRouter` autour de `Root`.

### `src/App.css`
- **Rôle du fichier** : styles globaux de l'application (mise en page, cartes, formulaires, navbar, responsive). Aucun commentaire de fonction/composant car fichier CSS.

### `src/index.css`
- **Rôle du fichier** : styles de base du document/body. Aucun commentaire de fonction/composant car fichier CSS.

### `src/App.test.js`
- **Rôle du fichier** : test CRA par defaut pour le rendu de l'application.
- **`test('renders learn react link', ...)`** : cas de test modele CRA ; il ne reflete pas l'UI actuelle.

### `src/reportWebVitals.js`
- **Rôle du fichier** : utilitaire CRA pour mesurer les performances Web Vitals.
- **`reportWebVitals(onPerfEntry)`** : charge dynamiquement `web-vitals` et envoie CLS, FID, FCP, LCP, TTFB au callback fourni.

### `src/setupTests.js`
- **Rôle du fichier** : configuration Jest DOM pour les assertions de test (`@testing-library/jest-dom`).

### `src/store.js`
- **Rôle du fichier** : point de compatibilite qui reexporte `./store/index` pour les anciens imports.

## `src/assets/`

### `src/assets/real-soccer-ball.svg` / `src/assets/real-soccer-ball-static.svg`
- **Rôle des fichiers** : ressources SVG du ballon anime/statique utilisees par les loaders et animations. Aucun composant/fonction JS.

### `src/logo.svg`
- **Rôle du fichier** : logo CRA par defaut. Ressource statique.

## `src/hooks/`

### `src/hooks/useFormState.js`
- **Rôle du fichier** : hook partage pour gerer l'etat des formulaires d'ajout/edition.
- **`useForm(initial)`** : initialise l'etat du formulaire, expose `change` pour mettre a jour un champ par `name`, et retourne `[form, change, setForm]`.

## `src/utils/`

### `src/utils/helpers.js`
- **Rôle du fichier** : petits utilitaires purs partages par les composants et pages.
- **`byId(list, id)`** : trouve un element par identifiant numerique.
- **`sortBy(list, key)`** : trie une copie de liste par cle avec `localeCompare('fr')`.
- **`show(v)`** : affiche une valeur ou `—` si elle est vide.
- **`isImage(src)`** : indique si la source est une URL HTTP(S).
- **`when(value)`** : formate une date en format court français.
- **`isSyncing(meta)`** : indique si une synchronisation est en cours ou jamais terminee.
- **`matchTeam(match, side, clubs)`** : resout l'equipe domicile/exterieur d'un match, avec repli sur les donnees du fixture API quand le club n'est pas encore charge.

## `src/components/`

### `src/components/Layout.jsx`
- **Rôle du fichier** : structure globale, garde d'authentification et deconnexion.
- **`LOGO_KICK_INTERVAL`** : intervalle (8 s) entre animations automatiques du ballon du logo.
- **`Protected`** : redirige vers `/login` si l'utilisateur n'est pas authentifie.
- **`Layout`** : barre de navigation, recherche globale, bouton de rafraîchissement, etat de synchro, lien de deconnexion et `Outlet` protege.
- **`Logout`** : dispatch `logout()` puis redirige vers `/login`.

### `src/components/cards.jsx`
- **Rôle du fichier** : cartes reutilisables pour les entites du domaine.
- **`LeagueCard({ league })`** : affiche nom, pays, saison, statut et liens detail/modification.
- **`ClubCard({ club })`** : affiche logo/abreviation, nombre de joueurs et actions.
- **`PlayerCard({ player })`** : affiche numero, photo, poste, club et actions.
- **`MatchCard({ match })`** : affiche equipes, score ou « vs », statut, date, championnat et actions.

### `src/components/common.jsx`
- **Rôle du fichier** : composants UI partages (mise en page, champs, etats, recherche, tableaux, graphiques).
- **`Page`** : enveloppe de page avec titre, sous-titre et actions.
- **`Stats`** : grille de cartes statistiques.
- **`Info`** : ligne label/valeur pour les details.
- **`Field`** : champ de formulaire avec libelle.
- **`FormButtons`** : boutons Retour/Enregistrer.
- **`Empty`** : message d'etat vide.
- **`BallLoader`** : loader anime avec ballon SVG (statique si reduction de mouvement).
- **`Loading`** : page de chargement.
- **`Skeleton`** : squelette de chargement grille/liste.
- **`DataStatus`** : indicateur de synchronisation (occupe/partiel/a jour).
- **`GlobalSearch`** : recherche globale sur ligues, clubs, joueurs et matchs avec navigation.
- **`StandingTable`** : tableau de classement.
- **`Bar`** : barre horizontale de visualisation.
- **`InsightPanel`** : panneau d'insights agreges (clubs couverts, repartition matchs, pays representes).
- **`TableShell`** : enveloppe de tableau avec colonnes.

## `src/pages/`

### `src/pages/AuthPage.jsx`
- **Rôle du fichier** : ecrans d'authentification de demonstration.
- **`BALL_KICK_INTERVAL`** : intervalle d'animation du ballon (8 s).
- **`AuthBall`** : ballon decoratif anime, desactive si `prefers-reduced-motion`.
- **`Login`** : formulaire de connexion ; dispatch `login`, redirige vers `/` si authentifie.
- **`Register`** : formulaire d'inscription ; dispatch `register` puis redirige vers `/login`.

### `src/pages/HomePage.jsx`
- **Rôle du fichier** : tableau de bord et page A propos.
- **`Home`** : affiche l'etat de synchro, stats globales, prochain match, matchs a venir et `InsightPanel`.
- **`About`** : presente le projet FIFA Manager.

### `src/pages/LeaguesPage.jsx`
- **Rôle du fichier** : CRUD/UI des championnats.
- **`LeaguesList`** : liste filtrable par pays et triable.
- **`LeagueForm`** : formulaire d'ajout/edition de championnat.
- **`LeagueDetails`** : detail, stats, clubs lies, chargement et affichage du classement.
- **`EditLeague`** : charge le championnat par id et rend `LeagueForm`.

### `src/pages/ClubsPage.jsx`
- **Rôle du fichier** : CRUD/UI des clubs.
- **`ClubsList`** : liste filtrable par championnat et nombre minimum de joueurs.
- **`ClubForm`** : formulaire d'ajout/edition de club.
- **`ClubDetails`** : detail du club, joueurs, matchs et statistiques.
- **`EditClub`** : charge le club par id et rend `ClubForm`.

### `src/pages/PlayersPage.jsx`
- **Rôle du fichier** : CRUD/UI des joueurs.
- **`PlayersList`** : liste filtrable par club/poste et triable.
- **`PlayerForm`** : formulaire d'ajout/edition de joueur.
- **`PlayerDetails`** : detail du joueur, club et matchs lies.
- **`EditPlayer`** : charge le joueur par id et rend `PlayerForm`.

### `src/pages/MatchsPage.jsx`
- **Rôle du fichier** : CRUD/UI des matchs.
- **`STATUSES`** : statuts possibles (`A venir`, `En cours`, `Termine`).
- **`MatchsList`** : liste filtrable par championnat/statut et triable.
- **`MatchForm`** : formulaire d'ajout/edition de match avec selection des clubs par ligue.
- **`MatchDetails`** : detail du match, score/statut et contexte championnat.
- **`EditMatch`** : charge le match par id et rend `MatchForm`.

## `src/store/`

### `src/store/index.js`
- **Rôle du fichier** : configure le store Redux.
- **`store`** : instance Redux creee avec `rootReducer`, `redux-thunk` et `loggerMiddleware`.
- **Reexports** : exporte `./actions` et `./api/thunks`.

### `src/store/actions.js`
- **Rôle du fichier** : action creators simples.
- **`add(entity, payload)`** : action generique d'ajout.
- **`edit(entity, payload)`** : action generique de modification.
- **`login(username, password)`** : action de connexion.
- **`register(user)`** : action d'inscription.
- **`logout()`** : action de deconnexion.
- **`clearError()`** : efface l'erreur d'authentification.

### `src/store/rootReducer.js`
- **Rôle du fichier** : combine les reducers de domaine.
- **`rootReducer`** : assemble `leagues`, `clubs`, `players`, `matchs`, `standings`, `meta`, `auth`.

### `src/store/seedData.js`
- **Rôle du fichier** : donnees de fallback hors ligne.
- **`leaguesSeed`** : championnats initiaux.
- **`clubsSeed`** : clubs initiaux.
- **`playersSeed`** : joueurs initiaux.
- **`matchsSeed`** : matchs initiaux.

## `src/store/middleware/`

### `src/store/middleware/loggerMiddleware.js`
- **Rôle du fichier** : middleware de journalisation et protection d'ecritures.
- **`loggerMiddleware`** : loggue les actions ; bloque `*/add` et `*/edit` si non authentifie et redirige vers `/login`.

## `src/store/reducers/`

### `src/store/reducers/crudReducer.js`
- **Rôle du fichier** : fabrique de reducers CRUD generiques.
- **`makeCrud(seed)`** : retourne un reducer gerant `add`, `edit`, `delete`, `set` pour une entite.

### `src/store/reducers/leagueReducer.js`
- **Rôle du fichier** : reducer des championnats.
- **`leaguesReducer`** : delegue au CRUD generique avec `leaguesSeed`.

### `src/store/reducers/clubReducer.js`
- **Rôle du fichier** : reducer des clubs.
- **`clubsReducer`** : delegue au CRUD generique avec `clubsSeed`.

### `src/store/reducers/playerReducer.js`
- **Rôle du fichier** : reducer des joueurs.
- **`playersReducer`** : delegue au CRUD generique avec `playersSeed`.

### `src/store/reducers/matchReducer.js`
- **Rôle du fichier** : reducer des matchs.
- **`matchsReducer`** : delegue au CRUD generique avec `matchsSeed`.

### `src/store/reducers/standingsReducer.js`
- **Rôle du fichier** : reducer des classements.
- **`standingsReducer`** : remplace les classements sur `standings/set`.

### `src/store/reducers/metaReducer.js`
- **Rôle du fichier** : reducer des metadonnees de synchronisation.
- **`metaReducer`** : gere les flags de chargement, les erreurs partielles et `loadedAt`.

### `src/store/reducers/authReducer.js`
- **Rôle du fichier** : reducer d'authentification de demonstration.
- **`initialAuth`** : etat initial avec compte `admin/admin`.
- **`authReducer`** : gere `register`, `login`, `logout`, `clearError`.

## `src/store/api/`

### `src/store/api/apiHelpers.js`
- **Rôle du fichier** : helpers API, conversion, cache TTL, file de requetes et retry 429.
- **`API`** : URL de base de l'API.
- **`toNumber(v)`** : extrait un nombre.
- **`toFrenchStatus(name, detail, state)`** : normalise le statut de match.
- **`toFrenchPosition(position)`** : normalise la position du joueur.
- **`logoFrom(obj)`** : recupere un logo.
- **`localDate(value)`** : formate une date pour `datetime-local`.
- **`apiLeagueId(state, numericId)`** : resout le slug de ligue depuis l'etat.
- **`sleep(ms)`** : pause asynchrone.
- **`enqueue(task)`** : serialise les requetes selon l'intervalle minimum.
- **`fetchAttempt(url, attempt)`** : fetch avec backoff sur 429.
- **`getJson(url)`** : GET JSON avec cache, deduplication en vol et file.
- **`clearApiCache()`** : vide le cache API.

### `src/store/api/mappers.js`
- **Rôle du fichier** : transforme les reponses API vers le format interne.
- **`mapLeague(l)`** : mappe un championnat.
- **`mapClub(c, leagueId, leagueSlug)`** : mappe un club.
- **`mapPlayer(p, clubId, leagueSlug)`** : mappe un joueur.
- **`mapMatch(event, leagueId, teams)`** : mappe un match/fixture.
- **`mapStandings(data)`** : mappe et trie les lignes de classement.

### `src/store/api/thunks.js`
- **Rôle du fichier** : orchestration des chargements API et synchronisation Redux.
- **`uniqueBy(list)`** : deduplique par id.
- **`FAMOUS_LEAGUES`** : ensemble des slugs de ligues exposees.
- **`MAX_REQUESTS`** : concurrence maximale des workers.
- **`mapLimited(items, limit, worker)`** : execute des workers avec concurrence limitee.
- **`reportErrors(dispatch, results, label)`** : dispatch une erreur partielle concise.
- **`settle(promise)`** : convertit une promesse en resultat ok/error.
- **`dedupe(name, thunk)`** : empeche les executions concurrentes d'un meme thunk.
- **`loadLeagues()`** : charge et filtre les championnats.
- **`loadClubs()`** : charge les clubs des championnats.
- **`loadPlayers()`** : charge les effectifs (limite aux premiers clubs).
- **`loadMatchs()`** : charge les fixtures programmes.
- **`loadLeagueStandings(leagueId)`** : charge le classement d'un championnat.
- **`fetchLeagues/fetchClubs/fetchPlayers/fetchMatchs/fetchLeagueStandings`** : thunks publics dedupliques.
- **`refreshAll()`** : vide le cache et enchaîne le rafraîchissement global.
