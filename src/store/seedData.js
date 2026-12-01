// Donnees de depart (fallback hors ligne, structurees comme dans le sujet).

// Championnats initiaux utilises avant la premiere synchronisation API.
export const leaguesSeed = [
  { id: 1, name: 'Premier League', country: 'Angleterre', season: '2026-27 English Premier League', year: 2026, statistics: { matchs: 15, clubs: 20 }, status: 'active' },
  { id: 2, name: 'La Liga', country: 'Espagne', season: '2026-27 Spanish LALIGA', year: 2026, statistics: { matchs: 15, clubs: 20 }, status: 'active' },
  { id: 3, name: 'Botola Pro', country: 'Maroc', season: '2026-27 Botola', year: 2026, statistics: { matchs: 15, clubs: 20 }, status: 'active' },
  { id: 4, name: 'Serie A', country: 'Italie', season: '2026-27 Italian Serie A', year: 2026, statistics: { matchs: 15, clubs: 20 }, status: 'suspendu' },
];

// Clubs initiaux lies aux championnats de demonstration.
export const clubsSeed = [
  { id: 1, name: 'Manchester City', abbreviation: 'MCI', city: 'Manchester', country: 'Angleterre', logo: '', leagueId: 1 },
  { id: 2, name: 'Arsenal', abbreviation: 'ARS', city: 'Londres', country: 'Angleterre', logo: '', leagueId: 1 },
  { id: 3, name: 'Real Madrid', abbreviation: 'RMA', city: 'Madrid', country: 'Espagne', logo: '', leagueId: 2 },
  { id: 4, name: 'Barcelona', abbreviation: 'BAR', city: 'Barcelone', country: 'Espagne', logo: '', leagueId: 2 },
  { id: 5, name: 'Raja Casablanca', abbreviation: 'RCA', city: 'Casablanca', country: 'Maroc', logo: '', leagueId: 3 },
  { id: 6, name: 'Wydad AC', abbreviation: 'WAC', city: 'Casablanca', country: 'Maroc', logo: '', leagueId: 3 },
  { id: 7, name: 'Juventus', abbreviation: 'JUV', city: 'Turin', country: 'Italie', logo: '', leagueId: 4 },
  { id: 8, name: 'AC Milan', abbreviation: 'MIL', city: 'Milan', country: 'Italie', logo: '', leagueId: 4 },
];

// Joueurs initiaux lies aux clubs de demonstration.
export const playersSeed = [
  { id: 1, name: 'Erling Haaland', position: 'Attaquant', clubId: 1, age: 26, number: 9, country: 'Norvege', photo: '' },
  { id: 2, name: 'Kevin De Bruyne', position: 'Milieu', clubId: 1, age: 35, number: 17, country: 'Belgique', photo: '' },
  { id: 3, name: 'Bukayo Saka', position: 'Attaquant', clubId: 2, age: 25, number: 7, country: 'Angleterre', photo: '' },
  { id: 4, name: 'Martin Ødegaard', position: 'Milieu', clubId: 2, age: 27, number: 8, country: 'Norvege', photo: '' },
  { id: 5, name: 'Kylian Mbappe', position: 'Attaquant', clubId: 3, age: 27, number: 9, country: 'France', photo: '' },
  { id: 6, name: 'Jude Bellingham', position: 'Milieu', clubId: 3, age: 23, number: 5, country: 'Angleterre', photo: '' },
  { id: 7, name: 'Lamine Yamal', position: 'Attaquant', clubId: 4, age: 19, number: 19, country: 'Espagne', photo: '' },
  { id: 8, name: 'Pedri', position: 'Milieu', clubId: 4, age: 23, number: 8, country: 'Espagne', photo: '' },
];

// Matchs initiaux utilises comme fallback hors ligne.
export const matchsSeed = [
  { id: 1, leagueId: 1, homeClubId: 1, awayClubId: 2, date: '2026-12-06T17:30', homeScore: null, awayScore: null, status: 'A venir', duration: 0, scorers: [] },
  { id: 2, leagueId: 1, homeClubId: 2, awayClubId: 1, date: '2026-12-13T16:00', homeScore: null, awayScore: null, status: 'A venir', duration: 0, scorers: [] },
  { id: 3, leagueId: 2, homeClubId: 3, awayClubId: 4, date: '2026-12-07T21:00', homeScore: null, awayScore: null, status: 'A venir', duration: 0, scorers: [] },
  { id: 4, leagueId: 3, homeClubId: 5, awayClubId: 6, date: '2026-12-05T19:00', homeScore: null, awayScore: null, status: 'A venir', duration: 0, scorers: [] },
  { id: 5, leagueId: 4, homeClubId: 7, awayClubId: 8, date: '2026-12-08T20:45', homeScore: null, awayScore: null, status: 'A venir', duration: 0, scorers: [] },
];
