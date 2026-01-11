from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    secret_key: str = "change-me"
    access_token_expire_minutes: int = 60 * 24
    db_path: str = "/data/app.db"


settings = Settings()
