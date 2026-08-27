import { useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client";
import { usePolling } from "../api/hooks";
import { LoadingState, ErrorState } from "../components/States";
import JsonView from "../components/JsonView";

const TABS = [
  { key: "info", label: "Overview", fetch: (id) => api.matchInfo(id), poll: true },
  { key: "scorecard", label: "Scorecard", fetch: (id) => api.matchScorecard(id), poll: true },
  { key: "commentary", label: "Commentary", fetch: (id) => api.matchCommentary(id), poll: true },
  { key: "overs", label: "Over by Over", fetch: (id) => api.matchOvers(id), poll: true },
  { key: "highlights", label: "Key Moments", fetch: (id) => api.matchHighlightsCommentary(id), poll: false },
];

export default function MatchCenter() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("info");
  const tab = TABS.find((t) => t.key === activeTab);

  const { data, loading, error, reload } = usePolling(
    () => tab.fetch(id),
    tab.poll ? 15000 : 300000,
    [id, activeTab]
  );

  const info = TABS[0].key === activeTab ? data : null;
  const matchInfo = info?.matchInfo || info?.matchHeader || info;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="panel p-5 mb-6">
        <p className="text-xs text-sage uppercase tracking-wider mb-1">
          {matchInfo?.seriesName || "Match Center"}
        </p>
        <h1 className="text-2xl text-chalk">
          {matchInfo?.team1?.name || matchInfo?.team1?.teamName || "Team A"}
          <span className="text-sage mx-2">vs</span>
          {matchInfo?.team2?.name || matchInfo?.team2?.teamName || "Team B"}
        </h1>
        {matchInfo?.status && <p className="text-flood mt-2 scoreboard text-sm">{matchInfo.status}</p>}
      </div>

      <div className="flex gap-1 border-b border-pitch-line mb-6 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`tab-btn ${activeTab === t.key ? "tab-btn-active" : ""}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading && <LoadingState label={`Loading ${tab.label.toLowerCase()}`} />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && !error && data && <JsonView data={data} title={`${tab.label} — raw response`} />}
    </div>
  );
}
