import { useState } from "react";
import { api } from "../api/client";
import { useApiData } from "../api/hooks";
import { LoadingState, ErrorState } from "../components/States";
import JsonView from "../components/JsonView";

const MATCH_TYPES = [
  { value: 1, label: "Test" },
  { value: 2, label: "ODI" },
  { value: 3, label: "T20" },
];

const STATS_TYPES = ["mostRuns", "mostWickets", "highestScore", "bestBowling"];

export default function TopStats() {
  const [matchType, setMatchType] = useState(2);
  const [statsType, setStatsType] = useState("mostRuns");

  const { data, loading, error, reload } = useApiData(
    () => api.topStats(matchType, statsType),
    [matchType, statsType]
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl text-chalk mb-6">Top Stats</h1>

      <div className="flex flex-wrap gap-2 mb-4">
        {MATCH_TYPES.map((mt) => (
          <button
            key={mt.value}
            onClick={() => setMatchType(mt.value)}
            className={`pill uppercase ${matchType === mt.value ? "bg-flood/15 text-flood" : "bg-pitch-panel text-sage"}`}
          >
            {mt.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {STATS_TYPES.map((st) => (
          <button
            key={st}
            onClick={() => setStatsType(st)}
            className={`pill ${statsType === st ? "bg-boundary/15 text-boundary" : "bg-pitch-panel text-sage"}`}
          >
            {st.replace(/([A-Z])/g, " $1")}
          </button>
        ))}
      </div>

      {loading && <LoadingState label="Loading stats" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && !error && data && <JsonView data={data} title="Top stats — raw response" />}
    </div>
  );
}
