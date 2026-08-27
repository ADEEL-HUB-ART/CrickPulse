import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api/client";
import { useApiData } from "../api/hooks";
import { LoadingState, ErrorState } from "../components/States";
import JsonView from "../components/JsonView";

const TABS = ["career", "batting", "bowling"];
const LABELS = { career: "Career", batting: "Batting", bowling: "Bowling" };

export default function PlayerProfile() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("career");

  const { data: profile, loading: profileLoading } = useApiData(() => api.playerProfile(id), [id]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="panel p-6 mb-6">
        {profileLoading ? (
          <LoadingState label="Loading profile" />
        ) : (
          <>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="text-3xl text-chalk">{profile?.name || `Player #${id}`}</h1>
              {profile?.nickName && <span className="text-sage text-sm">"{profile.nickName}"</span>}
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-1 mt-3 text-sm text-sage">
              {profile?.role && <span>{profile.role}</span>}
              {profile?.intlTeam && <span>{profile.intlTeam}</span>}
              {profile?.bat && <span>Bat: {profile.bat}</span>}
              {profile?.bowl && <span>Bowl: {profile.bowl}</span>}
              {profile?.DoB && <span>Born {profile.DoB}</span>}
              {profile?.birthPlace && <span>{profile.birthPlace}</span>}
            </div>
            {profile?.bio && <p className="text-sage text-sm mt-4 leading-relaxed">{profile.bio}</p>}
          </>
        )}
      </div>

      <div className="flex gap-1 border-b border-pitch-line mb-6">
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

      {activeTab === "career" && <CareerTab id={id} />}
      {activeTab === "batting" && <StatsTab id={id} fetchFn={api.playerBatting} />}
      {activeTab === "bowling" && <StatsTab id={id} fetchFn={api.playerBowling} />}
    </div>
  );
}

function CareerTab({ id }) {
  const { data, loading, error, reload } = useApiData(() => api.playerCareer(id), [id]);
  if (loading) return <LoadingState label="Loading career info" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const rows = data?.values || [];
  if (!Array.isArray(rows) || rows.length === 0) {
    return <JsonView data={data} title="Career — raw response" />;
  }

  return (
    <div className="panel overflow-x-auto">
      <table className="w-full text-left min-w-[640px]">
        <thead>
          <tr className="border-b border-pitch-line text-sage text-xs uppercase tracking-wider">
            <th className="py-3 px-4">Format</th>
            <th className="py-3 px-4">Debut</th>
            <th className="py-3 px-4">Last Played</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-pitch-line/50 last:border-0">
              <td className="py-3 px-4 text-chalk font-medium uppercase">{r.name}</td>
              <td className="py-3 px-4 text-sage text-sm">
                {r.debutMatchID ? (
                  <Link to={`/match/${r.debutMatchID}`} className="hover:text-flood transition-colors">
                    {r.debut}
                  </Link>
                ) : (
                  r.debut
                )}
              </td>
              <td className="py-3 px-4 text-sage text-sm">
                {r.lastPlayedMatchId ? (
                  <Link to={`/match/${r.lastPlayedMatchId}`} className="hover:text-flood transition-colors">
                    {r.lastPlayed}
                  </Link>
                ) : (
                  r.lastPlayed
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatsTab({ id, fetchFn }) {
  const { data, loading, error, reload } = useApiData(() => fetchFn(id), [id, fetchFn]);
  if (loading) return <LoadingState label="Loading stats" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  // Cricbuzz batting/bowling stats commonly come back as { headers: [...], values: [{ values: [...] }] }
  const headers = data?.headers;
  const rows = data?.values;

  if (Array.isArray(headers) && Array.isArray(rows) && rows.length > 0) {
    return (
      <div className="panel overflow-x-auto">
        <table className="w-full text-left min-w-[720px]">
          <thead>
            <tr className="border-b border-pitch-line text-sage text-xs uppercase tracking-wider">
              {headers.map((h, i) => (
                <th key={i} className="py-3 px-4 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => {
              const cells = row.values || row;
              return (
                <tr key={ri} className="border-b border-pitch-line/50 last:border-0">
                  {cells.map((c, ci) => (
                    <td
                      key={ci}
                      className={`py-3 px-4 whitespace-nowrap ${ci === 0 ? "text-chalk font-medium" : "text-sage scoreboard"}`}
                    >
                      {c}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  return <JsonView data={data} title="Stats — raw response" />;
}
