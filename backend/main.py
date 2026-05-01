import os
import sys

# Add the project root to sys.path so 'backend.*' imports resolve correctly
# when running: uvicorn backend.main:app  OR  python backend/main.py
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load .env from the backend directory
load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

from backend.routers import weather, forecast

app = FastAPI(
    title="AI Weather Forecaster API",
    description="Real-time weather data + ML-powered extended forecasts",
    version="1.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# Parse CORS origins from env (comma-separated)
raw_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173")
allowed_origins = [o.strip() for o in raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(weather.router)
app.include_router(forecast.router)


@app.get("/", tags=["Health"])
async def root():
    return {
        "status": "running",
        "message": "AI Weather Forecaster API",
        "docs": "/docs",
        "endpoints": ["/weather/detect-location", "/weather/current", "/forecast/standard", "/forecast/extended"],
    }


@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "healthy"}