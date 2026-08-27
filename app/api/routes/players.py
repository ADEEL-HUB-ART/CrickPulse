from fastapi import APIRouter

from app.core.cache import cached_call
from app.services.cricbuzz_client import cricbuzz_client

router = APIRouter(prefix="/api/players", tags=["players"])


@router.get("/trending")
async def trending_players():
    return await cached_call("short", "players:trending", cricbuzz_client.trending_players)


@router.get("/search")
async def player_search(name: str):
    return await cached_call("short", f"players:search:{name.lower()}", lambda: cricbuzz_client.player_search(name))


@router.get("/{player_id}")
async def player_profile(player_id: int):
    return await cached_call("medium", f"player:profile:{player_id}", lambda: cricbuzz_client.player_profile(player_id))


@router.get("/{player_id}/career")
async def player_career(player_id: int):
    return await cached_call("medium", f"player:career:{player_id}", lambda: cricbuzz_client.player_career(player_id))


@router.get("/{player_id}/batting")
async def player_batting(player_id: int):
    return await cached_call("medium", f"player:batting:{player_id}", lambda: cricbuzz_client.player_batting(player_id))


@router.get("/{player_id}/bowling")
async def player_bowling(player_id: int):
    return await cached_call("medium", f"player:bowling:{player_id}", lambda: cricbuzz_client.player_bowling(player_id))
