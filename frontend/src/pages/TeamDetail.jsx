import { useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client";
import { useApiData } from "../api/hooks";
import { LoadingState, ErrorState, EmptyState } from "../components/States";
import GroupedMatchList from "../components/GroupedMatchList";
import JsonView from "../components/JsonView";
import { extractGroupedMatches } from "../utils/cricbuzzParsers";

const TABS = ["schedule", "results", "news", "stats"];
const LABELS = { schedule: "Schedule", results: "Results", news: "News", stats: "Stats" };

export default function TeamDetail() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("schedule");

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl text-chalk mb-6">Team #{id}</h1>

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

      {activeTab === "schedule" && <MatchesTab id={id} fetchFn={api.teamSchedule} emptyMsg="No upcoming fixtures." />}
      {activeTab === "results" && <MatchesTab id={id} fetchFn={api.teamResults} emptyMsg="No recent results." />}
      {activeTab === "news" && <NewsTab id={id} />}
      {activeTab === "stats" && <StatsTab id={id} />}
    </div>
  );
}

function MatchesTab({ id, fetchFn, emptyMsg }) {
  const { data, loading, error, reload } = useApiData(() => fetchFn(id), [id, fetchFn]);
  if (loading) return <LoadingState label="Loading matches" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const groups = extractGroupedMatches(data, "teamMatchesData");
  if (groups.length === 0) return <EmptyState message={emptyMsg} />;
  return <GroupedMatchList groups={groups} />;
}

function NewsTab({ id }) {
  const { data, loading, error, reload } = useApiData(() => api.teamNews(id), [id]);
  if (loading) return <LoadingState label="Loading news" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const stories = data?.storyList || (Array.isArray(data) ? data : []);
  const items = stories.map((s) => s.story || s).filter((s) => s && (s.hLine || s.headline));

  if (items.length === 0) return <JsonView data={data} title="News — raw response" />;

  return (
    <div className="space-y-3">
      {items.map((s, i) => (
        <div key={s.id ?? i} className="panel p-4">
          <p className="text-chalk font-medium">{s.hLine || s.headline}</p>
          {s.intro && <p className="text-sage text-sm mt-1.5">{s.intro}</p>}
        </div>
      ))}
    </div>
  );
}

function StatsTab({ id }) {
  const { data, loading, error, reload } = useApiData(() => api.teamStats(id, "mostRuns"), [id]);
  if (loading) return <LoadingState label="Loading stats" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  return <JsonView data={data} title="Most Runs — raw response" />;
}
