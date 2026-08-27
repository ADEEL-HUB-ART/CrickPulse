from fastapi import APIRouter

from app.core.cache import cached_call
from app.services.cricbuzz_client import cricbuzz_client

router = APIRouter(prefix="/api/venues", tags=["venues"])


@router.get("/{venue_id}")
async def venue_info(venue_id: int):
    return await cached_call("long", f"venue:info:{venue_id}", lambda: cricbuzz_client.venue_info(venue_id))


@router.get("/{venue_id}/stats")
async def venue_stats(venue_id: int):
    return await cached_call("long", f"venue:stats:{venue_id}", lambda: cricbuzz_client.venue_stats(venue_id))


@router.get("/{venue_id}/matches")
async def venue_matches(venue_id: int):
    return await cached_call("short", f"venue:matches:{venue_id}", lambda: cricbuzz_client.venue_matches(venue_id))
