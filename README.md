<div align="center">

# IRIS

**Intelligent Reasoning & Inferential Simulator**

Describe a trading strategy in plain English. Get a full, friction-aware backtest, benchmarked against an expert quant algorithm, in seconds.

[![CI](https://github.com/ManavJobanputra/IRIS/actions/workflows/ci.yml/badge.svg)](https://github.com/ManavJobanputra/IRIS/actions/workflows/ci.yml)
![Python](https://img.shields.io/badge/python-3.11%2B-blue)
![React](https://img.shields.io/badge/react-19-61dafb)
![License](https://img.shields.io/badge/license-MIT-green)

*Built for Hackanova 5.0.*

</div>

---

## Why IRIS

Most backtesting tools demand either coding skill or an expensive subscription, and few of them tell you whether your strategy is actually *good* relative to a sensible alternative. IRIS removes both barriers:

> *"Buy AAPL when the 20-day SMA crosses above the 50-day SMA and RSI(14) is below 60. Exit when price closes below the 20-day SMA or RSI exceeds 70. Risk 2% per trade."*

From that one sentence IRIS will:

1. **Parse** the intent into a structured spec (Claude, with a regex fallback if no key is set)
2. **Simulate** it on real OHLCV data with commissions, slippage and position sizing
3. **Race it** against a domain-expert agent (GARCH, Black-Scholes, Kalman, HMM, …)
4. **Verify** both results against the original requirements
5. **Compare** them in a tearsheet: equity curve, Sharpe, Sortino, max drawdown, win rate, CAGR and more
6. **Narrate** the outcome in plain English, then optionally **automate** the winner

## Features

- **Natural-language strategies** with automatic rule extraction and a confidence score
- **Realistic friction model**: commission and slippage in bps, max position size, risk-per-trade
- **Seven-agent pipeline** with a verifier gate that bounces bad results back for revision
- **Expert benchmarks** across risk, derivatives, portfolio, alpha, fixed income and microstructure
- **Rich tearsheets**: equity curve vs benchmark, KPI grid, trader-vs-expert table, narrated summary
- **Run history** persisted per user (SQLite) with JWT auth
- **Resilient data layer**: cache → Yahoo Finance → Stooq → stale cache; optional Alpaca
- **Tested**: 90 pytest tests across algorithms, agents, NLP and the engine

## Architecture

```mermaid
flowchart TD
    A[Trader] --> C[Manager / Orchestrator]

    C --> D1[Trader Strategy Agent]
    C --> D2[Risk Analysis Agent]
    C --> D3[Signal Research Agent]
    C --> D4[Portfolio Construction Agent]
    C --> D5[Derivatives Pricing Agent]
    C --> D6[Fixed Income / Rates Agent]
    C --> D7[Market Microstructure Agent]

    D1 --> E[Verifier]
    D2 --> E
    D3 --> E
    D4 --> E
    D5 --> E
    D6 --> E
    D7 --> E

    E -->|fail: revise| C
    E -->|pass| F[Comparator]
    F --> C
    C -->|results + ask| A
    A -->|approve| C
    C --> G[Automator]
    G -->|status flag| C
```

| Agent | Role |
|---|---|
| **Manager** | Parses the prompt, selects an expert, dispatches work, narrates results, handles automation |
| **Trader Strategy** | Runs the user's rules through the event-driven engine with friction |
| **Expert agents** | Independent benchmark per domain (table below) |
| **Verifier** | Quality gate: cross-checks both outputs against the spec |
| **Comparator** | Builds the unified tearsheet |
| **Automator** | Deploys the approved strategy (trader's or expert's) |

| Expert | Domain | Algorithms |
|---|---|---|
| Risk Analysis | Stress testing | Monte Carlo, GARCH |
| Derivatives & Pricing | Options | Black-Scholes-Merton, Binomial tree |
| Portfolio Construction | Allocation | Mean-Variance, Black-Litterman |
| Alpha & Signal | Excess return | Kalman filter, Pairs trading / stat-arb |
| Fixed Income & Rates | Bonds | Duration & convexity, Vasicek / CIR |
| Market Microstructure | Execution | Hidden Markov Model, VWAP/TWAP |

## Tech stack

| Layer | Tech |
|---|---|
| Backend | FastAPI, Pydantic v2, SQLModel (SQLite), JWT auth |
| Quant | NumPy, pandas, SciPy, statsmodels, `arch`, hmmlearn, pykalman |
| LLM | Anthropic Claude (parsing); OpenRouter (optional narration); rule-based fallback |
| Data | yfinance → Stooq → local parquet cache; Alpaca optional |
| Frontend | React 19, TypeScript, Vite, Tailwind 4, Zustand, Recharts, Framer Motion |
| Ops | Docker Compose, GitHub Actions CI |

## Quick start

**Prerequisites:** Python 3.11+, Node 18+ (Docker optional).

```bash
git clone https://github.com/ManavJobanputra/IRIS.git
cd IRIS

# 1. Configure
cp .env.example .env              # set JWT_SECRET, ADMIN_PASSWORD, and ANTHROPIC_API_KEY (optional)
cp frontend/.env.example frontend/.env

# 2. Backend  → http://localhost:8000  (docs at /docs)
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload

# 3. Frontend (new terminal)  → http://localhost:5173
cd frontend && npm install && npm run dev
```

Sign in with the admin account seeded from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in your `.env`, or create a new account on the login screen.

**Or with Docker:** `docker compose up --build`

> No `ANTHROPIC_API_KEY`? IRIS still works: it falls back to a regex-based parser that understands SMA/EMA crossovers, RSI, MACD, Bollinger and more. An API key just makes parsing far more flexible.

Pre-cache market data to avoid rate limits on first run:

```bash
python scripts/seed_cache.py
```

## Example strategies

```text
Buy when the 50-day MA crosses above the 200-day MA.
Sell when RSI exceeds 70 or the position drops 5% from entry.

Trade AAPL daily from 2019-01-01 to 2024-12-31. Go long when the 20-day SMA
crosses above the 50-day SMA and RSI(14) is below 60. Exit when price closes
below the 20-day SMA. Risk no more than 2% per trade, cap position at 50% of
equity. Use 10 bps commission and 5 bps slippage.

Pairs trade: long MSFT, short GOOGL when the spread exceeds 2 standard
deviations from its 60-day mean.
```

## API

Interactive docs at `http://localhost:8000/docs`.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` · `/auth/login` | Create account / get JWT |
| `GET` | `/auth/me` | Current user |
| `POST` | `/api/run` | Full pipeline: parse → trader + expert → verify → compare → narrate |
| `POST` | `/api/parse` | Parse a prompt into a strategy spec only |
| `POST` | `/api/backtest` | Run a backtest from a structured spec |
| `GET` | `/api/tearsheet/{run_id}` · `/api/tearsheets` | Fetch one tearsheet / list runs |
| `POST` | `/api/automate/{run_id}` | Deploy a strategy from a past run |
| `GET` | `/health` | Liveness check |

## Project structure

```
app/
  agents/        manager, trader_strategy, verifier, comparator, automator
  algorithms/    alpha · fixed_income · microstructure · portfolio · pricing · risk
  api/           FastAPI routers (auth, strategy, backtest, tearsheet, automator)
  data/          loader (yfinance/Stooq/cache), providers
  engine/        event-driven runner, portfolio, friction model
  nlp/           LLM + rule-based strategy parser
  signals/       moving averages, oscillators, volatility, volume
  tearsheet/     metrics, builder, serialiser
frontend/        React app (see frontend/README.md)
tests/           pytest suite
docs/            deep-dive docs and UI mockups
```

Annotated tree: [`docs/STRUCTURE.md`](docs/STRUCTURE.md) · design notes: [`docs/how Iris works.txt`](docs/how%20Iris%20works.txt).

## Development

```bash
python -m pytest -q                       # backend tests
cd frontend && npm run lint && npm run build   # frontend checks
```

CI runs both on every push and PR.

## Configuration

All settings live in `.env` (see [`.env.example`](.env.example)). The important ones:

| Variable | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` / `ANTHROPIC_MODEL` | LLM parsing (optional, default `claude-haiku-5-5`) |
| `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Auth. **Change the defaults before deploying**; the server logs a warning if you don't |
| `BACKTEST_COMMISSION_PCT`, `BACKTEST_SLIPPAGE_PCT` | Default friction |
| `CORS_ORIGINS` | Allowed frontend origins (JSON list) |

## Roadmap

- [ ] Multi-asset portfolio backtesting
- [ ] Live paper-trading integration
- [ ] Conversational iteration ("what if I tighten the stop-loss?")
- [ ] Sentiment signals (news, earnings)
- [ ] PDF tearsheet export

## Disclaimer

IRIS is an educational research tool. Backtests are not predictions and nothing here is investment advice.

## License

MIT. See [`LICENSE`](LICENSE).
