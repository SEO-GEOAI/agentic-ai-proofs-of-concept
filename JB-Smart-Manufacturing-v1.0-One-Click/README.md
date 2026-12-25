# JB Agentic AI Smart Manufacturing Digital Twin v1.0

## How Is Agentic AI Used in Smart Manufacturing and Digital Twin Engineering?

OpenAI Codex Cloud agentic AI engineering is applied in this publicly deployed, browser-based smart manufacturing digital twin to coordinate transparent production workflows in an interactive 3D simulation. The live software demonstration provides direct browser access to the cinematic walkthrough and interactive mode. This article documents the implementation, specialist roles, predictive maintenance simulation, production planning, Human-in-the-Loop authorization, governance boundaries, and software validation evidence.

**Developed by:** Jon A. Barrett.

**Professional role:** Agentic AI Agent Engineer.

**Primary application development environment:** OpenAI Codex Cloud.

**AI-assisted architecture, prompt engineering and engineering review:** OpenAI ChatGPT.

**AI-assisted repository integration, documentation, change validation and pull request management:** GitHub Copilot.

**Version control and public application deployment:** GitHub and GitHub Pages.

**Engineering governance:** Human-in-the-Loop (HITL).

**Project status:** Functional engineering proof of concept.

**Application version:** v1.0.

**Live interactive software demonstration:** [Launch the Live Interactive 3D Digital Twin and Cinematic Demonstration](https://seo-geoai.github.io/agentic-ai-proofs-of-concept/JB-Smart-Manufacturing-v1.0-One-Click/app/).

**Copyright:** © 2026 Jon Barrett.

> [!IMPORTANT]
> The publicly hosted application is a live software demonstration only. It uses fictional equipment, synthetic measurements, deterministic rules, and an illustrative 3D model. No source code connects the application to live industrial equipment, factory controls, or production telemetry, and no enterprise deployment is represented. Do not use thresholds, maintenance plans, service decisions, or safety checks as plant instructions.

---

## 1. Project Overview

The publicly accessible browser application demonstrates a simulated spindle vibration incident in assembly line A. The simulation detects sustained vibration, holds the spindle, quarantines the latest production batch, calculates the impact of a service window, verifies reserve capacity and parts inventory, checks a simulated guard and isolation state, creates a maintenance plan, requires operator approval, runs a trial inspection, and records a separate restart authorization.

The demonstration has two operational modes:

- **Interactive Mode** provides scenario setup, synthetic telemetry, specialist activity, local planning, reviewer authorization, trial inspection, reports, and restart.
- **Start Cinematic Demo** presents a narrated, paced tour of the workflow. Cinematic decisions are explicitly marked as simulated and cannot authorize the interactive incident.

The live 3D application presents a visual system of record alongside the deterministic simulation engine. Motion and equipment graphics illustrate activity; production counts and authorization state are computed separately. “Live” describes the availability of the browser-based software demonstration, not real-time operation of industrial assets or a production environment.

## 2. What Is Agentic AI in Smart Manufacturing?

Agentic AI in manufacturing refers to coordinated software agents that observe operational context, propose actions, exchange evidence, and maintain explicit workflow state. In this proof of concept, five local rule-based specialists perform maintenance, production, quality, inventory, and safety functions.

The agents do not claim general reasoning, autonomous machinery control, or remote connectivity. The current implementation uses transparent JavaScript rules and an incident event log. This design makes specialist behavior inspectable and separates recommendations from operator decisions.

| Specialist | Implemented responsibility |
|---|---|
| Maintenance | Detect sustained vibration and prepare a service plan |
| Production | Calculate scheduled units, reserve capacity, and projected shortfall |
| Quality | Hold and inspect the latest batch, then evaluate trial dimensions |
| Inventory | Reserve a bearing kit or request simulated replenishment |
| Safety | Verify guard state and simulated spindle isolation |

## 3. What Is a Manufacturing Digital Twin?

A manufacturing digital twin is a synchronized engineering representation of physical assets and production processes. A synchronized enterprise twin can combine sensor streams, process models, equipment state, production schedules, maintenance records, and operational decisions.

The application implements a constrained digital twin for demonstration. The 3D plant represents line A and spindle M-04. `app/engine.mjs` computes a deterministic model of vibration, batch quarantine, capacity impact, stock, guard state, trial readings, and stage progression. The visual model responds to that state and provides camera views for specialist stations.

The twin is illustrative rather than predictive. No live machine data or validated physical model is included.

## 4. Development and Execution Architecture

The browser application uses local modules and static assets:

| Module | Responsibility |
|---|---|
| `app/plant.mjs` | Builds the Three.js factory, lighting, equipment displays, motion, labels, and cameras |
| `app/engine.mjs` | Generates telemetry, applies specialist rules, calculates impact, and controls interlocks |
| `app/main.mjs` | Coordinates modes, controls, persistence, speech, reports, exports, and 3D state |
| `app/film-clips.mjs` | Configures bundled narrated cinematic clips and fallback pacing |
| `app/branding.mjs` | Provides professional identity and portfolio disciplines |
| `test.mjs` | Runs deterministic engine checks and randomized scenario coverage |
| `browser.py` | Exercises the cinematic browser flow with Playwright |
| `interactive.py` | Exercises desktop and emulated mobile interactive workflows |

`app/main.mjs` saves local browser state and the previous session checkpoint. Browser storage does not provide authenticated, remotely controlled, or tamper-resistant approval.

## 5. Technology Stack and Engineering Competencies

- **Primary application development environment:** OpenAI Codex Cloud.
- **AI-assisted review:** OpenAI ChatGPT for architecture and prompt-engineering review.
- **Repository integration:** GitHub Copilot for documentation, change validation, and pull request review support.
- **Version control and deployment:** GitHub and GitHub Pages.
- **Engineering governance:** Human-in-the-Loop (HITL).
- **3D engineering:** Local Three.js, WebGL2 rendering, camera control, animation, and visual dashboards.
- **Application engineering:** JavaScript modules, browser APIs, local state, HTML dialogs, and CSS layouts.
- **AI engineering:** Transparent specialist coordination, scenario rules, prompt and context design, and HITL workflow modeling.
- **Telemetry modeling:** Determinant vibration samples, configured alarm limits, consecutive-reading logic, and trial tolerances.
- **Production planning:** Line rate, reserve capacity, outage duration, and output-impact calculations.
- **Narration:** Bundled MP3 fallback clips, optional browser speech, and timing controls.
- **Software quality:** Node engine tests, browser automation, desktop evidence, mobile evidence, screenshots, and audit exports.

## 6. Multi-Agent Orchestration

Specialist behavior is represented by an ordered incident workflow rather than by a hosted agent framework:

1. The maintenance specialist identifies three consecutive high readings and triggers isolation.
2. The production specialist calculates gross schedule impact and reserve-cell recovery.
3. The quality specialist quarantines the latest batch for separate inspection.
4. The inventory specialist reserves one kit or blocks work when stock is unavailable.
5. The safety specialist verifies the guard signal and simulated isolation state.
6. The system prepares a maintenance plan and waits for operator authorization.
7. The maintenance and quality stages complete a trial before a separate restart approval.

Every event carries a sender, recipient, stage, action, data, timestamp, actor, and simulated-decision marker. Reports export JSON, CSV, text, and event-history evidence.

## 7. Prompt Engineering and Context Engineering

OpenAI Codex Cloud supported iterative requirements definition, implementation, browser testing, evidence review, and documentation. Prompt engineering established the fictional manufacturing scenario, the specialist roles, the sequential workflow, and the required interlocks. Context engineering aligned source modules, browser behavior, validation scripts, audit exports, and generated evidence.

OpenAI ChatGPT supported AI-assisted architecture, prompt-engineering and engineering review for this project. GitHub Copilot supported repository integration, documentation engineering, change validation and pull request management, while the human engineering lead maintained repository authority and HITL governance. GitHub supplied version control and GitHub Pages supplied public static application deployment. GitHub Copilot did not develop the original application or participate in unrelated repository proofs of concept.

The application itself does not send prompts to an external language model. Agent outputs are deterministic JavaScript rules. Current implementation labels make clear which behavior is local rule-based orchestration and which behavior belongs to a simulated reviewer.

## 8. Predictive Maintenance and Equipment Monitoring

The application can generate sustained vibration readings and transient exceptions. A sustained alarm requires three consecutive samples at or above the configured threshold. The default limit is 4.5 mm/s. A transient scenario resets consecutive-high state after a one-second spike.

The spindle line stops while an alternate route continues to move. The line hold is a software workflow; no physical conveyor or spindle is connected.

The implementation does not estimate remaining useful life, bearing failure probability, vibration frequency composition, or root cause. The alert is a rules-based training mechanism, not a predictive-maintenance model validated against real assets.

## 9. Production Planning and Capacity Optimization

The engine calculates production impact using line rate, reserve capacity, and interruption minutes:

- Gross scheduled output equals 120 units/hour multiplied by the service window, rounded down.
- Recoverable output equals reserve-cell capacity multiplied by the service window, rounded down.
- Projected shortfall equals gross scheduled output minus recoverable output.

At default settings, a 20-minute interruption schedules 40 units. A 36-unit-per-hour reserve cell recovers 12 units, leaving a 28-unit projected shortfall. The application quarantines three units in the default quality example.

Reserve revisions update plan inputs and recompute the displayed impact. These figures demonstrate calculations only and must not represent an optimized enterprise schedule.

## 10. Human-in-the-Loop (HITL) Authorization

Two independent decisions are required in an interactive incident:

1. A reviewer enters a rationale, acknowledges evidence review, and authorizes the maintenance plan.
2. A separate reviewer authorizes line release after a successful trial.

The plan cannot progress without isolation, a reserved kit, a held batch, and a safety review. The operator can reject and revise a plan. The system blocks approval when a rationale is absent or when an interlock remains open.

Cinematic decisions use separate `demoApprove` and `demoRelease` commands. Browser storage is local and not evidence of external human identity or accountable authorization.

## 11. AI Governance and Operational Safeguards

- Local-only execution and fictional measurement data.
- No connection to machine controllers, industrial networks, or safety systems.
- Explicit incident stages and blocking findings.
- Separate interactive and cinematic authorization state.
- Reviewer rationale and acknowledgment fields.
- Separate maintenance authorization and restart release.
- Local audit events and downloadable incident evidence.
- Local browser checkpoint and recovery behavior.
- No authenticated approval or tamper-resistant record claim.
- Clear visual and textual boundaries for synthetic data.

The application demonstrates governance patterns but does not provide a certified industrial control, quality, safety, or maintenance system.

## 12. Cinematic Launch and Interaction

The application is also available as a public, browser-based software demonstration:

[Launch the Live Interactive 3D Digital Twin and Cinematic Demonstration](https://seo-geoai.github.io/agentic-ai-proofs-of-concept/JB-Smart-Manufacturing-v1.0-One-Click/app/)

The live site hosts the application interface and bundled assets. Interactions use synthetic telemetry and local browser storage; the site does not expose industrial equipment, production telemetry, factory controls, or enterprise services.

### Alternative: run the application locally

The root project directory preserves a Windows one-click local launcher. Use this alternative to serve the same application on the operator's computer:

1. Extract the complete project directory.
2. Run `LAUNCH PREVIEW.bat`.
3. Allow the local server to start on `127.0.0.1:3000`.
4. Open `http://127.0.0.1:3000/` in a modern WebGL2 browser.
5. Enable sound for narrated cinematic playback.
6. Press Escape to exit the full-screen presentation or manual closing card.

The same browser application can run locally from the command line:

```bash
python3 -m http.server 3000 --bind 127.0.0.1 --directory app
```

The cinematic profile uses bundled fallback clips and optional system speech. Device sound and physical mobile hardware require separate field checks. Browser storage is limited to the local browser profile. Existing Three.js and audio licensing notices remain in the `app/` directory.

### GitHub Pages deployment

GitHub Pages is enabled for the repository and serves the static application from the root of the `main` branch. The root `index.html` forwards the repository site to the manufacturing application, and `.nojekyll` allows Pages to publish the complete static assets. The GitHub Pages deployment reports a successful build.

The public application entry point is:

https://seo-geoai.github.io/agentic-ai-proofs-of-concept/JB-Smart-Manufacturing-v1.0-One-Click/app/

## 13. Software Validation, Evidence and Limitations

Run the engine suite:

```bash
node test.mjs
```

The suite returned 2,470 checks with zero failures across 1,000 randomized runs and 15 cinematic runs in the documented environment. Browser automation can also be run from the project directory with Python Playwright and Linux Chromium:

```bash
python3 browser.py http://127.0.0.1:3000/
python3 interactive.py http://127.0.0.1:3000/
```

The repository stores generated screenshots and text evidence in `evidence/`. Current evidence covers the landing view, incident alarm, plan, engine execution, cinematic completion, desktop browser launch, mobile launch, and interactive release workflow.

Technical limitations include the absence of live PLC or MES integration, an external AI service, authenticated reviewer identity, cryptographic audit records, certified safety logic, real sensor calibration, and statistically validated predictive models. Three.js and fallback audio ship locally; license notices are included in the application directory.

Independent proof of concept. Development environment: OpenAI Codex Cloud.

© 2026 Jon A. Barrett. All rights reserved in original human-authored content and other protectable contributions.
