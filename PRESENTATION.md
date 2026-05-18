# CrisisIQ - Presentation & Judging Pitch Guide

This guide compiles essential pitches, highlights, and scripts to maximize judge engagement for our **CrisisIQ Hackathon Submission**.

---

## 🎙️ 1. 30-Second Elevator Pitch
> "Every monsoon season, urban centers like Karachi face devastating flash floods. When disaster strikes, emergency response centers (EOC) lose valuable hours trying to fuse rumors on social media with physical radar sensors and dispatching help using paper registers—averaging a **28-minute delay**.
> 
> We built **CrisisIQ**: a real-time, AI-orchestrated Urban Crisis Management System. Powered by **Google Antigravity (Vertex AI Reasoning Engine)**, it fuses citizen signals, forecasts severity, optimizes ambulance splits under resource contention, and broadcasts side-by-side English LTR and high-contrast **Urdu RTL emergency sms**—collapsing the manual 28-minute dispatch delay down to **under 3 minutes**."

---

## 💡 2. Technical Innovation Highlights
* **Google Antigravity Reasoning Engine**: Acts as the master orchestrator, chaining 6 specialized reasoning tools rather than calling isolated APIs.
* **Proportional Allocations Solver**: Solves resource allocation splits under contention when simultaneous disasters occur.
* **10-minute SLA False Alarm Retractor**: Validates physical sensors against social media rumors, automatically retracting alerts if radar data is stable.
* **Degraded Mode Fail-Safe**: System operates continuously even under cloud credentials outage or API rate limits.
* **Cross-Platform Real-time Sync**: Synced via WebSockets and Firebase Realtime Database across Vite Web Command Room and React Native Expo app.

---

## 🤖 3. Google Antigravity Differentiation
* **State and Orchestration**: Unlike simple sequential API calls, Google Antigravity Reasoning Engines maintain intermediate state variables, allowing models to loop back, analyze conflicting signals, and correct classifications prior to dispatch.
* **Pydantic Tool Validations**: Enforces strict schemas and data shapes across the multi-agent pipeline steps.
* **Parallel Execution Bounds**: Traces pipeline executions completely, writing uuid-linked diagnostic logs directly to Firebase database.

---

## 📽️ 4. Live Demo Script (Video Renders)

### Step 1: EOC Command Room (Web Dashboard)
* Show the active stats counter indicators.
* Point out the SVG Map overlaying Karachi coordinates.
* Highlight the live citizen streams listing.

### Step 2: Trigger the monsoon scenario (Simulation Playground)
* Click **Launch Simulation Trigger** in the sandbox playground.
* Show the live progress ticks on screen: **Fusing ➔ Classifying ➔ Allocating ➔ Notifying**.
* Inspect the detailed Google Antigravity diagnostic logs.

### Step 3: Mobile Rescues Dispatch (Expo Mobile App)
* Open the Mobile App home screen and show active metrics cards.
* Open the **Tactical Vector Map** showing pulsing rings on Karachi coordinates.
* Tap the active flood marker to slide up the Bottom Sheet.
* Click **Inspect Incident Track** and show the circular dials and vertical timelines.
* Tap **Verify On-Ground** to confirm the incident and watch the status update across both Web and Mobile apps instantly!

---

## ❓ 5. Likely Judge Q&A Prep

### Q1: "How does the system handle fake news or rumor spikes on social media?"
> **Answer**: "We have implemented a dedicated **10-minute SLA False Alarm retraction workflow**. Our SignalCollectorAgent parses credibility ratings based on source and neighborhood vulnerability factors. If social reports contradict physical weather sensors, our FalseAlarmHandlerAgent marks the incident as unverified and triggers a manual operators override check before any dispatches are committed."

### Q2: "What happens if Vertex AI services are down during a critical emergency?"
> **Answer**: "Uptime is critical. We built a robust **Degraded Mode Fallback**. If Vertex AI Reasoning Engine returns authentication or service errors, our system automatically falls back to direct Gemini API calls (`google-generativeai`) to handle operations with reduced capability, marking trace telemetries as degraded so operators remain aware."
