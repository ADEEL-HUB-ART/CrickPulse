from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    rapidapi_key: str
    rapidapi_host: str = "cricbuzz-cricket.p.rapidapi.com"
    cricbuzz_base_url: str = "https://cricbuzz-cricket.p.rapidapi.com"

    cors_origins: str = "http://localhost:5173"

    cache_ttl_live: int = 15
    cache_ttl_short: int = 60
    cache_ttl_medium: int = 900
    cache_ttl_long: int = 21600

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
