import { useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client";
import { useApiData } from "../api/hooks";
import { LoadingState, ErrorState } from "../components/States";
import JsonView from "../components/JsonView";

const TABS = [
  { key: "info", label: "Overview", fetch: (id) => api.venueInfo(id) },
  { key: "stats", label: "Ground Stats", fetch: (id) => api.venueStats(id) },
  { key: "matches", label: "Matches", fetch: (id) => api.venueMatches(id) },
];

export default function VenueDetail() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("info");
  const tab = TABS.find((t) => t.key === activeTab);
  const { data, loading, error, reload } = useApiData(() => tab.fetch(id), [id, activeTab]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl text-chalk mb-6">Venue #{id}</h1>

      <div className="flex gap-1 border-b border-pitch-line mb-6">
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
