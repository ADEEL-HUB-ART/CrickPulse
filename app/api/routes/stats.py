from fastapi import APIRouter

from app.core.cache import cached_call
from app.services.cricbuzz_client import cricbuzz_client

router = APIRouter(prefix="/api", tags=["stats & rankings"])


# ---------------- Top Stats ----------------
@router.get("/stats/topstats-options")
async def top_stats_options():
    return await cached_call("long", "topstats:options", cricbuzz_client.top_stats_options)


@router.get("/stats/topstats/{match_type}")
async def top_stats(match_type: int, stats_type: str = "mostRuns"):
    return await cached_call(
        "medium", f"topstats:{match_type}:{stats_type}", lambda: cricbuzz_client.top_stats(match_type, stats_type)
    )


# ---------------- ICC Standings ----------------
@router.get("/stats/icc-standings/{category}/{match_type}")
async def icc_standings(category: str, match_type: int):
    """category: team | batsmen | bowlers | allrounders"""
    return await cached_call(
        "medium", f"icc:{category}:{match_type}", lambda: cricbuzz_client.icc_standings(category, match_type)
    )


# ---------------- Rankings ----------------
@router.get("/rankings/{player_type}")
async def rankings(player_type: str, format_type: str = "test"):
    """player_type: batsmen | bowlers | allrounders | teams"""
    return await cached_call(
        "medium", f"rank:{player_type}:{format_type}", lambda: cricbuzz_client.rankings(player_type, format_type)
    )


# ---------------- Schedule ----------------
@router.get("/schedule/international")
async def schedule_international():
    return await cached_call("medium", "schedule:international", cricbuzz_client.schedule_international)
