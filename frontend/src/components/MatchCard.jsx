import { Link } from "react-router-dom";
import { isLive, isComplete } from "../utils/cricbuzzParsers";

function ScoreRow({ team, score }) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-chalk font-medium truncate pr-3">{team || "TBD"}</span>
      {score ? (
        <span className="scoreboard text-flood text-lg shrink-0">
          {score.runs}
          <span className="text-sage">/{score.wickets ?? 0}</span>
          <span className="text-sage text-xs ml-1.5">({score.overs ?? 0})</span>
        </span>
      ) : (
        <span className="text-sage text-sm shrink-0">yet to bat</span>
      )}
    </div>
  );
}

export default function MatchCard({ match }) {
  const live = isLive(match);
  const complete = isComplete(match);

  return (
    <Link
      to={`/match/${match.matchId}`}
      className="panel p-4 flex flex-col gap-3 hover:border-flood/50 transition-colors"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs text-sage uppercase tracking-wider truncate pr-2">
          {match.seriesName} · {match.matchDesc}
        </span>
        {live && <span className="pill pill-live shrink-0">Live</span>}
        {!live && complete && (
          <span className="pill bg-pitch-line text-sage shrink-0">Final</span>
        )}
        {!live && !complete && (
          <span className="pill bg-boundary/15 text-boundary shrink-0">Upcoming</span>
        )}
      </div>

      <div className="space-y-1.5">
        <ScoreRow team={match.team1} score={match.team1Score} />
        <ScoreRow team={match.team2} score={match.team2Score} />
      </div>

      {match.status && (
        <p className="text-sm text-sage border-t border-pitch-line pt-2 mt-1">{match.status}</p>
      )}
    </Link>
  );
}
