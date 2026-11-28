# IRIS — Deep Architectural Analysis Report

This document provides a comprehensive breakdown of the **IRIS (Intelligent Reasoning & Inferential Simulator)** codebase, mapping logical components to real physical files and explaining the system's agentic flow.

---

## 1. Physical Repository Structure

The codebase is organized into a clean separation of concerns, distinguishing between high-level orchestration, quantitative logic, and frontend visualization.

```text
IRIS-hackanova-26/
├── app/                        # ── BACKEND (FastAPI Entrypoint)
│   ├── main.py                 # FastAPI initialization and global routing
│   ├── agents/                 # ── AGENT LAYER (The "Brain") ──────
│   │   ├── manager.py          # Central Orchestrator & LLM interaction
│   │   ├── trader_strategy.py  # User-defined strategy executor
│   │   ├── expert/             # Domain-specific benchmark agent suite
│   │   │   ├── risk_analysis.py
│   │   │   ├── alpha_signal.py
│   │   │   └── ...
│   │   ├── verifier.py         # Cross-agent consistency validator
│   │   └── comparator.py       # Performance comparison logic
│   ├── algorithms/             # ── QUANTITATIVE LIBRARY (Math) ───
│   │   ├── risk/               # Monte Carlo, GARCH implementations
│   │   ├── pricing/            # Black-Scholes, Binomial Tree
│   │   └── alpha/              # Kalman Filters, Pairs Trading
│   ├── engine/                 # ── BACKTEST EXECUTION ENGINE ─────
│   │   ├── runner.py           # Core time-series simulation loop
│   │   ├── portfolio.py        # Position and P&L tracking
│   │   └── friction.py         # Transaction costs & slippage models
│   ├── nlp/                    # ── STRATEGY EXTRACTION LAYER ─────
│   │   ├── parser.py           # NL → Structured StrategySpec
│   │   └── prompts/            # LLM system prompt templates (.txt)
│   ├── data/                   # ── DATA INGESTION LAYER ─────────
│   │   └── loader.py           # Normalized provider interface (Yahoo, etc)
│   └── tearsheet/              # ── PERFORMANCE REPORTING ─────────
├── frontend/                   # ── FRONTEND (React + Vite + TypeScript)
│   ├── src/
│   │   ├── store/              # Zustand State Management (IRIS Store)
│   │   ├── components/         # Modular UI (Charts, status indicators)
│   │   └── api/                # Typed client for backend interaction
└── scripts/                    # Development & automation scripts
```

---

## 2. System Architecture Diagram

IRIS operates as a **parallel multi-agent pipeline**. The Manager Agent orchestrates concurrent simulations to provide comparative insights between user intent and quantitative benchmarks.

```mermaid
flowchart TB
    subgraph UI ["Frontend Visualization"]
        Dash[IRIS Dashboard]
        Store[Zustand Store]
    end

    subgraph API ["FastAPI Layer"]
        Router[API Routers]
        Manager[Manager Agent]
    end

    subgraph NLP ["NLP Parsing Prism"]
        Parser[NLP Parser]
        LLM[LLM Service: Claude/OpenRouter]
    end

    subgraph Execution ["Agent Orchestration Prism"]
        Trader[Trader Strategy Agent]
        Expert[Expert Benchmark Agent]
        Verify[Verifier Agent]
    end

    subgraph Core ["Engine & Math Prisms"]
        Runner[Backtest Engine]
        Algo[Algorithmic Library]
        Data[Data Ingestion]
    end

    %% Flow
    Dash -->|Plain Text| Router
    Router --> Manager
    Manager --> Parser
    Parser <--> LLM
    Parser -->|StrategySpec| Manager
    
    Manager -->|Spawn| Trader & Expert
    Trader & Expert --> Runner
    Runner --> Algo
    Runner --> Data
    
    Trader & Expert -->|Results| Verify
    Verify -->|Validated| Compare[Comparator Agent]
    Compare -->|Tearsheet| Router
    Router -->|JSON| Store
    Store --> Dash
```

---

## 3. Architectural "Prisms" (Conceptual Groupings)

While these are not physical directories, they represent the logical subsystems of the codebase.

| Prism | Purpose | Key Files Included |
| :--- | :--- | :--- |
| **NLP Parsing Prism** | Translates ambiguous human speech into machine-executable trading rules. | `app/nlp/parser.py`, `app/nlp/schema.py`, `app/nlp/prompts/` |
| **Agent Orchestration Prism** | Parallelizes strategy execution and handles cross-agent validation loops. | `app/agents/manager.py`, `app/agents/verifier.py`, `app/agents/comparator.py` |
| **Simulation Prism** | An event-driven backtest engine that simulates realistic market friction. | `app/engine/runner.py`, `app/engine/portfolio.py`, `app/engine/friction.py` |
| **Expert Intelligence Prism** | A comprehensive library of "Best-in-Class" quantitative benchmarks. | `app/agents/expert/*`, `app/algorithms/*` |
| **Reporting Prism** | Calculates sophisticated risk metrics and produces natural language narratives. | `app/tearsheet/metrics.py`, `app/tearsheet/builder.py` |
| **Frontend State Prism** | Manages the complex asynchronous lifecycle of the multi-agent pipeline. | `frontend/src/store/irisStore.ts`, `frontend/src/hooks/*` |

---

## 4. Data Flow Diagram

The following diagram traces the lifecycle of a user request from the initial text prompt to the final performance visualization.

```mermaid
sequenceDiagram
    participant User as User (UI)
    participant Manager as Manager Agent
    participant NLP as NLP Parser
    participant Runner as Backtest Runner
    participant Expert as Expert Agent
    participant Tearsheet as Tearsheet Builder

    User->>Manager: Post NL Strategy ("Long if RSI < 30...")
    Manager->>NLP: Extract StrategySpec
    NLP-->>Manager: StrategySpec (Parsed Rules)
    
    rect rgb(30, 30, 40)
        Note right of Manager: Parallel Execution
        Manager->>Runner: Execute User Strategy
        Manager->>Expert: Execute Expert Benchmark
    end
    
    Runner-->>Manager: Trader Performance Data
    Expert-->>Manager: Expert Performance Data
    
    Manager->>Tearsheet: Compare and Calculate Metrics
    Tearsheet-->>Manager: Compiled Tearsheet Result (JSON)
    
    Manager->>User: Display Graph, Metrics, and LLM Narrative
```

---

## 5. Architectural Patterns

The IRIS repository utilizes several design patterns to ensure scalability and maintainability:

1.  **Manager-Worker Pattern**: Centralized in `app/agents/manager.py`. The Manager handles orchestration, error recovery, and aggregation, while workers (Trader/Expert) focus on execution.
2.  **Strategy Pattern**: Expert agents share a common base class (`app/agents/expert/base.py`), allowing the system to swap models (e.g., Risk vs. Alpha) at runtime based on the user's intent.
3.  **Event-Driven Execution**: The backtest engine (`app/engine/event.py`) processes orders as discrete events, facilitating future transitions to live trading with minimal logic changes.
4.  **Mathematical Decoupling**: Algorithms (`app/algorithms/`) are separated from Agents. This ensures that quantitative math is pure, testable, and reusable across different agent behaviors.
5.  **Reactive Store**: The frontend uses a reactive state machine (`irisStore.ts`) to track the status of individual agents in real-time, providing feedback during high-latency LLM or backtest operations.

---

## 6. Key Critical Components

*   **`app/agents/manager.py`**: The entry point for the agentic workflow. Orchestrates the lifecycle of a "Run" including ID generation and parallelization.
*   **`app/nlp/parser.py`**: A hybrid parser using LLMs (Claude) with robust regex fallbacks for converting text to JSON logic.
*   **`app/engine/runner.py`**: The performance-critical loop that simulates the strategy against historical data.
*   **`app/nlp/schema.py`**: Defined as the "Source of Truth" for data structures, using Pydantic for validation.
*   **`frontend/src/store/irisStore.ts`**: The state-management hub that synchronizes the distributed backend agents with the user's view.
