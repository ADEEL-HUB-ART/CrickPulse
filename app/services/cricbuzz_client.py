"""
One method per endpoint in the CSV you provided. This is the ONLY file that
talks to RapidAPI — every route handler calls through here, and every call
goes through the cache layer first (see app/core/cache.py).
"""

import httpx

from app.core.config import settings

HEADERS = {
    "Content-Type": "application/json",
    "x-rapidapi-host": settings.rapidapi_host,
    "x-rapidapi-key": settings.rapidapi_key,
}


class CricbuzzClient:
    def __init__(self) -> None:
        self._client = httpx.AsyncClient(base_url=settings.cricbuzz_base_url, headers=HEADERS, timeout=15.0)

    async def close(self) -> None:
        await self._client.aclose()

    async def _get(self, path: str, params: dict | None = None) -> dict:
        response = await self._client.get(path, params=params)
        response.raise_for_status()

        if response.status_code == 204:
            return {}

        if not response.content or not response.content.strip():
            return {}

        try:
            payload = response.json()
            return payload if payload is not None else {}
        except ValueError:
            return {}

    # ---------------- Stats & Top Stats ----------------
    async def top_stats_options(self) -> dict:
        """GET /stats/v1/topstats — list of available top-stats categories."""
        return await self._get("/stats/v1/topstats")

    async def top_stats(self, match_type: int, stats_type: str) -> dict:
        """GET /stats/v1/topstats/{matchType}?statsType=mostRuns"""
        return await self._get(f"/stats/v1/topstats/{match_type}", params={"statsType": stats_type})

    async def icc_standings(self, category: str, match_type: int) -> dict:
        """GET /stats/v1/iccstanding/{category}/matchtype/{matchType}  (category: team|batsmen|bowlers|allrounders)"""
        return await self._get(f"/stats/v1/iccstanding/{category}/matchtype/{match_type}")

    async def rankings(self, player_type: str, format_type: str) -> dict:
        """GET /stats/v1/rankings/{playerType}?formatType=test  (playerType: batsmen|bowlers|allrounders|teams)"""
        return await self._get(f"/stats/v1/rankings/{player_type}", params={"formatType": format_type})

    # ---------------- Players ----------------
    async def trending_players(self) -> dict:
        return await self._get("/stats/v1/player/trending")

    async def player_profile(self, player_id: int) -> dict:
        return await self._get(f"/stats/v1/player/{player_id}")

    async def player_career(self, player_id: int) -> dict:
        return await self._get(f"/stats/v1/player/{player_id}/career")

    async def player_batting(self, player_id: int) -> dict:
        return await self._get(f"/stats/v1/player/{player_id}/batting")

    async def player_bowling(self, player_id: int) -> dict:
        return await self._get(f"/stats/v1/player/{player_id}/bowling")

    async def player_search(self, name: str) -> dict:
        return await self._get("/stats/v1/player/search", params={"plrN": name})

    # ---------------- Schedule ----------------
    async def schedule_international(self) -> dict:
        return await self._get("/schedule/v1/international")

    # ---------------- Series ----------------
    async def series_international(self) -> dict:
        return await self._get("/series/v1/international")

    async def series_archives_international(self) -> dict:
        return await self._get("/series/v1/archives/international")

    async def series_detail(self, series_id: int) -> dict:
        return await self._get(f"/series/v1/{series_id}")

    async def series_squads(self, series_id: int) -> dict:
        return await self._get(f"/series/v1/{series_id}/squads")

    async def series_squad_detail(self, series_id: int, squad_id: int) -> dict:
        return await self._get(f"/series/v1/{series_id}/squads/{squad_id}")

    async def series_venues(self, series_id: int) -> dict:
        return await self._get(f"/series/v1/{series_id}/venues")

    async def series_points_table(self, series_id: int) -> dict:
        return await self._get(f"/stats/v1/series/{series_id}/points-table")

    async def series_stats_options(self, series_id: int) -> dict:
        """GET /stats/v1/series/{seriesId} — available stats categories for this series."""
        return await self._get(f"/stats/v1/series/{series_id}")

    async def series_stats(self, series_id: int, stats_type: str) -> dict:
        """GET /stats/v1/series/{seriesId}?statsType=mostRuns"""
        return await self._get(f"/stats/v1/series/{series_id}", params={"statsType": stats_type})

    # ---------------- Matches / Match Center ----------------
    async def matches_recent(self) -> dict:
        return await self._get("/matches/v1/recent")

    async def match_info(self, match_id: int) -> dict:
        """GET /mcenter/v1/{matchId} — full match center overview."""
        return await self._get(f"/mcenter/v1/{match_id}")

    async def match_team_info(self, match_id: int, team_id: int) -> dict:
        return await self._get(f"/mcenter/v1/{match_id}/team/{team_id}")

    async def match_commentary(self, match_id: int) -> dict:
        return await self._get(f"/mcenter/v1/{match_id}/comm")

    async def match_highlights_commentary(self, match_id: int) -> dict:
        """GET /mcenter/v1/{matchId}/hcomm — key-moments-only commentary."""
        return await self._get(f"/mcenter/v1/{match_id}/hcomm")

    async def match_overs(self, match_id: int) -> dict:
        return await self._get(f"/mcenter/v1/{match_id}/overs")

    async def match_scorecard(self, match_id: int) -> dict:
        return await self._get(f"/mcenter/v1/{match_id}/scard")

    async def match_highlights_scorecard(self, match_id: int) -> dict:
        """GET /mcenter/v1/{matchId}/hscard — highlights scorecard (key moments only)."""
        return await self._get(f"/mcenter/v1/{match_id}/hscard")

    async def match_leanback(self, match_id: int) -> dict:
        """GET /mcenter/v1/{matchId}/leanback — condensed auto-refresh summary, good for widgets."""
        return await self._get(f"/mcenter/v1/{match_id}/leanback")

    # ---------------- Teams ----------------
    async def teams_international(self) -> dict:
        return await self._get("/teams/v1/international")

    async def team_schedule(self, team_id: int) -> dict:
        return await self._get(f"/teams/v1/{team_id}/schedule")

    async def team_results(self, team_id: int) -> dict:
        return await self._get(f"/teams/v1/{team_id}/results")

    async def team_news(self, team_id: int) -> dict:
        return await self._get(f"/news/v1/team/{team_id}")

    async def team_stats_options(self, team_id: int) -> dict:
        return await self._get(f"/stats/v1/team/{team_id}")

    async def team_stats(self, team_id: int, stats_type: str) -> dict:
        return await self._get(f"/stats/v1/team/{team_id}", params={"statsType": stats_type})

    # ---------------- Venues ----------------
    async def venue_info(self, venue_id: int) -> dict:
        return await self._get(f"/venues/v1/{venue_id}")

    async def venue_stats(self, venue_id: int) -> dict:
        return await self._get(f"/stats/v1/venue/{venue_id}")

    async def venue_matches(self, venue_id: int) -> dict:
        return await self._get(f"/venues/v1/{venue_id}/matches")


cricbuzz_client = CricbuzzClient()
