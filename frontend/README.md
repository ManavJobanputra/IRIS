# IRIS frontend

React 19 + TypeScript + Vite + Tailwind 4. State via Zustand, charts via Recharts.

```bash
cp .env.example .env     # VITE_API_BASE → backend URL (default http://localhost:8000)
npm install
npm run dev              # http://localhost:5173
npm run lint && npm run build
```

| Path | Purpose |
|---|---|
| `src/pages/` | Route screens: `StrategyLab`, `History`, `HistoryDetail`, `Settings`, `Login` (lazy-loaded) |
| `src/components/Quant*` | App shell: topbar, sidebar, collapsible strategy-input drawer |
| `src/components/Tearsheet/` | Equity curve, KPI grid, trader-vs-expert table, "IRIS says" narration |
| `src/store/` | `irisStore` (pipeline state + runs), `authStore` (JWT session) |
| `src/api/client.ts` | Typed axios client mirroring the backend Pydantic schemas |
| `src/index.css` | Design tokens (`:root`) and shared component classes |
