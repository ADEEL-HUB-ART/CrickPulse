import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useApiData } from "../api/hooks";
import { LoadingState, ErrorState, EmptyState } from "../components/States";

const PLAYER_TYPES = [
  { key: "batsmen", label: "Batsmen" },
  { key: "bowlers", label: "Bowlers" },
  { key: "allrounders", label: "All-rounders" },
  { key: "teams", label: "Teams" },
];

const FORMATS = ["test", "odi", "t20"];

export default function Rankings() {
  const [playerType, setPlayerType] = useState("batsmen");
  const [format, setFormat] = useState("test");

  const { data, loading, error, reload } = useApiData(
    () => api.rankings(playerType, format),
    [playerType, format]
  );

  const rows = data?.rank || data?.rankings || (Array.isArray(data) ? data : []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl text-chalk mb-6">ICC Rankings</h1>

      <div className="flex flex-wrap gap-2 mb-4">
        {PLAYER_TYPES.map((pt) => (
          <button
            key={pt.key}
            onClick={() => setPlayerType(pt.key)}
            className={`pill ${playerType === pt.key ? "bg-flood/15 text-flood" : "bg-pitch-panel text-sage"}`}
          >
            {pt.label}
          </button>
        ))}
      </div>

      <div className="flex gap-2 mb-8">
        {FORMATS.map((f) => (
          <button
            key={f}
            onClick={() => setFormat(f)}
            className={`pill uppercase ${format === f ? "bg-boundary/15 text-boundary" : "bg-pitch-panel text-sage"}`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading && <LoadingState label="Loading rankings" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && !error && (!Array.isArray(rows) || rows.length === 0) && (
        <EmptyState message="No ranking data returned for this combination." />
      )}

      {!loading && !error && Array.isArray(rows) && rows.length > 0 && (
        <div className="panel overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-pitch-line text-sage text-xs uppercase tracking-wider">
                <th className="py-3 px-4 w-16">Rank</th>
                <th className="py-3 px-4">
                  {playerType === "teams" ? "Team" : "Player"}
                </th>
                <th className="py-3 px-4 text-right w-24">Rating</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const name = r.name || r.teamName || r.playerName;
                const playerId = r.id || r.playerId;
                return (
                  <tr key={i} className="border-b border-pitch-line/50 last:border-0">
                    <td className="py-3 px-4 scoreboard text-flood">{r.rank || i + 1}</td>
                    <td className="py-3 px-4 text-chalk">
                      {playerType !== "teams" && playerId ? (
                        <Link to={`/players/${playerId}`} className="hover:text-flood transition-colors">
                          {name}
                        </Link>
                      ) : (
                        name
                      )}
                    </td>
                    <td className="py-3 px-4 text-right scoreboard text-chalk">{r.rating || r.points}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
