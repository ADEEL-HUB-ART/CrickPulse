from fastapi import APIRouter

from app.core.cache import cached_call
from app.services.cricbuzz_client import cricbuzz_client

router = APIRouter(prefix="/api/teams", tags=["teams"])


@router.get("/international")
async def teams_international():
    return await cached_call("long", "teams:international", cricbuzz_client.teams_international)


@router.get("/{team_id}/schedule")
async def team_schedule(team_id: int):
    return await cached_call("medium", f"team:schedule:{team_id}", lambda: cricbuzz_client.team_schedule(team_id))


@router.get("/{team_id}/results")
async def team_results(team_id: int):
    return await cached_call("short", f"team:results:{team_id}", lambda: cricbuzz_client.team_results(team_id))


@router.get("/{team_id}/news")
async def team_news(team_id: int):
    return await cached_call("short", f"team:news:{team_id}", lambda: cricbuzz_client.team_news(team_id))


@router.get("/{team_id}/stats-options")
async def team_stats_options(team_id: int):
    return await cached_call(
        "medium", f"team:statsopts:{team_id}", lambda: cricbuzz_client.team_stats_options(team_id)
    )


@router.get("/{team_id}/stats")
async def team_stats(team_id: int, stats_type: str = "mostRuns"):
    return await cached_call(
        "medium", f"team:stats:{team_id}:{stats_type}", lambda: cricbuzz_client.team_stats(team_id, stats_type)
    )
