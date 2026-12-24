# NEON//COMMAND

A modular, real-time NiceGUI system and productivity dashboard for Windows, Linux, and macOS.

## Project structure

```text
app.py                 # Application shell and navigation
core/                  # Configuration, SQLite, system telemetry
data/                  # External API/feed fetchers
widgets/               # Modular UI widgets
tests/                 # Core unit tests
```

## Quick start

```bash
python -m pip install -r requirements.txt
cp .env.example .env
python app.py
```

Open `http://localhost:8080`. Edit `config.yaml` for location, refresh intervals, watchlist, and RSS feeds.

## API keys

Copy `.env.example` to `.env`. Keys are optional for degradation/fallback behavior:

- `OPENWEATHER_API_KEY`: OpenWeatherMap current + forecast data.
- `WEATHERAPI_KEY`: reserved WeatherAPI fallback.
- `YOUTUBE_API_KEY`: YouTube Data API discovery.
- `STOCKCHARTBD_TOKEN`: optional authenticated market source.

Never commit `.env`. RSS/news and public fallback endpoints require internet access.

## Docker

```bash
docker build -t neon-command .
docker run --rm -p 8080:8080 neon-command
```

## Screenshots

Add screenshots here after running the dashboard.
