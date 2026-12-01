# TP9 React / Redux — FIFA

A small FIFA management SPA built with React (Create React App) and classic Redux. Leagues, clubs, players, match fixtures, and standings come from the live [World Cup 26 football API](https://worldcup26.ir/football-api); local seed data remains only as an offline fallback.

The app manages **leagues**, **clubs**, **players**, and **matchs** with list, details, add, and edit pages. It also includes authentication (login / register / logout), a dashboard with entity counts and the next 5 matches, filters, column sorting, charts and insights, global search, a refresh button, and league standings.

## GitHub

- Code: <https://github.com/mraiess/react-work-path/tree/tp9>
- This README: <https://github.com/mraiess/react-work-path/blob/tp9/README.md>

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

The auth state starts empty, so a demo account is seeded in `src/store/authReducer.js`:

- **Email / username:** `admin`
- **Password:** `admin`

You can also register a new account from `/register`.

## Data

The dashboard dispatches `refreshAll()` on first load, and the refresh button in the navbar calls the same thunk. All data is normalized into the assignment's object shapes before it reaches the reducers.

```text
https://worldcup26.ir/get/soccer/leagues
https://worldcup26.ir/get/soccer/leagues/:slug/clubs
https://worldcup26.ir/get/soccer/leagues/:slug/clubs/:id
https://worldcup26.ir/get/soccer/leagues/:slug/standings
https://worldcup26.ir/get/soccer/fixtures?status=scheduled&limit=200
https://worldcup26.ir/get/soccer/meta
```

Match details are rendered from the normalized fixture already loaded into Redux; no extra fixture-detail request is needed. Player details come from the `roster` embedded in each club response. If an API request fails, the app keeps the previous state and falls back to local seed data where possible; a status badge and dashboard banner report partial/failed loads instead of silently showing stale data.

Because the API is public and read-only, add/edit forms still work as local Redux session operations so the assignment behavior is preserved. The API is CORS-enabled and needs no key.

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

- `src/store.js` — thin re-export of the split store in `src/store/` (keeps existing `./store` imports working).
- `src/store/` — Redux store split into `leagueReducer.js`, `clubReducer.js`, `playerReducer.js`, `matchReducer.js`, `authReducer.js`, the extras `standings` and `meta`, `rootReducer.js`, action creators, `loggerMiddleware.js`, `redux-thunk`, API mappers/thunks, concurrency-limited fetching, and offline seed data.
- `src/App.jsx` — app composition only: `Provider`, `BrowserRouter`, the root refresh effect, and all routes.
- `src/pages/` — page containers split by entity (`HomePage`, `LeaguesPage`, `ClubsPage`, `PlayersPage`, `MatchsPage`, `AuthPage`).
- `src/components/` — shared layout and presentational components: `Layout`, `GlobalSearch`, `DataStatus`, `InsightPanel`, `Bar`, `StandingTable`, cards, and form helpers.
- `src/hooks/` — reusable form and CRUD UI hooks.
- `src/utils/` — shared helpers for sorting, IDs, dates, images, and match teams.
- `src/App.css` — shared CSS for cards, grids, forms, filters, badges, navbar, charts, standings, and responsive layout. The premium visual direction combines the original **Dark Grid / Elliptical Green** preset from [tools.ui-layouts.com](https://tools.ui-layouts.com/) for the auth screen, bento/spotlight cards inspired by [ui.aceternity.com](https://ui.aceternity.com/), and glow/shimmer interactions inspired by [magicui.design](https://magicui.design/).

## Extras

- **Charts + insights** — dashboard bars show entity distribution and upcoming-fixture density.
- **Global search** — jump to matching leagues, clubs, players, or matchs from the navbar.
- **Refresh button** — re-runs `refreshAll()` without reloading the page.
- **League standings** — league details fetch and display the official table.
- **Enhanced looks** — premium dark theme, responsive cards, badges, glows, and empty/error states.
- **Soccer-ball loader** — loading and synchronisation states use the animated ball by [Pumbaa80 / Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Soccer_ball_animated.svg) (CC BY-SA 3.0), with a [static Commons fallback](https://commons.wikimedia.org/wiki/File:Soccer_ball.svg) for reduced-motion users.

The recognizable pre-live snapshot is tagged `before-live-api-and-extras`; compare it with the current `tp9` branch to review the API conversion and extras.

## Screenshots

Protected pages are shown after logging in with the demo account. Screenshots show the live API data and the current dark UI.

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
