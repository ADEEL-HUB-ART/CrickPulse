"""
Lightweight in-memory response cache.

Every request from the frontend passes through here first. If we already
have a fresh copy of that exact call, we serve it straight from memory
instead of spending RapidAPI quota. This is deliberately simple (no Redis)
so the whole project runs with zero external services — swap this for
Redis later if you deploy multiple backend instances, since an in-memory
cache doesn't share state across processes.
"""

import asyncio
import time
from typing import Awaitable, Callable

from app.core.config import settings

# One bucket per "how often does this data actually change" tier.
_LIVE: dict[str, tuple[float, dict]] = {}
_SHORT: dict[str, tuple[float, dict]] = {}
_MEDIUM: dict[str, tuple[float, dict]] = {}
_LONG: dict[str, tuple[float, dict]] = {}

_BUCKETS = {
    "live": (_LIVE, lambda: settings.cache_ttl_live),
    "short": (_SHORT, lambda: settings.cache_ttl_short),
    "medium": (_MEDIUM, lambda: settings.cache_ttl_medium),
    "long": (_LONG, lambda: settings.cache_ttl_long),
}

_locks: dict[str, asyncio.Lock] = {}


def _lock_for(key: str) -> asyncio.Lock:
    if key not in _locks:
        _locks[key] = asyncio.Lock()
    return _locks[key]


async def cached_call(
    bucket: str,
    key: str,
    fetch_fn: Callable[[], Awaitable[dict]],
) -> dict:
    """Returns the cached value for `key` in `bucket` if still fresh,
    otherwise calls `fetch_fn`, stores the result, and returns it.

    A per-key lock prevents a "thundering herd" — if 50 users hit a cold
    endpoint at once, only one actual upstream call happens; the rest wait
    for that result instead of all calling Cricbuzz simultaneously.
    """
    store, ttl_fn = _BUCKETS[bucket]

    entry = store.get(key)
    if entry and (time.time() - entry[0]) < ttl_fn():
        return entry[1]

    async with _lock_for(f"{bucket}:{key}"):
        # Re-check after acquiring the lock in case another request just filled it.
        entry = store.get(key)
        if entry and (time.time() - entry[0]) < ttl_fn():
            return entry[1]

        result = await fetch_fn()
        store[key] = (time.time(), result)
        return result
