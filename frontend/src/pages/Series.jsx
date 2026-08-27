import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useApiData } from "../api/hooks";
import { LoadingState, ErrorState, EmptyState } from "../components/States";

export default function Series() {
  const [showArchive, setShowArchive] = useState(false);
  const fetchFn = showArchive ? api.seriesArchives : api.seriesInternational;
  const { data, loading, error, reload } = useApiData(fetchFn, [showArchive]);

  const groups = data?.seriesMapProto || data?.seriesMap || [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="text-3xl text-chalk">Series</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setShowArchive(false)}
            className={`pill ${!showArchive ? "bg-flood/15 text-flood" : "bg-pitch-panel text-sage"}`}
          >
            Current
          </button>
          <button
            onClick={() => setShowArchive(true)}
            className={`pill ${showArchive ? "bg-flood/15 text-flood" : "bg-pitch-panel text-sage"}`}
          >
            Archive
          </button>
        </div>
      </div>

      {loading && <LoadingState label="Loading series" />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && (
        Array.isArray(groups) && groups.length > 0 ? (
          <div className="space-y-8">
            {groups.map((group, gi) => (
              <div key={gi}>
                {group.date && <p className="text-sage text-sm uppercase tracking-wider mb-3">{group.date}</p>}
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {(group.series || []).map((s) => (
                    <Link
                      key={s.id}
                      to={`/series/${s.id}`}
                      className="panel p-4 hover:border-flood/50 transition-colors"
                    >
                      <p className="text-chalk font-medium">{s.name}</p>
                      {s.startDt && <p className="text-sage text-xs mt-1">{s.startDt}</p>}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState message="No series data returned — check the endpoint response shape." />
        )
      )}
    </div>
  );
}
