import { useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client";
import { useApiData } from "../api/hooks";
import { LoadingState, ErrorState, EmptyState } from "../components/States";
import GroupedMatchList from "../components/GroupedMatchList";
import JsonView from "../components/JsonView";
import { extractGroupedMatches } from "../utils/cricbuzzParsers";

const TABS = ["overview", "squads", "points", "venues", "stats"];
const LABELS = { overview: "Overview", squads: "Squads", points: "Points Table", venues: "Venues", stats: "Stats" };

export default function SeriesDetail() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl text-chalk mb-6">Series #{id}</h1>

      <div className="flex gap-1 border-b border-pitch-line mb-6 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`tab-btn ${activeTab === t ? "tab-btn-active" : ""}`}
          >
            {LABELS[t]}
          </button>
        ))}
      </div>

      {activeTab === "overview" && <OverviewTab id={id} />}
      {activeTab === "squads" && <SquadsTab id={id} />}
      {activeTab === "points" && <PointsTab id={id} />}
      {activeTab === "venues" && <VenuesTab id={id} />}
      {activeTab === "stats" && <StatsTab id={id} />}
    </div>
  );
}

function OverviewTab({ id }) {
  const { data, loading, error, reload } = useApiData(() => api.seriesDetail(id), [id]);
  if (loading) return <LoadingState label="Loading matches" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const groups = extractGroupedMatches(data, "matchDetails");
  return <GroupedMatchList groups={groups} />;
}

function SquadsTab({ id }) {
  const { data, loading, error, reload } = useApiData(() => api.seriesSquads(id), [id]);
  if (loading) return <LoadingState label="Loading squads" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const squads = data?.squads || data?.teamSquad || (Array.isArray(data) ? data : []);
  if (!Array.isArray(squads) || squads.length === 0) {
    return <JsonView data={data} title="Squads — raw response" />;
  }
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {squads.map((sq, i) => (
        <div key={sq.squadId ?? i} className="panel p-4">
          <p className="text-chalk font-medium mb-1">{sq.squadType || sq.teamName || `Squad ${i + 1}`}</p>
          <p className="text-sage text-sm">View full squad in match center once players are confirmed.</p>
        </div>
      ))}
    </div>
  );
}

function PointsTab({ id }) {
  const { data, loading, error, reload } = useApiData(() => api.seriesPointsTable(id), [id]);
  if (loading) return <LoadingState label="Loading points table" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const tableGroups = data?.pointsTable || (Array.isArray(data) ? data : []);
  const rows = tableGroups.flatMap((g) => g.pointsTableInfo || g.pointsTable || []);

  if (!rows.length) return <JsonView data={data} title="Points table — raw response" />;

  return (
    <div className="panel overflow-x-auto">
      <table className="w-full text-left min-w-[560px]">
        <thead>
          <tr className="border-b border-pitch-line text-sage text-xs uppercase tracking-wider">
            <th className="py-3 px-4">Team</th>
            <th className="py-3 px-4 text-center">M</th>
            <th className="py-3 px-4 text-center">W</th>
            <th className="py-3 px-4 text-center">L</th>
            <th className="py-3 px-4 text-center">NRR</th>
            <th className="py-3 px-4 text-right">Pts</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-pitch-line/50 last:border-0">
              <td className="py-3 px-4 text-chalk">{r.teamName || r.team}</td>
              <td className="py-3 px-4 text-center text-sage">{r.matchesPlayed ?? r.matches}</td>
              <td className="py-3 px-4 text-center text-sage">{r.matchesWon ?? r.won}</td>
              <td className="py-3 px-4 text-center text-sage">{r.matchesLost ?? r.lost}</td>
              <td className="py-3 px-4 text-center text-sage">{r.nrr}</td>
              <td className="py-3 px-4 text-right scoreboard text-flood">{r.points ?? r.pts}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function VenuesTab({ id }) {
  const { data, loading, error, reload } = useApiData(() => api.seriesVenues(id), [id]);
  if (loading) return <LoadingState label="Loading venues" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const venues = data?.venues || data?.venueList || (Array.isArray(data) ? data : []);
  if (!Array.isArray(venues) || venues.length === 0) {
    return <JsonView data={data} title="Venues — raw response" />;
  }
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {venues.map((v, i) => (
        <div key={v.id ?? i} className="panel p-4">
          <p className="text-chalk font-medium">{v.ground || v.name}</p>
          <p className="text-sage text-sm mt-1">{v.city}{v.country ? `, ${v.country}` : ""}</p>
        </div>
      ))}
    </div>
  );
}

function StatsTab({ id }) {
  const { data, loading, error, reload } = useApiData(() => api.seriesStats(id, "mostRuns"), [id]);
  if (loading) return <LoadingState label="Loading stats" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return <EmptyState />;
  return <JsonView data={data} title="Most Runs — raw response" />;
}
