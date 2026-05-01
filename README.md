<p align="center">
  <img src="frontend/public/favicon.svg" width="80" alt="Zephyr logo" />
</p>

<h1 align="center">ZEPHYR</h1>

<p align="center">
  <strong>AI-Powered Weather Forecaster</strong><br/>
  Real-time weather data meets machine-learning forecasts — beautifully visualized.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/FastAPI-0.111-009688?logo=fastapi&logoColor=white" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/License-MIT-green" />
</p>

---

## ✨ Features

| Category | Details |
|---|---|
| **Live Weather** | Current conditions — temperature, humidity, wind, pressure, UV index, cloud cover, sunrise/sunset |
| **5-Day Forecast** | 3-hourly data points aggregated into hourly & daily views via OpenWeatherMap free tier |
| **AI Extended Forecast** | Multi-month climate predictions (up to 12 months) using a latitude-based seasonal model with confidence intervals |
| **Custom Forecast** | User-configurable forecast parameters for tailored predictions |
| **Interactive Map** | Leaflet-powered weather map with selectable overlay layers (precipitation, temperature, clouds) |
| **Weather Chatbot** | Built-in conversational assistant for weather queries |
| **City Search** | Geocoding-powered location search with reverse-geocode support |
| **Auto-Detection** | IP-based automatic location detection on first visit |
| **Favorites** | Save and quickly switch between favorite locations |
| **Data Export** | Export weather data in multiple formats |
| **Dark / Light Mode** | Gorgeous dual-theme UI with glassmorphism design |
| **Multi-Language** | i18n support with RTL layout for Arabic & Urdu |

---

## 🏗️ Architecture

```
ZEPHYR/
├── backend/                  # Python FastAPI server
│   ├── main.py               # App entry – CORS, routers, health check
│   ├── routers/
│   │   ├── weather.py        # /weather/* endpoints (current, search, geocode)
│   │   └── forecast.py       # /forecast/* endpoints (standard, extended)
│   ├── services/
│   │   ├── weather_service.py    # OpenWeatherMap API integration
│   │   ├── forecast_service.py   # AI seasonal climate model (NumPy)
│   │   └── geocoding_service.py  # IP detection, forward & reverse geocoding
│   ├── models/
│   │   └── schemas.py        # Pydantic request/response models
│   ├── ml/                   # ML module (extensible)
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/                 # React + Vite SPA
│   ├── src/
│   │   ├── api/              # Axios API client (weatherApi.js)
│   │   ├── components/
│   │   │   ├── layout/       # Header
│   │   │   ├── weather/      # CurrentWeather, AirQuality, Astronomy
│   │   │   ├── forecast/     # HourlyForecast, DailyForecast, MonthlyChart
│   │   │   ├── map/          # WeatherMap (Leaflet)
│   │   │   └── ui/           # Search, Chatbot, Export, Favorites, Theme, Language
│   │   ├── hooks/            # useWeather, useForecast, useGeolocation
│   │   ├── store/            # Zustand global state (useAppStore)
│   │   ├── i18n/             # Multi-language translations
│   │   └── pages/            # Dashboard, ExtendedForecast, CustomForecast
│   ├── public/               # Static assets (favicon, icons)
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** ≥ 18
- **Python** ≥ 3.10
- **OpenWeatherMap API key** — [get one free](https://openweathermap.org/api)

### 1 · Clone the repo

```bash
git clone https://github.com/ritik-coder-001/ZEPHYR.git
cd ZEPHYR
```

### 2 · Backend setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and add your OpenWeatherMap API key
```

### 3 · Frontend setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env and add your OpenWeatherMap API key
```

### 4 · Run both servers

**Backend** (from project root):
```bash
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

**Frontend** (in a separate terminal):
```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** and you're live! 🎉

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Health check — API status |
| `GET` | `/health` | Health probe |
| `GET` | `/weather/detect-location` | Auto-detect location from IP |
| `GET` | `/weather/search-city?q=...` | Geocode city name → coordinates |
| `GET` | `/weather/reverse-geocode?lat=...&lon=...` | Coordinates → city name |
| `GET` | `/weather/current?lat=...&lon=...` | Current weather data |
| `GET` | `/forecast/standard?lat=...&lon=...` | 5-day / 3-hourly forecast |
| `GET` | `/forecast/extended?lat=...&lon=...&months=3` | AI multi-month forecast |

Interactive API docs available at **`/docs`** (Swagger) and **`/redoc`** (ReDoc).

---

## 🤖 AI Forecast Model

The extended forecast engine uses a **latitude-based seasonal climate model**:

1. **Climate Baseline** — Derives mean annual temperature from latitude zone (equatorial → arctic)
2. **Seasonal Variation** — Sinusoidal decomposition with hemisphere-aware phase shifting
3. **Current Anchoring** — Blends real-time observations (60%) with model output (40%) for month 1
4. **Rainfall Modeling** — Latitude-band precipitation with monsoon detection for tropical regions
5. **Confidence Scoring** — Starts at 92% and degrades ~5.5% per month into the future
6. **Deterministic RNG** — Seeded by coordinates, so identical inputs always produce identical forecasts

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| Vite 8 | Build tool & dev server |
| Zustand | Global state management |
| TanStack React Query | Async data fetching & caching |
| Recharts | Data visualization & charts |
| Leaflet + React-Leaflet | Interactive weather maps |
| Axios | HTTP client |
| Day.js | Date/time formatting |
| SunCalc | Sunrise/sunset calculations |
| React Hot Toast | Notifications |
| React Icons | Icon library |
| React Router DOM | Client-side routing |

### Backend
| Technology | Purpose |
|---|---|
| FastAPI | High-performance async API framework |
| Uvicorn | ASGI server |
| httpx | Async HTTP client for external APIs |
| NumPy | Numerical computation for forecasts |
| Pandas | Data manipulation |
| scikit-learn | ML toolkit (extensible) |
| statsmodels | Statistical modeling |
| Pydantic | Data validation & serialization |
| Geopy | Geocoding utilities |

---

## 🎨 Design

Zephyr features a **premium glassmorphism UI** with:

- 🌗 **Dark & Light themes** with smooth transitions
- ✍️ **Typography** — Cormorant (display), DM Sans (body), Geist Mono (data)
- 🎭 **Micro-animations** — Fade-up stagger, pulse indicators, hover effects
- 📱 **Responsive** — Works across desktop, tablet, and mobile
- 🌐 **RTL support** — Arabic and Urdu layout support
- 🧊 **Backdrop blur** cards with layered transparency

---

## 🔒 Environment Variables

> **⚠️ Never commit `.env` files.** Use the provided `.env.example` files as templates.

### Backend (`backend/.env`)

| Variable | Description | Default |
|---|---|---|
| `OPENWEATHER_API_KEY` | Your OpenWeatherMap API key | *required* |
| `APP_HOST` | Server bind address | `0.0.0.0` |
| `APP_PORT` | Server port | `8000` |
| `CORS_ORIGINS` | Allowed CORS origins (comma-separated) | `http://localhost:5173` |

### Frontend (`frontend/.env`)

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `http://localhost:8000` |
| `VITE_OPENWEATHER_API_KEY` | Your OpenWeatherMap API key | *required* |

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">
  Built with ☁️ by <a href="https://github.com/ritik-coder-001">ritik-coder-001</a>
</p>
