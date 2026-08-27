import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useApiData } from "../api/hooks";
import { LoadingState, ErrorState, EmptyState } from "../components/States";

export default function Teams() {
  const { data, loading, error, reload } = useApiData(api.teamsInternational, []);
  const teams = data?.list || data?.teams || (Array.isArray(data) ? data : []);
  const cleanTeams = Array.isArray(teams) ? teams.filter((t) => t && (t.teamId || t.id)) : [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl text-chalk mb-6">International Teams</h1>

      {loading && <LoadingState label="Loading teams" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && !error && cleanTeams.length === 0 && (
        <EmptyState message="No teams returned — check the endpoint response shape." />
      )}

      {!loading && !error && cleanTeams.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {cleanTeams.map((t, i) => {
            const id = t.teamId || t.id;
            const name = t.teamName || t.name;
            return (
              <Link
                key={id ?? i}
                to={`/teams/${id}`}
                className="panel p-4 text-center hover:border-flood/50 transition-colors"
              >
                <p className="text-chalk font-medium">{name}</p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
