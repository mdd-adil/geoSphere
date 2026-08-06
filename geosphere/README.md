# GeoSphere AI — Stakeholder Relationship Intelligence

An enterprise-grade geopolitical intelligence dashboard that visualizes the
web of relationships around a major energy company (Meridian Energy Corp)
using an interactive, physics-based force-directed graph. Built to feel like
Bloomberg Terminal × Palantir Foundry × Linear.

![tech](https://img.shields.io/badge/React-18-3fd7ff) ![tech](https://img.shields.io/badge/TypeScript-5.5-a06bff) ![tech](https://img.shields.io/badge/D3.js-7-33cc8f) ![tech](https://img.shields.io/badge/Vite-5-ff9a3d)

---

## 1. Quick Start

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build -> dist/
npm run preview   # preview the production build locally
```

Requires Node.js 18+.

---

## 2. Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                              App.tsx                                 │
│   (layout shell: Navbar · left rail · graph canvas · right rail)     │
└───────────────┬─────────────────────────────────┬────────────────────┘
                │                                 │
        ┌───────▼────────┐                ┌───────▼────────┐
        │  useGraphData   │                │ useForceSimulation
        │  (state orch.)  │                │  (d3-force physics)
        └───────┬────────┘                └───────┬────────┘
                │ orchestrates                    │ drives ticks
     ┌──────────┼──────────────────┐              │
     │          │                  │              │
┌────▼───┐ ┌────▼─────┐ ┌──────────▼───┐   ┌──────▼──────┐
│Adjacency│ │DisjointSet│ │ Articulation │   │  ForceGraph  │
│  List   │ │(clusters) │ │   (Tarjan)   │   │  (SVG/D3)    │
└────┬───┘ └────┬─────┘ └──────┬───────┘   └─────────────┘
     │          │              │
     │     ┌────▼─────┐  ┌─────▼──────┐
     │     │Centrality │  │    BFS     │
     │     │ (degree)  │  │(propagation)│
     │     └───────────┘  └────────────┘
     │
mock dataset (data/mockData.ts) — 38 nodes, 60+ edges
```

**Data flow:** `mockData.ts` seeds a deterministic dataset →
`useGraphData` builds the adjacency list, recomputes Union-Find clusters,
Tarjan articulation points, and degree centrality on every edge-set change
(year scrubs, simulated events, filters) → `ForceGraph` binds the filtered
node/edge subset to a `d3-force` simulation and renders positions as
React-controlled SVG.

---

## 3. Project Structure

```
src/
  algorithms/       Graph algorithms, written from scratch (no graph libs)
    adjacencyList.ts   Map<NodeID, Edge[]> construction
    disjointSet.ts     Union-Find w/ path compression + union by rank
    bfs.ts             BFS, shortest path, event propagation
    dfs.ts             Iterative DFS, connected components
    articulation.ts    Tarjan's articulation points (critical stakeholders)
    centrality.ts      Degree centrality

  components/
    Graph/           ForceGraph (SVG + d3-force + zoom/pan/drag), MiniMap
    Sidebar/         StakeholderSidebar — node detail panel
    Filters/         FilterPanel — country/type/cluster/risk/strength
    Search/          SearchBar — instant search + zoom-to-node
    Timeline/        TimelineSlider — 2022–2026 year scrubber
    Analytics/       AnalyticsPanel, EventSimulator
    Navbar/          Top bar: export/import/screenshot/reset/fullscreen
    Legend/          Node-type color key (click to filter)

  hooks/
    useGraphData.ts        Central state: filters, clusters, analytics, sim
    useForceSimulation.ts  d3-force simulation wrapper

  types/index.ts     All shared TypeScript interfaces
  data/mockData.ts   Seeded mock dataset generator (38 nodes)
  utils/             colors.ts (palettes), export.ts (JSON/PNG export)
```

---

## 4. Algorithms — implementation notes

All graph algorithms are implemented from scratch in `src/algorithms/` with
no third-party graph library. D3 is used strictly for force-layout physics,
zoom/pan, and drag gestures — not for graph analysis.

| Algorithm | File | Complexity | Purpose |
|---|---|---|---|
| Adjacency List | `adjacencyList.ts` | O(V+E) build | Core relationship storage |
| Union-Find (DSU) | `disjointSet.ts` | O(α(n)) / op | Automatic cluster detection |
| BFS | `bfs.ts` | O(V+E) | Shortest paths, event propagation |
| DFS | `dfs.ts` | O(V+E) | Connected components |
| Tarjan Articulation Points | `articulation.ts` | O(V+E) | "Critical Stakeholder" detection |
| Degree Centrality | `centrality.ts` | O(V+E) | Influence-by-connectivity ranking |

**Cluster detection** re-runs Union-Find whenever the year filter changes
the active edge set — communities are recomputed live, not hardcoded.

**Event Simulator** picks the highest-influence stakeholder matching an
event's origin types as the epicenter, then runs BFS outward. Risk impact
decays geometrically per hop (`baseRisk × 0.55^distance`, capped at 4 hops)
and is animated as expanding rings on affected nodes.

**Critical Stakeholders** are exactly the articulation (cut) points of the
current graph — removing one would disconnect the network — rendered with
a dashed red ring and a "Critical Stakeholder" badge.

---

## 5. Feature Map

- **Interactive force graph** — zoom, pan, node drag, hover glow, cluster
  colors, animated edges (width = strength, red = high risk impact),
  radial glow, smooth `d3-force` physics with collision avoidance.
- **Sidebar** — opens on node click: photo placeholder, identity, live
  score gauges (health/risk/influence with trend arrows), connected
  stakeholders, description, and an event timeline.
- **Search** — instant filter-as-you-type with auto zoom-to-node.
- **Filters** — country, stakeholder type, cluster, minimum risk, minimum
  relationship strength — all composable.
- **Timeline** — 2022→2026 slider; scrubbing re-scopes the active edge set,
  which cascades into recomputed clusters, risk coloring, and layout.
- **Event Simulator** — 7 event types, each triggers real BFS propagation
  with animated ripple rings and a live "N stakeholders affected" readout.
- **Analytics panel** — totals, cluster count, most influential / highest
  risk stakeholder, average relationship health, critical stakeholder list.
- **Extras** — dark glassmorphic theme, mini-map, keyboard shortcuts
  overlay, PNG screenshot export, JSON import/export, reset graph, fit to
  screen, fullscreen mode.

### Keyboard shortcuts
`Esc` close panel · `F` fullscreen · `R` reset graph · scroll to zoom ·
drag a node to pin it · drag empty canvas to pan.

---

## 6. Design System

Dark "terminal" aesthetic: near-black void backgrounds (`#050709`–`#131a23`)
with a faint grid, glassmorphic panels (`backdrop-blur` + translucent
borders), a cyan/violet/amber signal palette for accents, `Space Grotesk`
for display type, `Inter` for body/UI, `JetBrains Mono` for data/labels.
Node colors are fixed per stakeholder type (see `utils/colors.ts`) and can
be switched to cluster-based or risk-based coloring from the toolbar.

---

## 7. Deployment

**Vercel / Netlify (recommended)**
```bash
npm run build
# output directory: dist/
# build command:    npm run build
```
Both platforms auto-detect Vite. No environment variables are required —
all data is generated client-side from the seeded mock dataset.

**Static hosting (S3 / Cloudflare Pages / GitHub Pages)**
```bash
npm run build
# upload the contents of dist/ to your static host
```

**Docker**
```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY . .
RUN npm install && npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

---

## 8. Extending the Dataset

Replace or extend `src/data/mockData.ts`, or use **Import JSON** in the
navbar with a file shaped like:

```json
{
  "nodes": [{ "id": "...", "name": "...", "type": "Government", "...": "..." }],
  "edges": [{ "id": "...", "source": "...", "target": "...", "strength": 0.7, "...": "..." }]
}
```

Use **Export JSON** to snapshot the current graph (including any
event-simulator adjustments) at any time.
