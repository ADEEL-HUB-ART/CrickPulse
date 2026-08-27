import MatchCard from "./MatchCard";
import { EmptyState } from "./States";

export default function GroupedMatchList({ groups }) {
  if (!groups || groups.length === 0) {
    return <EmptyState message="No matches found." />;
  }

  return (
    <div className="space-y-8">
      {groups.map((group, gi) => (
        <div key={gi}>
          <p className="text-sage text-xs uppercase tracking-wider mb-3">{group.date}</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {group.matches.map((m, mi) => (
              <MatchCard key={m.matchId ?? `${gi}-${mi}`} match={m} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
