from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    database_url: str = "postgresql://postgres:postgres123@localhost:5432/fraud_detection"
    model_path: str = "./models"

    class Config:
        env_file = ".env"

settings = Settings()
