# Implementation Plan - CrisisIQ Backend

A comprehensive, production-ready FastAPI backend for **CrisisIQ**, an Urban Crisis Management System engineered for Karachi, Pakistan. This backend integrates a multi-agent signal processing and decision pipeline using **Google Antigravity**, **Google Gemini 1.5 Pro**, **Firebase**, **OpenWeatherMap**, and **Google Maps Traffic API**.

---

## Architecture Overview

```mermaid
graph TD
    A[Signal Fusion Engine: signal_collector.py] -->|Simultaneous Async Collection| B[Signals Array]
    B --> C[Google Antigravity Agent Orchestrator: antigravity_service.py]
    C -->|Step 1: Signal Fusion & Credibility| D[Signal Collector Agent]
    C -->|Step 2: Analysis & Extraction| E[Crisis Classifier Agent]
    C -->|Step 3: Forecasting & Vulnerability| F[Severity Predictor Agent]
    C -->|Step 4: Priority & Contention| G[Resource Allocator Agent]
    C -->|Step 5: Alert Generation| H[Stakeholder Notifier Agent]
    C -->|Parallel Check: Discrepancies| I[False Alarm Handler Agent]
    
    D --> J[Firebase Trace Logger]
    E --> J
    F --> J
    G --> J
    H --> J
    I --> J
    
    E --> K[FastAPI API Routes & WebSockets/SSE]
    G --> K
    H --> K
```

---

## Proposed Components & Files

We will implement the project structure as requested. All routes, agents, services, and models will be async, type-hinted, and robust.

### 1. Root & Configurations

*   **[requirements.txt](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/requirements.txt)**: Contains standard dependencies including `fastapi`, `uvicorn`, `pydantic`, `pydantic-settings`, `httpx`, `websockets`, `google-genai`, `google-cloud-aiplatform`, `firebase-admin`, and `pyjwt`.
*   **[.env.example](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/.env.example)**: Environment variable template including API keys for Gemini, Maps, Weather, Firebase, and Vertex AI / Antigravity settings.
*   **[main.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/main.py)**: FastAPI entrypoint setting up CORS, initializing mock resources, registering endpoints (Crisis, Signals, Resources, Antigravity, Simulations), defining WebSockets, and setting up SSE.

### 2. Models (`models/`)

*   **[signal.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/models/signal.py)**: Pydantic schemas for `Signal` and `SignalSource`. Includes credibility details, verification status, and raw payload.
*   **[crisis.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/models/crisis.py)**: Pydantic schemas for `Crisis`, representing types like `FLOOD`, `HEATWAVE`, `ACCIDENT`, `POWER_OUTAGE`, `INFRASTRUCTURE`, `PROTEST`, `DISEASE_CLUSTER`. Tracks status (`UNVERIFIED`, `PROBABLE`, `CONFIRMED`, `RESOLVED`, `RETRACTED`), severity, confidence, affected radius/population, and human escalation markers.
*   **[resource.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/models/resource.py)**: Pydantic schemas for resources (`Ambulance`, `Police Unit`, etc.), tracking quantities (available, deployed, returning), travel times, and manual override flags.

### 3. Services (`services/`)

*   **[gemini_service.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/services/gemini_service.py)**: High-performance wrapper around the Gemini API, structuring prompt queries, enforcing JSON outputs (Pydantic-based structured decoding), and handling API downtimes with mock fallbacks.
*   **[weather_service.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/services/weather_service.py)**: Queries OpenWeatherMap API for real-time weather in Karachi coordinates, returning temperature, precipitation, wind speed, and status. Falls back to realistic mock values based on seasonal conditions.
*   **[maps_service.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/services/maps_service.py)**: Interacts with Google Maps Distance Matrix / Traffic API to calculate route congestion and travel times between Karachi zones. Integrates a smart fallback straight-line distance model when keys are absent.
*   **[firebase_service.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/services/firebase_service.py)**: Wrapper to save and load complete agent execution traces, active crises, signals, and resource logs. Offers a local dictionary-based memory fallback when credentials are not supplied.
*   **[antigravity_service.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/services/antigravity_service.py)**: Google Antigravity Agent Orchestration Engine. Models the core **AgentExecutor** pipeline. Orchestrates sub-agents, structures agent traces, and provides step-by-step auditing (`signal_interpretation` → `confidence_scoring` → `priority_ranking` → `resource_tradeoffs` → `action_execution` → `recovery`).

### 4. Specialized Agents (`agents/`)

*   **[signal_collector.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/agents/signal_collector.py)**: Implements the Signal Fusion Engine. Pulls from social media, Weather API, Google Maps, and mock emergency dispatch calls in parallel using `asyncio.gather`. Computes advanced credibility scores.
*   **[crisis_classifier.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/agents/crisis_classifier.py)**: Performs semantic analysis and categorizes signals into structured crisis classes. Detects signal contradictions (e.g. storm report vs dry weather sensor data).
*   **[severity_predictor.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/agents/severity_predictor.py)**: Predicts impact severity using historical Karachi neighborhood vulnerabilities, weather forecasts, time-of-day risks, and infrastructure ages. Outputs detailed uncertainty intervals.
*   **[resource_allocator.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/agents/resource_allocator.py)**: Solves multi-crisis resource contention. Prioritizes allocation based on severity, population, and maps travel times, showing explicit trade-offs.
*   **[stakeholder_notifier.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/agents/stakeholder_notifier.py)**: Crafts specific notifications for different agencies (Hospitals, Media, Command Center, Public) in both English and Urdu using Gemini.
*   **[false_alarm_handler.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/agents/false_alarm_handler.py)**: Filters low-confidence signals, handles verification workflow states, implements escalation policies for unverified events (10 min human trigger), and constructs retraction alerts.

### 5. API Routes & Utils (`routes/`, `utils/`)

*   **[crisis_routes.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/routes/crisis_routes.py)**: API handlers for `/api/crisis/detect`, `/api/crisis/active`, `/api/crisis/{id}/verify`, and `/api/crisis/{id}/retract`.
*   **[resource_routes.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/routes/resource_routes.py)**: API handlers for `/api/resources/status` and `/api/resources/allocate`.
*   **[signal_routes.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/routes/signal_routes.py)**: SSE streams (`/api/signals/live`), scenario injections (`/api/simulate/scenario`), and trace retrieval (`/api/antigravity/traces`).
*   **[mock_data.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/utils/mock_data.py)**: Predefined detailed Karachi profiles (Gulshan-e-Iqbal, Lyari, Saddar) containing Urdu/English posts, sensor streams, and historical vulnerability scores.
*   **[helpers.py](file:///c:/Users/Mop/Desktop/hackathon/crisisiq-backend/utils/helpers.py)**: Helper utilities for distance calculation, token bucket rate-limiting, and timing handlers.

---

## Agent Pipeline & Trace Specification

To visualize the complete decision sequence of our Google Antigravity agents, each run produces an **AgentTrace** saved to Firebase:

1.  **signal_interpretation**: Fusion reports, raw text translation, and individual signal weights.
2.  **confidence_scoring**: Final computed credibility vs discrepancy findings.
3.  **priority_ranking**: Matrix ranking active incidents.
4.  **resource_tradeoffs**: Resource availability balances, contention solving, and rationing justifications.
5.  **action_execution**: Dispatched units and route allocations.
6.  **recovery**: Notification success, verification requirements, and operator feedback triggers.

---

## User Review Required

> [!IMPORTANT]
> **Firebase & Vertex AI Antigravity Configuration**
> Since external credentials (Firebase, Google Cloud Vertex AI, and OpenWeatherMap) might not be fully configured on local systems, we have implemented **complete local fallbacks** for all features. If these keys are not set in the `.env` file, CrisisIQ will seamlessly operate using fully-featured local services.

> [!NOTE]
> **Karachi Geographic Modeling**
> The system utilizes real coordinate coordinates for neighborhoods like Gulshan-e-Iqbal, Lyari, and Saddar to calculate relative travel times and distances dynamically.

---

## Verification Plan

### Automated Tests & Verification
We will run a FastAPI validation script that triggers `/api/simulate/scenario` with simulated traffic and checks:
1. All routes return correct HTTP codes.
2. SSE live stream serves data properly.
3. Websocket pushes dashboard updates upon crisis events.
4. Antigravity pipeline traces are logged and readable from the API.

### Manual Verification
1. Verify live updates using a manual tool script/curl command to view output.
2. Test scenarios for Gulshan-e-Iqbal flood and Saddar power outage to inspect how the resource allocator resolves the contention.
