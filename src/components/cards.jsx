import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FaEdit, FaEye, FaFutbol, FaTrophy, FaUser } from 'react-icons/fa';
import { byId, isImage, matchTeam, show } from '../utils/helpers';

export function LeagueCard({ league }) {
  return <div className="card item">
    <div className="card-top"><span className="badge">{league.status}</span><FaTrophy className="big-icon" /></div>
    <h3 title={league.name}>{league.name}</h3>
    <p className="muted" title={`${league.country} • ${league.season}`}>{league.country} • {league.season}</p>
    <div className="card-actions">
      <Link className="btn small" to={`/leagues/${league.id}`}><FaEye /> Détail</Link>
      <Link className="btn small ghost" to={`/leagues/${league.id}/edit`}><FaEdit /> Modifier</Link>
    </div>
  </div>;
}

export function ClubCard({ club }) {
  const players = useSelector((s) => s.players);
  return <div className="card item">
    <div className="card-top"><span className="badge">{players.filter((p) => p.clubId === club.id).length} joueurs</span>
      <span className="avatar">{isImage(club.logo) ? <img src={club.logo} alt="" /> : <FaFutbol />}</span></div>
    <h3 title={club.name}>{club.name}</h3>
    <p className="muted" title={`${club.abbreviation} • ${club.city}`}>{club.abbreviation} • {club.city}</p>
    <div className="card-actions">
      <Link className="btn small" to={`/clubs/${club.id}`}><FaEye /> Détail</Link>
      <Link className="btn small ghost" to={`/clubs/${club.id}/edit`}><FaEdit /> Modifier</Link>
    </div>
  </div>;
}

export function PlayerCard({ player }) {
  const clubs = useSelector((s) => s.clubs);
  return <div className="card item">
    <div className="card-top"><span className="badge">N° {show(player.number)}</span>
      <span className="avatar">{isImage(player.photo) ? <img src={player.photo} alt="" /> : <FaUser />}</span></div>
    <h3 title={player.name}>{player.name}</h3>
    <p className="muted" title={`${player.position} • ${byId(clubs, player.clubId)?.name || ''}`}>{player.position} • {byId(clubs, player.clubId)?.name}</p>
    <div className="card-actions">
      <Link className="btn small" to={`/players/${player.id}`}><FaEye /> Détail</Link>
      <Link className="btn small ghost" to={`/players/${player.id}/edit`}><FaEdit /> Modifier</Link>
    </div>
  </div>;
}

export function MatchCard({ match }) {
  const { clubs, leagues } = useSelector((s) => s);
  const done = match.status === 'Terminé';
  const home = matchTeam(match, 'home', clubs);
  const away = matchTeam(match, 'away', clubs);
  const teamBadge = (team) => <span className="avatar small-avatar">{isImage(team.logo) ? <img src={team.logo} alt="" /> : team.abbreviation?.slice(0, 2) || '⚽'}</span>;
  return <div className="card item">
    <div className="card-top"><span className="badge">{match.status}</span></div>
    <h3 className="match-teams" title={`${home.name} ${done ? `${show(match.homeScore)} - ${show(match.awayScore)}` : 'vs'} ${away.name}`}>
      <span className="team-side team-home" title={home.name}>
        <span className="team-name">{home.name}</span>{teamBadge(home)}
      </span>
      <span className="score">{done ? `${show(match.homeScore)} - ${show(match.awayScore)}` : 'vs'}</span>
      <span className="team-side team-away" title={away.name}>
        {teamBadge(away)}<span className="team-name">{away.name}</span>
      </span>
    </h3>
    <p className="muted" title={`${byId(leagues, match.leagueId)?.name || ''} • ${match.date}`}>{byId(leagues, match.leagueId)?.name} • {match.date}</p>
    <div className="card-actions">
      <Link className="btn small" to={`/matchs/${match.id}`}><FaEye /> Détail</Link>
      <Link className="btn small ghost" to={`/matchs/${match.id}/edit`}><FaEdit /> Modifier</Link>
    </div>
  </div>;
}
