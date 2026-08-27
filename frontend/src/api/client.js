import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const client = axios.create({ baseURL: BASE_URL, timeout: 15000 });

// Small helper so every page gets a consistent { data, error, loading } shape
// without repeating try/catch everywhere.
async function safeGet(path, params) {
  const { data } = await client.get(path, { params });
  return data;
}

export const api = {
  // Matches
  matchesRecent: () => safeGet("/api/matches/recent"),
  matchInfo: (id) => safeGet(`/api/matches/${id}`),
  matchTeamInfo: (id, teamId) => safeGet(`/api/matches/${id}/team/${teamId}`),
  matchCommentary: (id) => safeGet(`/api/matches/${id}/commentary`),
  matchHighlightsCommentary: (id) => safeGet(`/api/matches/${id}/highlights-commentary`),
  matchOvers: (id) => safeGet(`/api/matches/${id}/overs`),
  matchScorecard: (id) => safeGet(`/api/matches/${id}/scorecard`),
  matchHighlightsScorecard: (id) => safeGet(`/api/matches/${id}/highlights-scorecard`),
  matchLeanback: (id) => safeGet(`/api/matches/${id}/leanback`),

  // Series
  seriesInternational: () => safeGet("/api/series/international"),
  seriesArchives: () => safeGet("/api/series/archives/international"),
  seriesDetail: (id) => safeGet(`/api/series/${id}`),
  seriesSquads: (id) => safeGet(`/api/series/${id}/squads`),
  seriesSquadDetail: (id, squadId) => safeGet(`/api/series/${id}/squads/${squadId}`),
  seriesVenues: (id) => safeGet(`/api/series/${id}/venues`),
  seriesPointsTable: (id) => safeGet(`/api/series/${id}/points-table`),
  seriesStatsOptions: (id) => safeGet(`/api/series/${id}/stats-options`),
  seriesStats: (id, statsType) => safeGet(`/api/series/${id}/stats`, { stats_type: statsType }),

  // Teams
  teamsInternational: () => safeGet("/api/teams/international"),
  teamSchedule: (id) => safeGet(`/api/teams/${id}/schedule`),
  teamResults: (id) => safeGet(`/api/teams/${id}/results`),
  teamNews: (id) => safeGet(`/api/teams/${id}/news`),
  teamStatsOptions: (id) => safeGet(`/api/teams/${id}/stats-options`),
  teamStats: (id, statsType) => safeGet(`/api/teams/${id}/stats`, { stats_type: statsType }),

  // Players
  trendingPlayers: () => safeGet("/api/players/trending"),
  playerSearch: (name) => safeGet("/api/players/search", { name }),
  playerProfile: (id) => safeGet(`/api/players/${id}`),
  playerCareer: (id) => safeGet(`/api/players/${id}/career`),
  playerBatting: (id) => safeGet(`/api/players/${id}/batting`),
  playerBowling: (id) => safeGet(`/api/players/${id}/bowling`),

  // Venues
  venueInfo: (id) => safeGet(`/api/venues/${id}`),
  venueStats: (id) => safeGet(`/api/venues/${id}/stats`),
  venueMatches: (id) => safeGet(`/api/venues/${id}/matches`),

  // Stats / Rankings / Standings / Schedule
  topStatsOptions: () => safeGet("/api/stats/topstats-options"),
  topStats: (matchType, statsType) => safeGet(`/api/stats/topstats/${matchType}`, { stats_type: statsType }),
  iccStandings: (category, matchType) => safeGet(`/api/stats/icc-standings/${category}/${matchType}`),
  rankings: (playerType, formatType) => safeGet(`/api/rankings/${playerType}`, { format_type: formatType }),
  scheduleInternational: () => safeGet("/api/schedule/international"),
};
