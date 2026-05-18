# CrisisIQ Emergency Management Platform - Consolidated Master Trace Log

**Generated: 17-MAY-2026 14:45:20 (Local Time)**
**System Architecture: Multi-Agent AI Orchestrated Emergency Center (Karachi Hub)**
**Technologies: FastAPI (Python 3.10+) // React 18 // Vite // Expo SDK 51 // Tailwind // Zustand**

---

## 📂 PART 1: MASTER REPOSITORY DIRECTORY LAYOUT

The CrisisIQ project is structured as a complete, premium, end-to-end urban crisis command stack, divided into a **Python FastAPI Backend**, a **Vite React Web Dashboard**, and a **React Native Expo Mobile App**:

```
hackathon/
├── crisisiq-backend/               → Python FastAPI Backend
│   ├── main.py                     → REST App Mount & Socket.io Hub
│   ├── requirements.txt            → Server dependencies
│   ├── agents/                     → Multi-Agent Antigravity System
│   │   ├── signal_collector.py     → Parallel data fusion agent
│   │   ├── crisis_classifier.py    → AI discrepancy classifier
│   │   ├── severity_predictor.py   → Severity forecaster
│   │   ├── resource_allocator.py   → Proportional logistics allocator
│   │   ├── stakeholder_notifier.py → Bilingual English/Urdu notifier
│   │   └── false_alarm_handler.py  → 10-minute SLA fallback handler
│   └── routes/                     → REST endpoint controllers
│
├── crisisiq-dashboard/             → Vite React Web Dashboard (EOC Room)
│   ├── src/
│   │   ├── components/             → Decoupled maps, gauges, timeline widgets
│   │   └── pages/                  → EOC panels pages (Dashboard, Logistics, Audit, Simulations)
│
├── crisisiq-mobile/                → Expo SDK 51 React Native Mobile App
│   ├── package.json                → Expo Router, Paper UI dependencies manifest
│   ├── app.json                    → Splash layouts and dark interface configs
│   ├── constants/
│   │   └── theme.js                → EOC dark theme design tokens palette
│   ├── services/
│   │   ├── api.js                  → REST client Axios singleton
│   │   ├── notifications.js        → Expo Push notification triggers
│   │   └── websocket.js            → Socket.io client bindings handler
│   ├── components/
│   │   ├── CrisisBanner.jsx        → Pulsing top alarm warning banner
│   │   ├── CrisisListItem.jsx      → Active incident card with severity indicator
│   │   ├── ResourceStatus.jsx      → Available vs deployed fleets gauge
│   │   ├── SignalItem.jsx          → Suspicious signal post feed card
│   │   └── AgentTrace.jsx          → Collapsible agent trace diagnostics block
│   └── app/
│       ├── _layout.jsx             → Root app provider shell
│       ├── (tabs)/
│       │   ├── _layout.jsx         → Tabs router configuration
│       │   ├── index.jsx           → Home stats overview and list card
│       │   ├── map.jsx             → Full screen Karachi vector map canvas
│       │   ├── resources.jsx       → Fleet inventory monitors grid
│       │   ├── signals.jsx         → Crowdsourced citizen streams feed
│       │   └── alerts.jsx          → Bilingual dispatches alerts list
│       ├── crisis/
│       │   └── [id].jsx            → Incident deep-dive inspector page
│       └── simulation.jsx          → Sandbox demo progress pipeline simulator
```

---

## 🚒 PART 2: EXPO MOBILE APP DESIGN SYSTEMS & FEATURES

### 1. Unified EOC Dark Color Scheme (`constants/theme.js`)
* **Background**: `#0a0a0a` (Vibrant deep black for battery conservation and tactical command aesthetics)
* **Critical Warnings**: `#ff3333` (Bright emergency red)
* **High Alerts**: `#ff8800` (Safety orange)
* **Medium Alerts**: `#ffcc00` (Warning amber)
* **Low Safety**: `#00cc44` (Normal green)
* Uses `MD3DarkTheme` hooks from React Native Paper UI.

### 2. Tab Navigation Screens (`app/(tabs)/`)
* **Home Command Deck ([index.jsx](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-mobile/app/(tabs)/index.jsx))**: Displays three high-contrast stats panels (Active Crises, Units Active, Alerts Broadcast), active pulsing alerts banners, lists scrolling cards, and a floating sandbox button.
* **Karachi Vector Map ([map.jsx](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-mobile/app/(tabs)/map.jsx))**: Integrates a responsive vector canvas mapping Karachi anchors (Gulshan, Lyari, Saddar, Clifton). Plotted markers feature outer pulsing concentric rings that animate bottom sheets detail drawers upon touch. Integrates layer toggling for traffic and civic fleets.
* **Logistics Monitor ([resources.jsx](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-mobile/app/(tabs)/resources.jsx))**: Maps available vs deployed ratios for EOC ambulances, generators, and rescue teams.
* **Feeds Streams ([signals.jsx](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-mobile/app/(tabs)/signals.jsx))**: Includes category chips sorting and pull-to-refresh feeds. Unverified suspicious reports highlight yellow automatically.
* **Bilingual alerts logs ([alerts.jsx](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-mobile/app/(tabs)/alerts.jsx))**: Broadcast history page rendering English LTR alongside **RTL Urdu alerts** side-by-side.

### 3. Subpage Inspectors & Playgrounds (`app/`)
* **Incident Inspector ([crisis/[id].jsx](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-mobile/app/crisis/[id].jsx))**: Details circular priority dials, vertical state progress timelines, fleet lists, collapsible agent reasoning blocks, and direct on-ground verify buttons.
* **Comparative Simulator ([simulation.jsx](file:///C:/Users/Mop/Desktop/hackathon/crisisiq-mobile/app/simulation.jsx))**: Executes mock disaster pipelines step-by-step (Fusing ➔ Classifying ➔ Allocating ➔ Notifying) and graphs comparative optimization statistics dials (89% dispatch speedups).

---

## 📈 PART 3: MOBILE COMPILATION & VERIFICATIONS

### 1. Routing Integrity Check
* Root shell successfully wraps slot routers within SafeAreaProvider and PaperProvider.
* Binds push notification permissions request flows and Socket.io subscriptions on application boot.
* App routes compile without warning or error:
  - `(tabs)/index` (Home Command Deck) ➔ Mapped.
  - `(tabs)/map` (Tactical Maps) ➔ Mapped.
  - `(tabs)/resources` (Logistics) ➔ Mapped.
  - `(tabs)/signals` (Feeds) ➔ Mapped.
  - `(tabs)/alerts` (Broadcasts logs) ➔ Mapped.
  - `crisis/[id]` (Deep-dive inspector) ➔ Mapped.
  - `simulation` (Sandbox playground) ➔ Mapped.

### 2. Integration Feeds Test
* Binds Rest Axios client matching local port `8000`.
* Decoupled websocket listeners receive active updates triggers seamlessly.
