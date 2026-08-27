import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import matches, players, series, stats, teams, venues
from app.core.config import settings
from app.services.cricbuzz_client import cricbuzz_client

logging.basicConfig(level=logging.INFO)


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield
    await cricbuzz_client.close()


app = FastAPI(
    title="CrickPulse API",
    description="Backend proxy + cache layer over the Cricbuzz API (RapidAPI).",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(matches.router)
app.include_router(series.router)
app.include_router(teams.router)
app.include_router(players.router)
app.include_router(venues.router)
app.include_router(stats.router)


@app.get("/health")
async def health():
    return {"status": "ok"}
