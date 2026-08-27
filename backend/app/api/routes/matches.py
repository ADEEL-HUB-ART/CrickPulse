from fastapi import APIRouter

from app.core.cache import cached_call
from app.services.cricbuzz_client import cricbuzz_client

router = APIRouter(prefix="/api/matches", tags=["matches"])


@router.get("/recent")
async def matches_recent():
    """
    Get recent matches.
    """
    return await cached_call("live", "matches:recent", cricbuzz_client.matches_recent)


@router.get("/{match_id}")
async def match_info(match_id: int):
    return await cached_call("live", f"match:info:{match_id}", lambda: cricbuzz_client.match_info(match_id))


@router.get("/{match_id}/team/{team_id}")
async def match_team_info(match_id: int, team_id: int):
    return await cached_call(
        "live", f"match:team:{match_id}:{team_id}", lambda: cricbuzz_client.match_team_info(match_id, team_id)
    )


@router.get("/{match_id}/commentary")
async def match_commentary(match_id: int):
    return await cached_call("live", f"match:comm:{match_id}", lambda: cricbuzz_client.match_commentary(match_id))


@router.get("/{match_id}/highlights-commentary")
async def match_highlights_commentary(match_id: int):
    return await cached_call(
        "short", f"match:hcomm:{match_id}", lambda: cricbuzz_client.match_highlights_commentary(match_id)
    )


@router.get("/{match_id}/overs")
async def match_overs(match_id: int):
    return await cached_call("live", f"match:overs:{match_id}", lambda: cricbuzz_client.match_overs(match_id))


@router.get("/{match_id}/scorecard")
async def match_scorecard(match_id: int):
    return await cached_call("live", f"match:scard:{match_id}", lambda: cricbuzz_client.match_scorecard(match_id))


@router.get("/{match_id}/highlights-scorecard")
async def match_highlights_scorecard(match_id: int):
    return await cached_call(
        "short", f"match:hscard:{match_id}", lambda: cricbuzz_client.match_highlights_scorecard(match_id)
    )


@router.get("/{match_id}/leanback")
async def match_leanback(match_id: int):
    return await cached_call("live", f"match:leanback:{match_id}", lambda: cricbuzz_client.match_leanback(match_id))
