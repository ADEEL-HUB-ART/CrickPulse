/**
 * Cricbuzz typically nests match lists as:
 *   typeMatches[] -> seriesMatches[] -> seriesAdWrapper.matches[]
 * Each match has matchInfo{} and matchScore{}. This walks that structure
 * defensively (won't throw if a level is missing) and returns a flat,
 * simple array our components can render without guarding everywhere.
 */
export function extractMatches(raw) {
  if (!raw) return [];
  const typeMatches = raw.typeMatches || raw.data?.typeMatches || [];
  const out = [];

  for (const typeMatch of typeMatches) {
    for (const series of typeMatch.seriesMatches || []) {
      const wrapper = series.seriesAdWrapper || series;
      for (const m of wrapper.matches || []) {
        const info = m.matchInfo || {};
        const score = m.matchScore || {};
        out.push({
          matchId: info.matchId,
          seriesName: info.seriesName,
          matchDesc: info.matchDesc,
          format: info.matchFormat,
          status: info.status,
          state: info.state,
          team1: info.team1?.teamName || info.team1?.teamSName,
          team2: info.team2?.teamName || info.team2?.teamSName,
          team1Score: summarizeInnings(score.team1Score),
          team2Score: summarizeInnings(score.team2Score),
          raw: m,
        });
      }
    }
  }
  return out;
}

function summarizeInnings(scoreBlock) {
  if (!scoreBlock) return null;
  const innings = Object.keys(scoreBlock)
    .filter((k) => k.startsWith("inngs"))
    .map((k) => scoreBlock[k]);
  if (innings.length === 0) return null;
  const latest = innings[innings.length - 1];
  return {
    runs: latest.runs,
    wickets: latest.wickets,
    overs: latest.overs,
  };
}

export function isLive(match) {
  const s = (match.state || match.status || "").toLowerCase();
  return s.includes("progress") || s.includes("live") || s.includes("innings break") || s.includes("stumps");
}

export function isComplete(match) {
  const s = (match.state || match.status || "").toLowerCase();
  return s.includes("complete") || s.includes("won") || s.includes("draw") || s.includes("no result") || s.includes("abandon");
}

function normalizeOneMatch(m) {
  const info = m.matchInfo || {};
  const score = m.matchScore || {};
  return {
    matchId: info.matchId,
    seriesId: info.seriesId,
    seriesName: info.seriesName,
    matchDesc: info.matchDesc,
    format: info.matchFormat,
    status: info.status,
    state: info.state,
    startDate: info.startDate,
    venue: info.venueInfo?.ground,
    city: info.venueInfo?.city,
    team1: info.team1?.teamName || info.team1?.teamSName,
    team1Id: info.team1?.teamId,
    team2: info.team2?.teamName || info.team2?.teamSName,
    team2Id: info.team2?.teamId,
    team1Score: summarizeInnings(score.team1Score),
    team2Score: summarizeInnings(score.team2Score),
  };
}

/**
 * Handles the date-grouped shape used by series overview and team
 * schedule/results:
 *   { matchDetails: [ { matchDetailsMap: { key: "Fri, 09 Oct 2026", match: [...] } } ] }
 * (team endpoints use `teamMatchesData` instead of `matchDetails` — pass
 * the right top-level key.)
 * Returns [{ date, matches: [...normalized] }]
 */
export function extractGroupedMatches(raw, topLevelKey = "matchDetails") {
  if (!raw) return [];
  const groups = raw[topLevelKey] || raw.matchDetails || raw.teamMatchesData || [];
  const out = [];
  for (const group of groups) {
    const map = group.matchDetailsMap;
    if (!map || !map.match) continue;
    out.push({
      date: map.key,
      matches: map.match.map(normalizeOneMatch),
    });
  }
  return out;
}

/** Flattens extractGroupedMatches into one array with a `date` field on each match. */
export function flattenGroupedMatches(raw, topLevelKey = "matchDetails") {
  const groups = extractGroupedMatches(raw, topLevelKey);
  const out = [];
  for (const g of groups) {
    for (const m of g.matches) out.push({ ...m, date: g.date });
  }
  return out;
}

/** Simple case-insensitive match against team name, short name, or series name. */
export function matchesQuery(match, query) {
  if (!query) return true;
  const q = query.toLowerCase().trim();
  const haystack = [match.team1, match.team2, match.seriesName, match.matchDesc]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  // Support "pak vs eng" / "pak eng" style queries by requiring every token to match.
  const tokens = q.split(/\s+vs\s+|\s+/).filter(Boolean);
  return tokens.every((t) => haystack.includes(t));
}
