from fastapi import APIRouter

from app.core.cache import cached_call
from app.services.cricbuzz_client import cricbuzz_client

router = APIRouter(prefix="/api/series", tags=["series"])


@router.get("/international")
async def series_international():
    return await cached_call("medium", "series:international", cricbuzz_client.series_international)


@router.get("/archives/international")
async def series_archives_international():
    return await cached_call("long", "series:archives", cricbuzz_client.series_archives_international)


@router.get("/{series_id}")
async def series_detail(series_id: int):
    return await cached_call("medium", f"series:detail:{series_id}", lambda: cricbuzz_client.series_detail(series_id))


@router.get("/{series_id}/squads")
async def series_squads(series_id: int):
    return await cached_call("medium", f"series:squads:{series_id}", lambda: cricbuzz_client.series_squads(series_id))


@router.get("/{series_id}/squads/{squad_id}")
async def series_squad_detail(series_id: int, squad_id: int):
    return await cached_call(
        "medium",
        f"series:squad:{series_id}:{squad_id}",
        lambda: cricbuzz_client.series_squad_detail(series_id, squad_id),
    )


@router.get("/{series_id}/venues")
async def series_venues(series_id: int):
    return await cached_call("long", f"series:venues:{series_id}", lambda: cricbuzz_client.series_venues(series_id))


@router.get("/{series_id}/points-table")
async def series_points_table(series_id: int):
    return await cached_call(
        "short", f"series:points:{series_id}", lambda: cricbuzz_client.series_points_table(series_id)
    )


@router.get("/{series_id}/stats-options")
async def series_stats_options(series_id: int):
    return await cached_call(
        "medium", f"series:statsopts:{series_id}", lambda: cricbuzz_client.series_stats_options(series_id)
    )


@router.get("/{series_id}/stats")
async def series_stats(series_id: int, stats_type: str = "mostRuns"):
    return await cached_call(
        "medium", f"series:stats:{series_id}:{stats_type}", lambda: cricbuzz_client.series_stats(series_id, stats_type)
    )
