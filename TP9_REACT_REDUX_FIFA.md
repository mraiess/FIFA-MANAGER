# TP 9 Noté – FIFA

**ROYAUME DU MAROC**
Office de la Formation Professionnelle et de la Promotion du Travail

| | |
|---|---|
| **Formateur** | HAFSA MHAND OUAMMI |
| **Filière** | DEVOWFS |
| **Niveau** | 2ème Année |
| **Module** | M204 – Développer en FrontEnd |
| **Année de formation** | 2026/2027 |

---

## L'objectif

- Maîtriser l'utilisation de plusieurs réducteurs (`combineReducers`)
- Utiliser les middlewares :
  - Redux Thunk
  - `loggerMiddleware` : un middleware créé manuellement
- Utiliser le routage
- Connecter des composants React à Redux avec `useSelector` et `useDispatch`

## Contexte

Une fédération de football souhaite développer une application web permettant de centraliser la gestion de ses compétitions et des clubs qui y participent. L'application doit permettre aux administrateurs de gérer les leagues (championnats), les équipes, les joueurs et les matches organisés durant la saison.

Chaque league possède un nom, un pays et une saison. Elle regroupe plusieurs équipes qui s'affrontent au cours de différents matches. Chaque équipe possède un nom, une ville, un logo et un effectif composé de plusieurs joueurs. Un joueur est caractérisé par son nom, son âge, son poste et son numéro de maillot.

Les administrateurs doivent pouvoir consulter les informations des différentes leagues, ajouter et modifier des équipes, gérer les effectifs des clubs et programmer les matches. Pour chaque match, ils doivent sélectionner les deux équipes participantes, définir la date et le stade, puis enregistrer le score lorsque la rencontre est terminée.

L'application sera développée avec **React 18 et Redux classique**.

Toutes les données seront stockées dans le store Redux et gérées côté client.

Les données initiales vont être récupérées depuis l'API : <https://worldcup26.ir/>

## Fonctionnalités attendues

- **Authentification** :
  - Connexion
  - Déconnexion
  - Inscription
- **Navigation entre les pages** :
  - Accueil
  - Liste des championnats
  - Liste des clubs
  - Liste des joueurs
  - Liste des matchs
  - Login/logout
- **Filtrage des clubs par** :
  - Championnats
  - Nombre de joueurs
- **Affichage du** :
  - Détails d'un championnat
  - Ajouter un championnat
  - Modifier un championnat
  - Détails d'un club
  - Ajouter un club
  - Modifier un club
  - Détails d'un joueur
  - Ajouter un joueur
  - Modifier un joueur
  - Détails d'un match
  - Ajouter un match
  - Modifier un match

---

## Travail demandé

### Étape 1 : Initialisation du projet

1. Créer une application React avec l'outil `create-react-app`.
2. Installer la bibliothèque Redux.
3. Pour l'utilisation des icônes, on peut installer la bibliothèque React-icons (<https://react-icons.github.io/react-icons>).
4. Mettre en place la structure des dossiers et fichiers du projet.
5. Ajouter les routes suivantes :

| Route | Page |
|---|---|
| `/` | Accueil |
| `/about` | À propos |
| `/logout` | Déconnexion |
| `/login` | Connexion |
| `/register` | Inscription |
| `/leagues` | Liste des championnats |
| `/leagues/:id` | Détail d'un championnat |
| `/addLeague` | Ajouter un championnat |
| `/leagues/:id/edit` | Modifier un championnat |
| `/clubs` | Liste des clubs |
| `/clubs/:id` | Détail d'un club |
| `/addclub` | Ajouter un club |
| `/clubs/:id/edit` | Modifier un club |
| `/players` | Liste des joueurs |
| `/players/:id` | Détail d'un joueur |
| `/addplayer` | Ajouter un joueur |
| `/players/:id/edit` | Modifier un joueur |
| `/matchs` | Liste des matchs |
| `/matchs/:id` | Détail d'un match |
| `/addMatch` | Ajouter un match |
| `/matchs/:id/edit` | Modifier un match |

6. La barre de navigation doit contenir les éléments suivants :
   - **À gauche** :
     1. Logo/nomApp : redirige vers la page d'accueil
     2. À propos
     3. Championnats : redirige vers la page des championnats
     4. Clubs : redirige vers la page des clubs
     5. Matchs : redirige vers la page des compétitions
     6. Joueurs : redirige vers la page des joueurs
   - **À droite** :
     1. Déconnexion : qui effectue la déconnexion et redirige vers la page de connexion
7. La barre de navigation ne s'affiche pas dans la page de connexion et la page d'inscription.
8. La page d'accueil affiche :
   - Un dashboard des championnats, clubs, matchs à venir (upcoming matchs) et joueurs dans le store
   - La liste des 5 matchs à venir
9. La page « À propos » contient un texte de description.

### Étape 2 : Mise en place du store Redux

1. Créer les réducteurs :
   - `leagueReducer`
   - `clubReducer`
   - `playerReducer`
   - `matchReducer`
   - `authReducer`
2. Combiner les réducteurs.
3. Appliquer au store les middlewares :
   - `loggerMiddleware`
   - Redux Thunk

### Étape 3 : Gestion des championnats

1. **La page de création d'un championnat** :
   - Un formulaire pour la création d'un nouveau championnat
   - Un bouton de retour à la page des championnats
2. **La page de modification d'un championnat** :
   - Un formulaire pour la modification d'un championnat
   - Un bouton de retour à la page des championnats
3. **La page de détail d'un championnat** :
   - Statistiques : le nombre des matchs, le nombre des clubs
   - Le nom du championnat
   - Le pays du championnat
   - La saison du championnat : le nom et l'année
4. **La page liste des championnats** :
   - Un bouton « ajouter un championnat » qui redirige vers la page d'ajout d'un championnat
   - Le nombre total des championnats
   - Afficher la liste des championnats créés sous la forme de cartes, chaque carte contient :
     - Le nom du championnat
     - Le pays du championnat
     - La saison
     - Un bouton pour modifier le championnat
     - Un bouton pour afficher le détail du championnat

### Étape 4 : Gestion des clubs

1. **La page de création d'un club** :
   - Un formulaire pour la création d'un nouveau club
     - Le formulaire doit contenir une sélection pour le championnat
   - Un bouton de retour à la page des clubs
2. **La page de modification d'un club** :
   - Un formulaire pour la modification d'un club
   - Un bouton de retour à la page des clubs
3. **La page de détail d'un club** :
   - Statistiques : le nombre des joueurs, le nombre des matchs joués et le nombre des matchs gagnés
   - Le logo
   - Le nom et l'abréviation du club
   - Le pays et la ville du championnat
   - Le championnat
   - La liste des joueurs sous la forme de cartes similaires à la liste des joueurs
4. **La page liste des clubs** :
   - Un bouton « ajouter un club » qui redirige vers la page d'ajout d'un club
   - Le nombre total des clubs
   - Afficher la liste des clubs créés sous la forme de cartes, chaque carte contient :
     - Le logo du club
     - Le nom du club
     - Un bouton pour modifier le club
     - Un bouton pour afficher le détail du club

### Étape 5 : Gestion des joueurs

1. **La page de création d'un joueur** :
   - Un formulaire pour la création d'un nouveau joueur
     - Le formulaire doit contenir une sélection pour le club
   - Un bouton de retour à la page des joueurs
2. **La page de modification d'un joueur** :
   - Un formulaire pour la modification d'un joueur
   - Un bouton de retour à la page des joueurs
3. **La page de détail d'un joueur** :
   - Statistiques : le nombre des matchs joués et le nombre des buts
   - La photo
   - Le nom du joueur
   - Le pays d'origine
   - Le club
   - Position
   - Numéro du joueur
4. **La page liste des joueurs** :
   - Un bouton « ajouter un joueur » qui redirige vers la page d'ajout d'un joueur
   - Le nombre total des joueurs
   - Afficher la liste des joueurs créés sous la forme de cartes, chaque carte contient :
     - La photo du joueur
     - Le nom du joueur
     - Le numéro du joueur
     - Un bouton pour modifier le joueur
     - Un bouton pour afficher le détail du joueur

### Étape 6 : Gestion des matchs

1. **La page de création d'un match** :
   - Un formulaire pour la création d'un nouveau match
     - Le formulaire doit contenir une sélection pour le championnat
     - Le formulaire doit contenir 2 sélections pour les clubs du championnat choisi, en précisant le club à domicile (المستضيف)
     - La date et l'heure
     - Le statut par défaut « à venir »
   - Un bouton de retour à la page des matchs
2. **La page de modification d'un match** :
   - Un formulaire pour la modification d'un match en ajoutant :
     - Le score pour chaque club
     - Les joueurs qui ont marqué les buts
     - La durée jouée en minutes
     - Le statut
   - Un bouton de retour à la page des matchs
3. **La page de détail d'un match** :
   - Le club gagnant
   - Le nom du championnat
   - Le pays
   - La date du match
   - La durée du match (si le statut du match est « à venir », la durée = 0)
   - Le statut
   - Le club à domicile avec :
     - Le score (si le statut du match est « à venir », la durée = 0)
     - Les joueurs marquant les buts (si le statut du match est « à venir », la durée = 0)
   - Le club à l'extérieur avec :
     - Le score (si le statut du match est « à venir », la durée = 0)
     - Les joueurs marquant les buts (si le statut du match est « à venir », la durée = 0)
4. **La page liste des matchs** :
   - Un bouton « ajouter un match » qui redirige vers la page d'ajout d'un match
   - Le nombre total des matchs
   - Afficher la liste des matchs créés sous la forme de cartes, chaque carte contient :
     - Les clubs participants
     - Le statut
     - Si le statut est « terminé », afficher les résultats
     - Un bouton pour modifier le match
     - Un bouton pour afficher le détail du match

### Étape 7 : Authentification

1. Au démarrage de l'application, le composant **Login** sera affiché, contenant :
   - 2 champs de texte : nom d'utilisateur et mot de passe
   - Un bouton « se connecter »
   - Un lien qui redirige vers la page d'inscription, ayant le texte : « Si vous n'êtes pas inscrit, inscrivez-vous maintenant !!! »
2. Le bouton « se connecter » vérifie si les coordonnées insérées existent dans la liste des utilisateurs :
   - Si l'utilisateur existe, rediriger vers l'accueil
   - Sinon, afficher un message d'erreur : « login ou mot de passe n'est pas valide »
3. La page d'inscription est composée de :
   - Nom
   - Prénom
   - Nom d'utilisateur
   - Email
   - Mot de passe
   - Confirmation du mot de passe
   - Bouton « S'inscrire » qui enregistre l'utilisateur puis redirige vers la page login

### Étape 8 : Mise en place des middlewares

1. Créer le middleware `loggerMiddleware.js` qui vérifie si l'utilisateur est connecté ; s'il n'est pas connecté, il sera redirigé vers la page login.
2. Installer le package du middleware : `redux-thunk`.

### Étape 9 : Implémentation des filtres

1. Ajouter un filtre par page de liste.
2. Ajouter un filtre d'ordre par page de liste.

## Le livrable

Un lien GitHub contenant :

- Le code
- Des captures d'écran dans le `README.md` (vous pouvez créer plusieurs fichiers README)

---

## Annexe

### 1. API des championnats

<https://worldcup26.ir/get/soccer/leagues> pour récupérer la liste des championnats.

### 2. Structure des objets

```js
user = {
  nom: "Doe",
  prenom: "John",
  username: "johndoe",
  email: "john.doe@example.com",
  password: "securepassword123",
}
```

### 3. État initial des réducteurs

#### a. Auth state

```js
{
  isAuthenticated: false,
  user: null,
  users: [],
}
```

#### b. League initial state

Pour les championnats, récupérer la liste initiale depuis l'API, puis restructurer l'objet de la manière suivante :

```js
leagues: [
  {
    id: 1,
    name: "Premier League",
    country: "Angleterre",
    season: "2026-27 English Premier League",
    year: 2026,
    statistics: {
      matchs: 15,
      clubs: 20,
    },
    status: "active",
  },
  {
    id: 2,
    name: "La Liga",
    country: "Espagne",
    season: "2026-27 Spanish LALIGA",
    year: 2026,
    statistics: {
      matchs: 15,
      clubs: 20,
    },
    status: "active",
  },
  {
    id: 3,
    name: "Botola Pro",
    country: "Maroc",
    season: "2026-27 Botola",
    year: 2026,
    statistics: {
      matchs: 15,
      clubs: 20,
    },
    status: "active",
  },
  {
    id: 4,
    name: "Serie A",
    country: "Italie",
    season: "2026-27 Italian Serie a",
    year: 2026,
    statistics: {
      matchs: 15,
      clubs: 20,
    },
    status: "suspendu",
  },
];
```

#### c. Club state

```js
clubs: [
  { id: 1, name: "Manchester City", country: "Angleterre", leagueId: 1 },
  { id: 2, name: "Arsenal", country: "Angleterre", leagueId: 1 },
  { id: 3, name: "Real Madrid", country: "Espagne", leagueId: 2 },
  { id: 4, name: "FC Barcelona", country: "Espagne", leagueId: 2 },
  { id: 5, name: "Wydad AC", country: "Maroc", leagueId: 3 },
  { id: 6, name: "Raja CA", country: "Maroc", leagueId: 3 },
  { id: 7, name: "AC Milan", country: "Italie", leagueId: 4 }
],
```

#### d. Player state

```js
players: [
  { id: 1, name: "Erling Haaland", position: "Attaquant", clubId: 1, age: 25 },
  { id: 2, name: "Phil Foden", position: "Milieu", clubId: 1, age: 25 },
  { id: 3, name: "Bukayo Saka", position: "Attaquant", clubId: 2, age: 24 },
  { id: 4, name: "Jude Bellingham", position: "Milieu", clubId: 3, age: 22 },
  { id: 5, name: "Lamine Yamal", position: "Attaquant", clubId: 4, age: 18 },
  { id: 6, name: "Yahia Attiyat Allah", position: "Défenseur", clubId: 5, age: 31 },
  { id: 7, name: "Rafael Leão", position: "Attaquant", clubId: 7, age: 26 }
],
```

#### e. Match state

```js
matchs: [
  {
    id: 1,
    leagueId: 1,
    homeClubId: 1,
    awayClubId: 2,
    date: "2026-01-10",
    homeScore: 2,
    awayScore: 1,
    status: "Terminé"
  },
  {
    id: 2,
    leagueId: 2,
    homeClubId: 3,
    awayClubId: 4,
    date: "2026-01-15",
    homeScore: 2,
    awayScore: 2,
    status: "Terminé"
  },
  {
    id: 3,
    leagueId: 3,
    homeClubId: 5,
    awayClubId: 6,
    date: "2026-11-22",
    homeScore: null,
    awayScore: null,
    status: "À venir"
  },
  {
    id: 4,
    leagueId: 4,
    homeClubId: 7,
    awayClubId: 3,
    date: "2026-11-25",
    homeScore: null,
    awayScore: null,
    status: "À venir"
  },
  {
    id: 5,
    leagueId: 1,
    homeClubId: 2,
    awayClubId: 1,
    date: "2026-11-28",
    homeScore: null,
    awayScore: null,
    status: "À venir"
  }
]
```

> **NB** : vous pouvez ajuster les objets et leurs structures selon votre besoin.
