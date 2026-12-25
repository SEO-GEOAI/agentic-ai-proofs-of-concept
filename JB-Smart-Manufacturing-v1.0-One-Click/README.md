# JB Agentic AI Smart Manufacturing Digital Twin v1.0

A standalone companion to Jon Barrett’s Enterprise Content Engineering Lab v1.1. This private demonstration uses fictional equipment, synthetic measurements, deterministic agents and an illustrative 3D model. It has no connection to factory controls. Never use the thresholds, service decisions or safety checks as plant instructions.

## Run locally

Extract the entire archive. In the extracted directory run

    python3 -m http.server 3000 --bind 127.0.0.1 --directory app

Open http://127.0.0.1:3000/ in a modern WebGL2 browser. Keep the tab active. Use Start Cinematic Demo for the narrated tour. The first gesture enables audio. Speech can extend the selected pacing. The closing card stays until manual exit or replay. Press Escape to exit. Check sound on your recording device before recording.

## Operate the line

Choose Interactive Mode, Spindle vibration and Start line. Watch for three successive high samples. The spindle and its line stop while vehicles on a separate route continue moving. Review the agents’ messages and plan. At default rates, a 20-minute interruption puts 40 units at risk. Reserve capacity covers 12, leaving 28 outstanding.

Enter a rationale and acknowledge the review. Reject to revise or authorize to enable simulated service. Run trial inspection and review restart separately. Record a second decision to release the line. Try Open guard or Spare shortage to see a blocked plan. Compare Transient spike with a sustained fault.

Use Reports for exports. Browser storage is local to the site and browser profile. Export important records before clearing it. The cinematic run simulates decisions separately and cannot approve the interactive incident.

## Implementation and checks

- app/plant.mjs draws the factory, motion and equipment displays. Motion is illustrative. Production counts are computed separately.
- app/engine.mjs handles telemetry, specialist rules, planning, interlocks and scripted cues. These are transparent simulation rules without a hosted AI service.
- app/main.mjs coordinates controls, speech, camera, persistence and reports. Local browser state provides no authenticated or tamper-resistant approvals.
- Run node test.mjs for engine checks. With the local server running, use python3 browser.py http://127.0.0.1:3000/ and python3 interactive.py http://127.0.0.1:3000/ for desktop and emulated mobile checks. These scripts expect Python Playwright and Linux Chromium at /usr/bin/chromium. The cinematic audio check expects bundled fallback playback. Screenshots and logs are in evidence. Device sound and physical mobile hardware require separate checks.
- Three.js and fallback audio ship locally. See the included Three.js license and Flite notices. voices.py is optional for regenerating clips with FFmpeg and Flite. System speech may use online services depending on browser settings. Profile links open external sites.
- The portrait and professional branding are personal assets supplied for Jon Barrett’s project. Review before redistributing.

Independent proof of concept. Development environment — OpenAI Codex.
© 2026 Jon A. Barrett. All rights reserved in original human-authored content and other protectable contributions.
