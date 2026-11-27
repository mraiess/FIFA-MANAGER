# TP9 React / Redux — FIFA

A small FIFA management SPA built with React (Create React App) and classic Redux.

The app manages **leagues**, **clubs**, **players**, and **matchs** with list, details, add, and edit pages. It also includes authentication (login / register / logout), a dashboard with entity counts and the next 5 matches, filters, and column sorting.

## Run locally

```bash
npm install
npm start
```

Open <http://localhost:3000>.

Production build:

```bash
npm run build
```

## Demo account

The auth state starts empty, so a demo account is seeded in `src/store.js`:

- **Email / username:** `admin`
- **Password:** `admin`

You can also register a new account from `/register`.

## Data

The initial leagues are fetched from:

```text
https://worldcup26.ir/get/soccer/leagues
```

If the API is unavailable, local seed data is used instead. Clubs, players, and matches use local demo data stored in the Redux store for the session.

## Routes

| Path | Description |
| --- | --- |
| `/` | Dashboard (counts + next 5 matches) |
| `/about` | About page |
| `/login` | Login |
| `/register` | Registration |
| `/logout` | Logout |
| `/leagues` | Leagues list |
| `/leagues/:id` | League details |
| `/addLeague` | Add a league |
| `/leagues/:id/edit` | Edit a league |
| `/clubs` | Clubs list |
| `/clubs/:id` | Club details |
| `/addclub` | Add a club |
| `/clubs/:id/edit` | Edit a club |
| `/players` | Players list |
| `/players/:id` | Player details |
| `/addplayer` | Add a player |
| `/players/:id/edit` | Edit a player |
| `/matchs` | Matches list |
| `/matchs/:id` | Match details |
| `/addMatch` | Add a match |
| `/matchs/:id/edit` | Edit a match |

The navbar is hidden on `/login` and `/register`. Add, edit, and logout routes require authentication; `loggerMiddleware` redirects anonymous users to `/login`.

## Code structure

- `src/store.js` — Redux store, 5 reducers (`leagues`, `clubs`, `players`, `matchs`, `auth`), `combineReducers`, action creators, `loggerMiddleware`, `redux-thunk`, seed data, and the leagues API thunk.
- `src/App.jsx` — all routes, pages, and simple presentational components.
- `src/App.css` — shared CSS for cards, grids, forms, filters, badges, navbar, and responsive layout. The premium visual direction combines the original **Dark Grid / Elliptical Green** preset from [tools.ui-layouts.com](https://tools.ui-layouts.com/) for the auth screen, bento/spotlight cards inspired by [ui.aceternity.com](https://ui.aceternity.com/), and glow/shimmer interactions inspired by [magicui.design](https://magicui.design/).

## Screenshots

Protected pages are shown after logging in with the demo account.

### Login

![Login page](docs/screenshots/login.png)

### Register

![Register page](docs/screenshots/register.png)

### Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### Leagues

![Leagues list](docs/screenshots/leagues.png)

### League details

![League details](docs/screenshots/league-details.png)

### Clubs

![Clubs list](docs/screenshots/clubs.png)

### Players

![Players list](docs/screenshots/players.png)

### Matchs

![Matchs list](docs/screenshots/matchs.png)

### Add a match

![Add match form](docs/screenshots/add-match.png)

### About

![About page](docs/screenshots/about.png)
