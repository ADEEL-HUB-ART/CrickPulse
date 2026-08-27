import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useApiData } from "../api/hooks";
import { LoadingState, ErrorState, EmptyState } from "../components/States";

export default function Players() {
  const [query, setQuery] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const { data: trending } = useApiData(api.trendingPlayers, []);
  const { data: results, loading, error, reload } = useApiData(
    () => (searchTerm ? api.playerSearch(searchTerm) : Promise.resolve(null)),
    [searchTerm]
  );

  const trendingList = trending?.player || trending?.players || (Array.isArray(trending) ? trending : []);
  const searchList = results?.player || results?.players || (Array.isArray(results) ? results : []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl text-chalk mb-6">Players</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSearchTerm(query.trim());
        }}
        className="flex gap-2 mb-10 max-w-md"
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a player, e.g. Kohli"
          className="flex-1 bg-pitch-panel border border-pitch-line rounded-lg px-4 py-2.5 text-chalk placeholder:text-sage/60 focus:outline-none focus:border-flood"
        />
        <button
          type="submit"
          className="pill bg-flood text-pitch font-semibold px-5 hover:bg-flood-soft transition-colors"
        >
          Search
        </button>
      </form>

      {searchTerm && (
        <section className="mb-12">
          <h2 className="text-xl text-chalk mb-4">Results for "{searchTerm}"</h2>
          {loading && <LoadingState label="Searching" />}
          {error && <ErrorState message={error} onRetry={reload} />}
          {!loading && !error && searchList.length === 0 && <EmptyState message="No players found." />}
          {!loading && !error && searchList.length > 0 && <PlayerGrid list={searchList} />}
        </section>
      )}

      <section>
        <h2 className="text-xl text-chalk mb-4">Trending</h2>
        {trendingList.length > 0 ? (
          <PlayerGrid list={trendingList} />
        ) : (
          <EmptyState message="Trending players will appear here." />
        )}
      </section>
    </div>
  );
}

function PlayerGrid({ list }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {list.map((p, i) => {
        const id = p.id || p.playerId;
        const name = p.name || p.fullName || p.title;
        return (
          <Link
            key={id ?? i}
            to={id ? `/players/${id}` : "#"}
            className="panel p-4 hover:border-flood/50 transition-colors"
          >
            <p className="text-chalk font-medium">{name}</p>
            {p.teamName && <p className="text-sage text-xs mt-1">{p.teamName}</p>}
          </Link>
        );
      })}
    </div>
  );
}
