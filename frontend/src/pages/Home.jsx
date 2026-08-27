import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useApiData, usePolling } from "../api/hooks";
import { extractMatches, extractGroupedMatches, isLive, matchesQuery } from "../utils/cricbuzzParsers";
import MatchCard from "../components/MatchCard";
import { LoadingState, ErrorState, EmptyState } from "../components/States";

export default function Home() {
  const [query, setQuery] = useState("");

  const { data: recentData, loading: recentLoading, error: recentError, reload } = usePolling(api.matchesRecent, 20000);
  const { data: scheduleData } = useApiData(api.scheduleInternational, []);
  const { data: trending } = useApiData(api.trendingPlayers, []);

  const recentMatches = extractMatches(recentData);
  const upcomingGroups = extractGroupedMatches(scheduleData, "matchScheduleMap");
  const upcomingMatches = upcomingGroups.flatMap((g) => g.matches);

  const allMatches = useMemo(() => {
    const seen = new Set();
    const combined = [];
    for (const m of [...recentMatches, ...upcomingMatches]) {
      if (m.matchId && !seen.has(m.matchId)) {
        seen.add(m.matchId);
        combined.push(m);
      }
    }
    return combined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recentData, scheduleData]);

  const filtered = query ? allMatches.filter((m) => matchesQuery(m, query)) : recentMatches;
  const live = filtered.filter(isLive);
  const others = filtered.filter((m) => !isLive(m));

  return (
    <div>
      <section className="border-b border-pitch-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
          <p className="pill bg-flood/10 text-flood mb-5">
            {live.length > 0 ? `${live.length} match${live.length > 1 ? "es" : ""} in progress` : "Scoreboard is live"}
          </p>
          <h1 className="text-4xl sm:text-6xl text-chalk leading-[1.05] max-w-3xl">
            Every run, wicket, and over —
            <span className="text-flood"> the moment it happens.</span>
          </h1>
          <p className="text-sage mt-5 max-w-xl text-lg mb-8">
            Live scores, ball-by-ball detail, full player stats, and series
            standings from grounds around the world.
          </p>

          <form onSubmit={(e) => e.preventDefault()} className="flex gap-2 max-w-md">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a matchup — e.g. Pak vs Eng"
              className="flex-1 bg-pitch-panel border border-pitch-line rounded-lg px-4 py-2.5 text-chalk placeholder:text-sage/60 focus:outline-none focus:border-flood"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="pill bg-pitch-panel text-sage hover:text-chalk transition-colors px-4"
              >
                Clear
              </button>
            )}
          </form>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-14">
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-2xl text-chalk">{query ? `Matches for "${query}"` : "Matches"}</h2>
            {!query && (
              <button onClick={reload} className="text-sm text-sage hover:text-flood transition-colors">
                Refresh
              </button>
            )}
          </div>

          {recentLoading && <LoadingState label="Fetching the latest scores" />}
          {recentError && <ErrorState message={recentError} onRetry={reload} />}

          {!recentLoading && !recentError && filtered.length === 0 && (
            <EmptyState
              message={
                query
                  ? `No live, recent, or upcoming match found for "${query}". Try just one team name.`
                  : "No matches returned right now — check back shortly."
              }
            />
          )}

          {!recentLoading && !recentError && filtered.length > 0 && (
            <>
              {query && live.length === 0 && (
                <p className="text-sage text-sm mb-4">
                  No current match for this matchup — showing recent results and upcoming fixtures instead.
                </p>
              )}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...live, ...others].map((m, i) => (
                  <MatchCard key={m.matchId ?? i} match={m} />
                ))}
              </div>
            </>
          )}
        </section>

        {!query && trending && (
          <section>
            <h2 className="text-2xl text-chalk mb-5">Trending players</h2>
            <TrendingStrip data={trending} />
          </section>
        )}

        {!query && (
          <section className="grid sm:grid-cols-3 gap-4">
            <QuickLink to="/rankings" title="ICC Rankings" desc="Test, ODI, and T20 team & player standings" />
            <QuickLink to="/series" title="Series" desc="Squads, points tables, and series stats" />
            <QuickLink to="/stats" title="Top Stats" desc="Most runs, most wickets, and record charts" />
          </section>
        )}
      </div>
    </div>
  );
}

function QuickLink({ to, title, desc }) {
  return (
    <Link to={to} className="panel p-5 hover:border-flood/50 transition-colors">
      <h3 className="text-lg text-chalk mb-1">{title}</h3>
      <p className="text-sage text-sm">{desc}</p>
    </Link>
  );
}

function TrendingStrip({ data }) {
  const list = data?.player || data?.players || (Array.isArray(data) ? data : []);
  if (!Array.isArray(list) || list.length === 0) {
    return <p className="text-sage text-sm">Trending players will appear here.</p>;
  }
  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {list.slice(0, 10).map((p, i) => {
        const id = p.id || p.playerId;
        const name = p.name || p.fullName || p.title || `Player ${id}`;
        return (
          <Link
            key={id ?? i}
            to={id ? `/players/${id}` : "/players"}
            className="panel px-4 py-3 shrink-0 hover:border-flood/50 transition-colors"
          >
            <p className="text-chalk font-medium whitespace-nowrap">{name}</p>
            {p.teamName && <p className="text-sage text-xs mt-0.5">{p.teamName}</p>}
          </Link>
        );
      })}
    </div>
  );
}
