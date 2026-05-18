# Implementation Plan: CrisisIQ React.js Web Dashboard

Build a complete, premium emergency operations dashboard for the **CrisisIQ Urban Crisis Management System** mapping our backend APIs.

---

## User Review Required

Before starting, we have made some vital architecture choices to guarantee a flawless, high-performance, and out-of-the-box functioning system:

1. **Native WebSockets vs Socket.io**: 
   - Our FastAPI backend provides a native WebSocket gateway on `/ws/dashboard` (rather than Socket.io). We will implement a custom, highly reliable native `useWebSocket` hook in the frontend to connect directly to the backend socket, with automatic reconnection policies.
2. **Google Maps Integration with Interactive Fallback**:
   - Google Maps requires a private `GOOGLE_MAPS_API_KEY` to load. To ensure the dashboard is immediately functional, we will design an **ultra-premium custom SVG/Canvas interactive map** representing Karachi's main zones (Civic Centre, Gulshan-e-Iqbal, Lyari, Saddar) with pulsing hotspots and coordinate plots. It will seamlessly load the standard `@react-google-maps/api` if a key is supplied in the `.env` file, but fallback beautifully without crashing.
3. **Custom Premium Shadcn-styled Component Library**:
   - Instead of complex CLI initialization of shadcn/ui which can interfere with Vite builds, we will write highly optimized, responsive Tailwind components that follow shadcn's visual aesthetic—incorporating glassmorphism overlays, border-slates, rich dark states (`bg-slate-950/80`), custom animations, and Lucide icons.

---

## Proposed Changes

We will create a clean React 18 project using **Vite + Tailwind CSS** at [crisisiq-dashboard](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-dashboard).

### [Vite Project Foundation]
#### [package.json](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-dashboard/package.json)
- Configures dependencies: `react`, `react-dom`, `recharts`, `framer-motion`, `zustand`, `lucide-react`, `axios`, `@react-google-maps/api`, and developer tools for Tailwind.

#### [tailwind.config.js](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-dashboard/tailwind.config.js)
- Establishes a customized emergency command design system with specific HSL palette overrides:
  - Critical/Red (`#ef4444`)
  - Stretched/Orange (`#f97316`)
  - Warning/Yellow (`#eab308`)
  - Normal/Green (`#22c55e`)
  - Sleek Dark Slate backgrounds (`#020617`, `#0b1329`)

---

### [State and Network Layer]
#### [crisisStore.js](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-dashboard/src/store/crisisStore.js)
- Global Zustand model managing all core state variables:
  - `activeCrises`: Current list of active events
  - `resourcePools`: Emergency vehicles and equipment pools
  - `signalFeed`: Inflow stream of social alerts/emergency logs
  - `agentTraces`: Antigravity multi-agent traces history
  - `isSimulating`: Trigger locks
  - `activeScenario`: Scenario descriptions

#### [useWebSocket.js](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-dashboard/src/hooks/useWebSocket.js)
- Native WebSocket gateway connecting to `ws://localhost:8000/ws/dashboard`. Updates the Zustand store in real time upon receiving `CRISIS_DETECTED`, `CRISIS_VERIFIED`, `CRISIS_RETRACTED`, or `RESOURCES_MANUALLY_ALLOCATED` broadcast signals.

#### [api.js](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-dashboard/src/utils/api.js)
- Axios client set up with preconfigured root boundaries and base endpoints matching our FastAPI routes.

---

### [Interactive Dashboard UI Components]
#### [CrisisMap.jsx](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-dashboard/src/components/map/CrisisMap.jsx)
- Interactive map container. If a map key is supplied, maps coordinate coordinates with pulsars. If no key, displays an ultra-sleek custom Vector Map of Karachi showcasing active crisis zones, dispatch routes, and proximity circles.

#### [AgentTracePanel.jsx](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-dashboard/src/components/antigravity/AgentTracePanel.jsx)
- The judges' showstopper. Features an animated vertical pipeline visualization tracing:
  `Signal Collector` ➔ `Classifier` ➔ `Severity Predictor` ➔ `Resource Allocator` ➔ `Stakeholder Notifier` ➔ `Recovery`
- Displays individual sub-agent details: status, execution times, LLM output highlights, and deep reasoning models.

#### [SignalFeed.jsx](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-dashboard/src/components/signals/SignalFeed.jsx)
- Live SSE stream list. Animates new feeds (Framer Motion) and maps credibility scores onto status gauges.

#### [AllocationMatrix.jsx](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-dashboard/src/components/resources/AllocationMatrix.jsx)
- Displays active crises (rows) against emergency vehicle stocks (columns). Includes manual auto-optimize buttons and incremental override dispatch tools.

#### [NotificationPanel.jsx](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-dashboard/src/components/stakeholders/NotificationPanel.jsx)
- Highlights specific bilingual instructions in English and Urdu, categorizing message channels (Hospitals, Media, Public grid).

---

### [Main Pages and Entrypoint]
#### [Dashboard.jsx](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-dashboard/src/pages/Dashboard.jsx)
- Main EOC grid: Top stats row, Left Signals panel, Center Interactive Karachi map, and Right active crises control cards.

#### [SimulationPage.jsx](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-dashboard/src/pages/SimulationPage.jsx)
- Dedicated playground page featuring drop-down menus to launch the Gulshan flood, Lyari heatwave, and false alarm trials, displaying impact charts and response efficiency gains.

---

## Verification Plan

### Automated Build Checks
- Execute standard compiler verification to ensure the React-Vite project compiles with zero warnings or package mismatches:
  ```powershell
  npm run build
  ```

### Manual & Interactive Verification
- Launch the dev server at `http://localhost:5173`.
- Run the browser subagent to open the page, interact with the interactive controls, toggle traffic overlays, launch scenarios, manual dispatches, verify retraction notices, and capture WebP animation outputs to ensure a stunning aesthetic first-impression.
