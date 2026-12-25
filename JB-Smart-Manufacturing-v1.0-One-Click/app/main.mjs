import {
  names,
  roles,
  colors,
  lines,
  fresh,
  monitor,
  act,
  impact,
  detail,
  blockers,
  scenarios,
  gates,
  createFilm,
} from "./engine.mjs";
import { titleMarkup, professionalTitle, disciplines } from "./branding.mjs";
import { closingCard } from "./closing.mjs";
import { plant } from "./plant.mjs";
import portrait from "./portrait.mjs";
import filmClips from "./film-clips.mjs";
const $ = (id) => document.getElementById(id),
  esc = (v) =>
    String(v)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
const btn = (label, a, cls = "") =>
    '<button class="' +
    cls +
    '" data-do="' +
    a +
    '">' +
    esc(label) +
    "</button>",
  row = (...items) => "<div class=row>" + items.join("") + "</div>",
  json = (v) => "<pre>" + esc(JSON.stringify(v, null, 2)) + "</pre>";
const photo = () =>
  '<div class=portrait><img alt="Jon Barrett" src="' +
  esc(localStorage.mfgPortrait || portrait) +
  '"></div>';
let state = JSON.parse(localStorage.mfgRun || "null") || fresh(),
  cinema = null,
  world,
  page = "",
  timer,
  landing = true;
let baseline = fresh(4);
for (let i = 0; i < 32; i++) monitor(baseline);
try {
  world = plant((i) => show(i ? "Agents" : "Profile"));
} catch (e) {
  console.error(e);
  plantBadge.textContent =
    "WebGL 2 unavailable · workflow controls still active";
}
function save() {
  try {
    localStorage.mfgRun = JSON.stringify(state);
  } catch {
    alert("Could not save. Download an audit before leaving.");
  }
}
function chart(s) {
  let data = s.samples.slice(-32),
    val = data.at(-1)?.vibration;
  let path = data
    .map((p, i) =>
      [(i * 260) / Math.max(1, data.length - 1), 65 - p.vibration * 7.3].join(
        ",",
      ),
    )
    .join(" ");
  let color = s.alarm ? "#ff856d" : "#5af2d2";
  return (
    '<div class=trace><div><small>M-04　/　VIBRATION</small><strong style="color:' +
    color +
    '">' +
    (val?.toFixed(2) ?? "—") +
    ' <small>mm/s</small></strong></div><svg viewBox="0 0 260 70" role=img aria-label="Simulated vibration in millimetres per second"><defs><linearGradient id=fadeV x2="0" y2="1"><stop stop-color="' +
    color +
    '" stop-opacity=".36"/><stop offset="1" stop-color="' +
    color +
    '" stop-opacity="0"/></linearGradient></defs><path d="M0 8h260M0 36h260M0 65h260" stroke="#2c435d"/><path d="M0 ' +
    (65 - s.limit * 7.3) +
    'h260" stroke="#f4b85e" stroke-dasharray="5 5"/><polygon points="0,69 ' +
    path +
    ' 260,69" fill="url(#fadeV)"/><polyline points="' +
    path +
    '" fill="none" stroke="' +
    color +
    '" stroke-width="2.3"/></svg><div><small>' +
    data.length +
    " samples</small><small>Limit " +
    s.limit.toFixed(1) +
    " mm/s</small></div></div>"
  );
}
function showLanding() {
  landing = true;
  clearInterval(timer);
  world?.pause(false);
  world?.update(baseline);
  card.className = "landing";
  card.innerHTML =
    photo() +
    "<b>● Ready to demonstrate</b><h1>Jon Barrett</h1><em class=dualTitle>" +
    titleMarkup +
    "</em><hr><small>LINE A　/　INCIDENT 01</small><h2>Spindle vibration</h2><p>Detect the fault, assess lost capacity and review a maintenance plan.</p>" +
    btn("▶ Start Cinematic Demo", "cinematic", "primary") +
    row(btn("Interactive Mode", "interactive")) +
    "<div class=baseline>" +
    chart(baseline) +
    "</div>";
  if (world) plantBadge.innerHTML = "<i></i> Line A　·　Simulated baseline";
}
function decisionLabel(s) {
  if (s.step === 6) return "Review maintenance plan";
  if (s.step === 7) return "Simulate service";
  if (s.step === 8) return "Run trial inspection";
  if (s.step === 9) return "Review restart";
  if (s.step === 10) return "Incident report";
  if (s.step === 3 && !s.stock) return "Request simulated kit";
  if (s.step === 4 && !s.guard) return "Restore simulated guard";
  return s.step === 0 ? "Monitor telemetry" : "Run next agent";
}
function render() {
  if (landing) return showLanding();
  const s = state;
  card.className = "activeRun";
  card.innerHTML =
    "<b>" +
    (s.paused ? "● Suspended" : "● Interactive mode") +
    "</b><h2>" +
    gates[s.step] +
    "</h2><small>" +
    scenarios[s.scenario] +
    " · " +
    s.time +
    " samples</small>" +
    chart(s) +
    "<p>" +
    esc(detail(s)) +
    "</p>" +
    (s.time >= 60 && s.step === 0
      ? btn("Monitoring report", "Reports", "primary")
      : s.paused
        ? btn("Resume", "resume", "primary")
        : btn(decisionLabel(s), "forward", "primary")) +
    row(
      s.paused ? "" : btn("Pause", "pause"),
      btn("New run", "new"),
      btn("Home", "home"),
    ) +
    "<div class=smallLog>" +
    esc(s.log.at(-1)?.action || "Monitoring fictional spindle M-04") +
    "</div>";
  if (world)
    plantBadge.innerHTML =
      '<i class="' +
      (s.isolated ? "alert" : "") +
      '"></i> Line A　·　' +
      (s.paused ? "Paused" : s.isolated ? "Line hold" : "Running") +
      "　/　Simulation";
  world?.update(s);
  world?.pause(s.paused);
  save();
}
function present() {
  const i = state.line;
  if (i === undefined) return;
  const [p, t] = lines[i];
  world?.set([6, 1, 2, 3, 4, 5][p]);
  fx(i === 2 || i === 13 || i === 14 ? 9 : i === 11 ? 10 : 6, p);
  speak(p, t, true);
}
function runAction(a, note = "") {
  const old = state.log.length;
  if (!act(state, a, note)) return false;
  render();
  if (a === "pause") {
    cancel();
    synth?.pause();
    context?.suspend();
  } else if (a === "resume") {
    synth?.resume();
    context?.resume();
  } else if (a !== "supply" && a !== "guard" && state.log.length > old)
    present();
  return true;
}
function play() {
  clearInterval(timer);
  timer = setInterval(() => {
    if (
      landing ||
      cinema ||
      state.paused ||
      panel.open ||
      setup.open ||
      document.hidden
    )
      return;
    if (state.step === 0) {
      let n = state.log.length;
      monitor(state);
      render();
      if (state.log.length > n) present();
      if (state.time >= 60 && state.step === 0) {
        clearInterval(timer);
        state.paused = true;
        render();
      }
    } else if (
      state.step < 6 &&
      !playing &&
      !(state.line === 13 && !state.stock) &&
      !(state.line === 14 && !state.guard)
    )
      runAction("next");
  }, 1100);
}
function start(s) {
  cancel();
  landing = false;
  state = s;
  world?.set(0);
  panel.close();
  render();
  play();
}
function stat(name, value) {
  return (
    "<section><small>" +
    esc(name) +
    "</small><h3>" +
    esc(value) +
    "</h3></section>"
  );
}
function show(p) {
  page = p;
  let s = state,
    d = impact(s),
    html = "";
  switch (p) {
    case "Profile":
      html =
        photo() +
        "<h2>Jon Barrett</h2><em>" +
        titleMarkup +
        "</em><p>" +
        disciplines.join("<br>") +
        "</p><hr>Independent educational proof of concept. Fictional data and simulated industrial assets only. No enterprise deployment, affiliation, employment, sponsorship or endorsement implied.<p>Development environment: OpenAI Codex</p>© 2026 Jon A. Barrett. All rights reserved in original human-authored content and other protectable contributions.";
      break;
    case "new":
      html =
        "<p>Choose a training scenario. These are fictional limits. No machinery is connected.</p><label>Scenario<select id=caseId>" +
        scenarios
          .map((n, i) => '<option value="' + i + '">' + n + "</option>")
          .join("") +
        "</select></label>" +
        '<div class=grid><label>Alarm limit · mm/s (3–6)<input id=limit type=number min=3 max=6 step=.1 value="4.5"></label><label>Service window · minutes (5–90)<input type=number id=minutes min=5 max=90 value=20></label><label>Reserve cell · units/hour (0–60)<input type=number id=reserve min=0 max=60 value=36></label></div><p>Three consecutive high readings stop production. Normal and single-spike runs end at 60 samples. The previous interactive run is retained as a checkpoint.</p>' +
        row(
          btn("Start line", "begin", "primary"),
          localStorage.mfgRun ? btn("Resume saved run", "saved") : "",
          localStorage.mfgCheckpoint
            ? btn("Recover checkpoint", "recover")
            : "",
        );
      break;
    case "Telemetry": {
      const a = landing ? baseline : s;
      html =
        "<b>" +
        (landing ? "Baseline sample" : "Live session snapshot") +
        "</b>" +
        chart(a) +
        "<div class=grid>" +
        stat("Operating state", gates[a.step]) +
        stat("Completed units", a.count) +
        stat(
          "Peak vibration",
          Math.max(0, ...a.samples.map((x) => x.vibration)).toFixed(2) +
            " mm/s",
        ) +
        stat("Consecutive highs", a.high + " / 3") +
        "</div><p>Deterministic RMS readings at one-second model intervals. The dashed line is a scenario threshold. This detector flags persistent excursions. It cannot estimate bearing life.</p>" +
        row(
          btn("Download samples", "csv"),
          btn("Camera overview", "overview"),
        ) +
        '<label>Graphics quality<select id=quality><option value=".65">Economy</option><option selected value="1">Standard</option><option value="1.45">High</option></select></label>';
      break;
    }
    case "Agents":
      html =
        "<p>Five local rule-based specialists exchange findings through the incident log. All readings and decisions here belong to the interactive run.</p><div class=grid>" +
        s.agents
          .slice(1)
          .map(
            (a, i) =>
              '<section><b style="color:' +
              colors[i + 1] +
              '">AGENT 0' +
              (i + 1) +
              "</b><h3>" +
              a.role +
              "</h3><p>" +
              [
                "Flag three consecutive high samples. Propose service after interlock checks.",
                "Estimate units at risk using both line rates and the outage window.",
                "Hold the last three parts and verify trial tolerances.",
                "Reserve a bearing kit or request replenishment.",
                "Confirm isolation and guard state. Block unsafe progression.",
              ][i] +
              "</p>" +
              esc(a.status) +
              "<br><small>" +
              a.runs +
              " messages</small><br>" +
              btn("Inspect station", "cam" + (i + 1)) +
              "</section>",
          )
          .join("") +
        "</div>";
      break;
    case "Plan":
      html =
        "<b>Engineering review · M-04 · Revision " +
        s.revision +
        "</b><h2>" +
        gates[s.step] +
        "</h2><p>" +
        esc(
          s.plan ||
            "Start an interactive incident to generate a maintenance plan.",
        ) +
        "</p>";
      if (s.impact)
        html +=
          "<div class=grid>" +
          stat("Scheduled during outage", d.gross + " units") +
          stat("Recoverable at cell B", d.saved + " units") +
          stat("Projected shortfall", d.loss + " units") +
          stat("Lot A17 held", s.held + " units") +
          "</div><p>Rate × service minutes ÷ 60, rounded down for each cell. Line A produces 120 units/hour. Cell B can produce " +
          s.reserve +
          " units/hour.</p>";
      html += "<p>" + esc(detail(s)) + "</p>";
      if (s.step === 6)
        html += json({
          guardClosed: s.guard,
          isolated: s.isolated,
          kitReserved: s.reserved,
          blockingFindings: blockers(s),
        });
      if (!landing && !s.paused && [6, 9].includes(s.step))
        html +=
          "<label>Reviewer rationale<textarea id=note maxlength=500></textarea></label><label><input type=checkbox id=ack> I reviewed the simulation evidence and accept responsibility for this decision.</label>" +
          row(
            btn(
              s.step === 6
                ? "Authorize maintenance plan"
                : "Release simulated line",
              s.step === 6 ? "approve" : "release",
              "primary",
            ),
            s.step === 6 ? btn("Reject and revise routing", "revise") : "",
          ) +
          "<p id=validation role=alert></p>";
      else if (landing)
        html += btn(
          localStorage.mfgRun ? "Resume saved run" : "Interactive Mode",
          localStorage.mfgRun ? "saved" : "interactive",
        );
      else if (!s.paused && s.step >= 7 && s.step < 9)
        html += btn(decisionLabel(s), "forward");
      break;
    case "Reports":
      html =
        "<b>Interactive session · " +
        gates[s.step] +
        "</b><p>Simulated data only. Operator decisions and cinematic decisions are recorded separately.</p>" +
        row(
          btn("Incident JSON", "audit"),
          btn("Readings CSV", "runCsv"),
          btn("Maintenance report", "report"),
          localStorage.mfgFilm ? btn("Cinematic audit", "filmLog") : "",
          localStorage.mfgCheckpoint ? btn("Previous session", "history") : "",
        ) +
        "<h3>Event history</h3>" +
        s.log
          .slice()
          .reverse()
          .map(
            (l) =>
              "<section><small>T+" +
              l.second +
              " · " +
              esc(l.sender) +
              " → " +
              esc(l.recipient) +
              "</small><h3>" +
              esc(l.action) +
              "</h3><details><summary>Evidence</summary>" +
              json(l) +
              "</details></section>",
          )
          .join("");
      break;
    case "Audio":
      html = audioPanel();
      break;
  }
  panel.innerHTML =
    btn("✕", "close", "close") +
    "<b>JB　/　SMART MANUFACTURING</b><h2>" +
    (p === "new" ? "Interactive Mode" : esc(p)) +
    "</h2>" +
    html;
  panel.showModal();
  panel.scrollTop = 0;
  if ($("quality"))
    $("quality").onchange = (e) => world?.quality(+e.target.value);
}
function download(a) {
  let s = a === "csv" && landing ? baseline : state,
    ext = "json",
    text = JSON.stringify(s, null, 2);
  if (a === "filmLog") text = localStorage.mfgFilm;
  if (a === "history") text = localStorage.mfgCheckpoint;
  if (a === "csv" || a === "runCsv") {
    ext = "csv";
    text =
      "second,vibration_mm_s\n" +
      s.samples.map((p) => p.second + "," + p.vibration).join("\n");
  }
  if (a === "report") {
    ext = "txt";
    text = [
      "JB Smart Manufacturing Digital Twin · Fictional training record",
      "Line A / M-04",
      scenarios[s.scenario],
      gates[s.step],
      s.plan || "No plan generated",
      detail(s),
      JSON.stringify(s.impact || {}),
      ...s.log.map(
        (l) =>
          l.at +
          " · " +
          l.sender +
          " · " +
          l.action +
          " " +
          JSON.stringify(l.data),
      ),
    ].join("\n\n");
  }
  let el = document.createElement("a");
  el.href = URL.createObjectURL(
    new Blob([text], { type: "application/octet-stream" }),
  );
  el.download = "JB-M04-" + a + "." + ext;
  el.click();
  setTimeout(() => URL.revokeObjectURL(el.href), 3000);
}
document.onclick = (e) => {
  let a = e.target.dataset.do;
  if (!a) return;
  if (audioAction(a)) return;
  if (a.startsWith("cam")) {
    panel.close();
    world?.set(+a.slice(3));
    return;
  }
  if (["csv", "runCsv", "audit", "history", "report", "filmLog"].includes(a))
    return download(a);
  switch (a) {
    case "cinematic":
      return startFilm();
    case "close":
      return panel.close();
    case "overview":
      world?.set(0);
      return panel.close();
    case "interactive":
      return show("new");
    case "saved":
      return start(JSON.parse(localStorage.mfgRun));
    case "recover": {
      let last = JSON.parse(localStorage.mfgCheckpoint);
      if (localStorage.mfgRun) localStorage.mfgCheckpoint = localStorage.mfgRun;
      return start(last);
    }
    case "begin": {
      let s;
      try {
        s = fresh(+$("caseId").value, false, {
          limit: +$("limit").value,
          minutes: +$("minutes").value,
          reserve: +$("reserve").value,
        });
      } catch {
        return alert(
          "Use an alarm limit between 3 and 6, and whole numbers within the other ranges.",
        );
      }
      if (localStorage.mfgRun) localStorage.mfgCheckpoint = localStorage.mfgRun;
      enable(false);
      start(s);
      speak(...lines[1]);
      return;
    }
    case "home":
      cancel();
      world?.set(0);
      return showLanding();
    case "pause":
    case "resume":
      return runAction(a);
    case "forward": {
      panel.close();
      const k = state.step;
      if (k === 0) return show("Telemetry");
      if ([6, 9].includes(k)) return show("Plan");
      if (k === 10) return show("Reports");
      if (k === 3 && !state.stock) {
        runAction("supply");
        return runAction("next");
      }
      if (k === 4 && !state.guard) {
        runAction("guard");
        return runAction("next");
      }
      return runAction("next");
    }
    case "approve":
    case "revise":
    case "release": {
      const note = $("note").value.trim();
      if (!note || (a !== "revise" && !$("ack").checked)) {
        $("validation").textContent =
          "Enter a rationale and confirm the review before authorization.";
        return;
      }
      if (runAction(a, note)) {
        panel.close();
        if (landing) start(state);
      } else
        $("validation").textContent =
          "Approval blocked. Inspect the safety and inventory checks.";
      return;
    }
    default:
      return show(a);
  }
};
tabs.innerHTML = ["Telemetry", "Agents", "Plan", "Reports", "Profile"]
  .map((p) => btn(p, p))
  .join("");
full.onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen?.();
sound.onclick = () => show("Audio");
const clips = {};
let clip,
  context,
  master,
  voices = [],
  synth = window.speechSynthesis,
  err = "",
  speechErr = "",
  status = "Idle",
  muted = false,
  spoken = true,
  captions = true,
  transcript = true,
  queue = [],
  playing = false,
  token = 0,
  lastLine,
  watch,
  ambient;
let volumes = [0.7, 0.28, 0.89, 0.55],
  effects = [
    "Master",
    "Keyboard",
    "Mouse",
    "Footsteps",
    "Chair",
    "Ambience",
    "Notification",
    "Paper",
    "Printer",
    "Warning",
    "Approval",
  ];
function refresh() {
  voices = synth?.getVoices() || [];
  if (page === "Audio" && panel.open) show(page);
}
synth?.addEventListener("voiceschanged", refresh);
refresh();
const voice = (i) => {
  let en = voices.filter((v) => /^en/i.test(v.lang));
  return en[i % en.length];
};
function audioPanel() {
  return (
    btn("Enable Audio and Test Sound", "enable", "primary") +
    json({
      context: context?.state || "Disabled",
      muted,
      speech: !!synth,
      voices: voices.length,
      selected: names.map(
        (n, i) => n + " · " + (voice(i)?.name || "Browser default"),
      ),
      status,
      err,
      speechErr,
    }) +
    "<p>Browser speech with bundled Flite clips for core lines. Verify audibility by ear. Online system voices may use a network service. Test sounds require audio enabled.</p>" +
    row(
      ...["Mute", "Dialogue", "Bubbles", "Transcript", "Replay"].map((n, i) =>
        btn(
          n +
            [
              " · " + muted,
              " · " + spoken,
              " · " + captions,
              " · " + transcript,
              "",
            ][i],
          "sound" + i,
        ),
      ),
    ) +
    "<div class=grid>" +
    volumes
      .map(
        (v, i) =>
          "<label>" +
          ["Master", "Environment", "Dialogue", "Notifications"][i] +
          '<input type=range min=0 max=1 step=.01 value="' +
          v +
          '" data-volume="' +
          i +
          '"></label>',
      )
      .join("") +
    "</div>" +
    row(...effects.map((n, i) => btn(n, "fx" + i))) +
    "<hr>" +
    row(...names.map((n, i) => btn(n, "voice" + i))) +
    (transcript ? json(state.log.map((x) => x.sender + " · " + x.action)) : "")
  );
}
panel.oninput = (e) => {
  let k = e.target.dataset.volume;
  if (k !== undefined) {
    volumes[k] = +e.target.value;
    if (master) master.gain.value = muted ? 0 : volumes[0];
    if (ambient) ambient.gain.value = 0.034 * volumes[1];
  }
};
function fx(i, p = 0) {
  if (context?.state !== "running") return;
  let t = context.currentTime,
    g = context.createGain(),
    pan = context.createStereoPanner(),
    dur = [0.5, 0.055, 0.028, 0.16, 0.32, 1, 0.33, 0.21, 0.64, 0.48, 0.7][i];
  let pos = world?.spatial(p);
  pan.pan.value = pos?.pan || 0;
  g.connect(pan).connect(master);
  let n;
  if ((i > 0 && i < 6) || i === 7 || i === 8) {
    let b = context.createBuffer(
        1,
        Math.ceil(context.sampleRate * dur),
        context.sampleRate,
      ),
      a = b.getChannelData(0);
    for (let j = 0; j < a.length; j++)
      a[j] = (Math.random() * 2 - 1) * (i === 8 ? Math.sin(j * 0.003) : 1);
    n = context.createBufferSource();
    n.buffer = b;
    let filter = context.createBiquadFilter();
    filter.frequency.value = [0, 3100, 4500, 340, 940, 580, 0, 6400, 1900][i];
    n.connect(filter).connect(g);
  } else {
    n = context.createOscillator();
    n.frequency.value = [440, 0, 0, 0, 0, 0, 720, 0, 0, 310, 523][i];
    n.frequency.setValueAtTime(n.frequency.value, t);
    n.frequency.setValueAtTime(
      n.frequency.value * (i === 9 ? 0.7 : 1.5),
      t + dur * 0.45,
    );
    n.connect(g);
  }
  g.gain.setValueAtTime(
    0.38 *
      (cinema && playing ? 0.32 : 1) *
      (pos?.gain || 1) *
      volumes[(i && i < 6) || i === 7 || i === 8 ? 1 : 3],
    t,
  );
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.start();
  n.stop(t + dur);
}
async function enable(test = true) {
  try {
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.connect(context.destination);
      master.gain.value = volumes[0];
      ambient = context.createGain();
      ambient.gain.value = 0.034 * volumes[1];
      ambient.connect(master);
      for (let f of [61, 122, 183, 245]) {
        let n = context.createOscillator();
        n.frequency.value = f;
        n.connect(ambient);
        n.start();
      }
      context.onstatechange = refresh;
    }
    await context.resume();
    if (context.state !== "running") throw Error("Tap again to resume audio");
    err = "";
    if (test) muted = false;
    master.gain.value = muted ? 0 : volumes[0];
    if (test) fx(0);
  } catch (e) {
    err = String(e);
  }
  refresh();
}
function cancel() {
  duck(false);
  token++;
  clip?.stop();
  clip = null;
  clearTimeout(watch);
  queue = [];
  playing = false;
  synth?.cancel();
  bubble.hidden = true;
  status = "Idle";
}
function speak(i, line, urgent = false) {
  if (urgent) cancel();
  queue.push([i, line]);
  if (!playing) next();
}
function next() {
  if (!queue.length || (!cinema && !landing && state.paused)) return;
  playing = true;
  let [i, line] = (lastLine = queue.shift()),
    id = ++token;
  world?.talk(i);
  bubble.hidden = !!cinema || !captions;
  bubble.innerHTML =
    "<b>" +
    esc(i ? names[i] : "Jon Barrett — " + professionalTitle) +
    "</b><br>" +
    esc(line);
  let finish = () => {
    if (id !== token) return;
    token++;
    duck(false);
    if (cinema) cinema.ended = performance.now();
    clearTimeout(watch);
    playing = false;
    status = "Idle";
    bubble.hidden = true;
    next();
  };
  watch = setTimeout(finish, Math.max(2800, line.length * 47));
  if (!spoken || muted || context?.state !== "running") {
    status = "Captions only";
    return;
  }
  duck(true);
  let file = filmClips[line] || clips[line.replace(/^Demo. /, "")];
  function fallback() {
    if (!file) {
      status = "Captions only";
      return;
    }
    clearTimeout(watch);
    watch = setTimeout(finish, 12000);
    fetch(file)
      .then((r) => r.arrayBuffer())
      .then((b) => context.decodeAudioData(b))
      .then((b) => {
        if (id !== token) return;
        clearTimeout(watch);
        clip = context.createBufferSource();
        clip.buffer = b;
        let gain = context.createGain();
        gain.gain.value = volumes[2];
        clip.connect(gain).connect(master);
        clip.onended = finish;
        clip.start();
        status = "Bundled clip · " + file;
        refresh();
      })
      .catch((e) => {
        err = String(e);
        watch = setTimeout(finish, 3000);
      });
  }
  if (!synth || (!voices.length && file)) {
    fallback();
    return;
  }
  let u = new SpeechSynthesisUtterance(line);
  u.lang = "en-US";
  if (voice(i)) u.voice = voice(i);
  u.pitch = [0.89, 1.14, 0.99, 1.27, 0.78, 1.03][i];
  u.rate = [0.96, 1.06, 1, 1.09, 0.92, 1.12][i];
  u.volume = volumes[0] * volumes[2];
  status = "Requested";
  u.onstart = () => {
    if (id === token) {
      clearTimeout(watch);
      status = "Speaking";
      const verify = () => {
        if (id !== token) return;
        if (synth.speaking || synth.paused || cinema?.paused) {
          watch = setTimeout(verify, 2000);
        } else finish();
      };
      watch = setTimeout(verify, 15000);
    }
  };
  u.onend = () => {
    if (id === token) {
      clearTimeout(watch);
      watch = setTimeout(finish, 650);
    }
  };
  u.onerror = (e) => {
    if (id === token) {
      speechErr = e.error;
      status = "Text fallback";
      clearTimeout(watch);
      watch = setTimeout(finish, 3000);
      fallback();
      refresh();
    }
  };
  clearTimeout(watch);
  watch = setTimeout(() => {
    if (id !== token) return;
    if (synth.speaking || synth.paused || cinema?.paused) return;
    speechErr = "Speech did not start";
    u.onerror = u.onend = null;
    synth.cancel();
    if (file) fallback();
    else finish();
  }, 13000);
  synth.speak(u);
}
function audioAction(a) {
  if (a === "enable") {
    enable();
    return true;
  }
  if (a.startsWith("fx") || a.startsWith("voice")) {
    if (context?.state !== "running") err = "Enable audio first";
    else if (a.startsWith("fx")) fx(+a.slice(2));
    else {
      let i = +a.slice(5);
      speak(i, names[i] + ". Manufacturing voice test.", true);
    }
    refresh();
    return true;
  }
  if (!a.startsWith("sound")) return false;
  switch (+a.slice(5)) {
    case 0:
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : volumes[0];
      if (muted) cancel();
      break;
    case 1:
      spoken = !spoken;
      if (!spoken) cancel();
      break;
    case 2:
      captions = !captions;
      bubble.hidden = !captions || !playing;
      break;
    case 3:
      transcript = !transcript;
      break;
    case 4:
      if (lastLine) speak(...lastLine, true);
      break;
  }
  refresh();
  return true;
}
document.addEventListener("visibilitychange", () => {
  if (cinema) {
    if (document.hidden && !cinema.paused) pauseFilm();
    return;
  }
  if (document.hidden) {
    context?.suspend();
    synth?.pause();
  } else if (!state.paused) {
    context?.resume().catch((e) => (err = String(e)));
    synth?.resume();
  }
});
document.addEventListener("pointerdown", () => {
  if (!cinema && !state.paused) fx(2);
});
const prefs = {
  duration: 60,
  count: 3,
  scenario: 0,
  photo: true,
  bubbles: true,
  subtitles: true,
  dash: true,
  motion: true,
  hideNav: false,
  ...JSON.parse(localStorage.mfgPrefs || "{}"),
};
function syncPrefs() {
  document.body.classList.toggle("noPhoto", !prefs.photo);
  localStorage.mfgPrefs = JSON.stringify(prefs);
}
syncPrefs();
function settings() {
  let choice = (key, label, values) =>
    "<label>" +
    label +
    '<select id="c_' +
    key +
    '">' +
    values
      .map(
        ([n, l]) =>
          '<option value="' +
          n +
          '" ' +
          (prefs[key] === n ? "selected" : "") +
          ">" +
          l +
          "</option>",
      )
      .join("") +
    "</select></label>";
  setup.innerHTML =
    '<button class="close" id="done">Done</button><b>Recording setup</b><h2>Cinematic portfolio</h2><p>Simulated factory data and decisions. Your interactive session stays separate.</p><div class=grid>' +
    choice("duration", "Presentation", [
      [30, "30 seconds"],
      [60, "60 seconds"],
      [90, "90 seconds"],
      [120, "120 seconds"],
      [180, "Full workflow · 3 min"],
    ]) +
    choice("count", "Countdown", [
      [3, "3 seconds"],
      [5, "5 seconds"],
    ]) +
    choice("scenario", "Demonstration", [
      [0, "Spindle vibration"],
      [1, "Spare shortage"],
      [2, "Open guard"],
    ]) +
    "</div><div class=grid>" +
    Object.entries({
      bubbles: "Dialogue bubbles",
      subtitles: "Subtitles",
      dash: "Dashboard and excerpts",
      motion: "Automatic camera",
      photo: "Portrait overlays",
      hideNav: "Hide secondary controls",
    })
      .map(
        ([k, l]) =>
          '<label><input type=checkbox id="c_' +
          k +
          '" ' +
          (prefs[k] ? "checked" : "") +
          "> " +
          l +
          "</label>",
      )
      .join("") +
    "</div><hr><div class=row>" +
    photo() +
    "<div>Jon Barrett<br>" +
    titleMarkup +
    '</div><button id="restorePhoto">Original photo</button></div><label>Replace on this device only<input id=uploadPhoto type=file accept="image/png,image/jpeg,image/webp"></label><p id=msg>Tap the factory or press H to restore controls. Space pauses. R restarts. Esc exits. Use landscape for a 16:9 recording. Timing follows speech.</p><div class=row><button class=primary id=go>Start Cinematic Demo</button><button id=wide>Full screen</button></div>';
  setup.onchange = (e) => {
    let el = e.target;
    if (el.id.startsWith("c_")) {
      prefs[el.id.slice(2)] = el.type === "checkbox" ? el.checked : +el.value;
      syncPrefs();
    }
  };
  $("uploadPhoto").onchange = async (e) => {
    try {
      let file = e.target.files[0];
      if (!file) return;
      if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 12000000)
        throw Error("Choose a WebP, PNG or JPEG under 12 MB.");
      let bitmap = await createImageBitmap(file),
        canvas = document.createElement("canvas");
      let f = Math.min(1, 480 / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * f));
      canvas.height = Math.max(1, Math.round(bitmap.height * f));
      canvas
        .getContext("2d")
        .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      localStorage.mfgPortrait = canvas.toDataURL("image/webp", 0.94);
      prefs.photo = true;
      syncPrefs();
      render();
      settings();
    } catch (err) {
      $("msg").textContent = err.message;
    }
  };
  $("restorePhoto").onclick = () => {
    delete localStorage.mfgPortrait;
    prefs.photo = true;
    syncPrefs();
    render();
    settings();
  };
  $("wide").onclick = () => full.click();
  $("go").onclick = () => {
    setup.close();
    startFilm();
  };
  $("done").onclick = () => setup.close();
  setup.showModal();
}
filmSetup.onclick = settings;
filmStart.onclick = () => startFilm();
function duck(on) {
  if (!ambient || !context) return;
  layer.dataset.ducked = String(on);
  ambient.gain.setTargetAtTime(
    0.034 * volumes[1] * (on ? 0.16 : 1),
    context.currentTime,
    0.09,
  );
}
const layer = document.createElement("div");
layer.id = "cinema";
layer.hidden = true;
scene.append(layer);
layer.innerHTML =
  "<div id=identity></div><div id=badge></div><div id=excerpt></div><div id=quote></div><div id=caption></div><div id=summary></div><div id=track><div></div></div><div id=number></div><div id=filmTools></div>";
const toolNames = {
  pause: "Pause",
  restart: "Restart",
  exit: "Exit",
  full: "Full screen",
  nav: "Navigation",
  bubbles: "Bubbles",
  subtitles: "Subtitles",
  dash: "Dashboard",
  photo: "Photo",
  motion: "Camera",
  hide: "Hide",
};
function controls() {
  $("filmTools").innerHTML = Object.entries(toolNames)
    .map(
      ([k, v]) =>
        '<button data-cmd="' +
        k +
        '" class="' +
        (["bubbles", "subtitles", "dash", "photo", "motion"].includes(k)
          ? "secondary "
          : "") +
        (prefs[k] ? "active" : "") +
        '">' +
        (k === "pause" && cinema.paused ? "Resume" : v) +
        "</button>",
    )
    .join("");
  layer.classList.toggle("hideNav", prefs.hideNav);
}
function toggleTools(show = $("filmTools").hidden) {
  $("filmTools").hidden = !show;
}
function pauseFilm() {
  let c = cinema;
  if (!c || c.finished) return;
  c.paused = !c.paused;
  c.last = performance.now();
  world?.pause(c.paused);
  toggleTools(true);
  controls();
  if (c.paused) {
    context?.suspend();
    synth?.pause();
  } else {
    context?.resume();
    synth?.resume();
    toggleTools(false);
  }
}
function endFilm() {
  if (!cinema) return;
  const previous = cinema.previous;
  cancel();
  cinema = null;
  layer.hidden = true;
  document.body.classList.remove("film");
  world?.cinema(null);
  world?.set(previous.view);
  if (landing) showLanding();
  else render();
  if (previous.tour) play();
  if (previous.audio === "running") context?.resume();
  else context?.suspend();
}
function startFilm() {
  const previous = cinema?.previous || {
    view: view.selectedIndex,
    audio: context?.state,
    tour: !landing,
  };
  clearInterval(timer);
  cancel();
  enable(false);
  const run = createFilm(null, prefs.scenario, prefs.duration);
  const c = (cinema = {
    previous,
    run,
    index: -1,
    paused: false,
    last: performance.now(),
    elapsed: 0,
    delay: prefs.count * 1000,
    finished: false,
  });
  document.body.classList.add("film");
  layer.hidden = false;
  $("closing")?.remove();
  layer.dataset.key = "count";
  layer.dataset.complete = "false";
  layer.classList.toggle("noDash", !prefs.dash);
  $("identity").innerHTML =
    photo() + "<div><span>Jon Barrett</span><b>" + titleMarkup + "</b></div>";
  $("badge").innerHTML =
    "<b>Simulated decisions</b>Local rules · Simulated telemetry";
  for (let id of ["quote", "caption", "excerpt", "summary", "track"])
    $(id).hidden = true;
  $("number").hidden = false;
  $("number").textContent = prefs.count;
  controls();
  toggleTools(false);
  world?.cinema(positionBubble, fx);
  world?.pause(false);
  function loop(t) {
    if (c !== cinema || c.finished) return;
    if (!c.paused) {
      if (c.frame) layer.dataset.audio = status;
      c.elapsed += Math.max(0, t - c.last);
      if (c.index < 0)
        $("number").textContent = Math.max(
          1,
          Math.ceil((c.delay - c.elapsed) / 1000),
        );
      if (c.frame && c.ended && t - c.ended > 680) {
        $("quote").hidden = true;
        $("caption").hidden = true;
      }
      if (c.elapsed >= c.delay && !playing && (!c.ended || t - c.ended > 350)) {
        if (++c.index === run.shots.length) {
          c.finished = true;
          layer.dataset.complete = "true";
          $("quote").hidden = true;
          $("caption").hidden = true;
          world?.pause(true);
          try {
            localStorage.mfgFilm = JSON.stringify(run.s.log);
          } catch {
            err = "Browser storage full";
          }
          return;
        }
        $("number").hidden = true;
        let b = (c.frame = run.cue(c.index));
        c.ended = 0;
        c.elapsed = 0;
        c.delay =
          b.k === 12 ? Math.max(15000, b.duration * 1000) : b.duration * 1000;
        b.state = run.s;
        world?.shot(b, prefs.motion);
        drawFilm(b);
        if (!b.silent) speak(b.i, b.text);
        if (b.k === 9) {
          for (let j = 0; j < 6; j++)
            setTimeout(() => {
              if (cinema === c && !c.paused && b === c.frame) fx(1, 2);
            }, j * 144);
        } else if ([2, 8, 11, 13, 14].includes(b.k))
          fx([2, 13, 14].includes(b.k) ? 9 : 10, b.i);
      }
    }
    c.last = t;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
function drawFilm(b) {
  const {
    k,
    i,
    m,
    details: [title, text],
  } = b;
  layer.dataset.key = k;
  layer.dataset.cam = prefs.motion ? b.cam : 0;
  layer.dataset.speaker = i;
  layer.dataset.step = cinema.run.s.step;
  layer.style.setProperty("--tone", colors[i]);
  if (k === 12) {
    if (!$("closing")) {
      toggleTools(false);
      layer.append(closingCard(localStorage.mfgPortrait || portrait));
    }
    $("quote").hidden = $("caption").hidden = true;
    $("track").firstChild.style.width = "100%";
    return;
  }
  const first = k === 0;
  const ex = $("excerpt");
  ex.hidden = false;
  ex.className = first ? "book" : "";
  ex.innerHTML =
    (first ? photo() : "") +
    "<b>" +
    (first ? "Jon Barrett<br>" + titleMarkup : esc(b.title)) +
    "</b><h2>" +
    esc(title) +
    "</h2><p>" +
    (first ? disciplines.join("<br>") : esc(text)) +
    "</p>" +
    (first
      ? "<small>Professional portfolio · Simulated workflow</small>"
      : k === 11
        ? "<small>Incident log · Maintenance report · Sensor history</small>"
        : "");
  if (k === 2 || k === 10) ex.insertAdjacentHTML("beforeend", chart(b.state));
  ex.style.animation = "none";
  void ex.offsetWidth;
  ex.style.animation = "";
  $("summary").hidden = $("track").hidden = false;
  $("summary").innerHTML =
    "<span>" +
    esc(b.job) +
    "</span><span>" +
    esc(names[i]) +
    " · " +
    esc(b.title) +
    "</span><span>" +
    (b.state.samples.at(-1)?.vibration ?? "—") +
    " mm/s · " +
    (b.state.isolated ? "Held" : "Online") +
    "</span><span>" +
    b.decisions +
    " decisions · " +
    m.progress +
    "%</span>";
  $("track").firstChild.style.width = m.progress + "%";
  $("quote").hidden = !prefs.bubbles || b.silent || (first && prefs.subtitles);
  $("caption").hidden = !prefs.subtitles || b.silent;
  $("quote").innerHTML =
    "<b>" + esc(names[i]) + " · " + roles[i] + "</b>" + esc(b.text);
  $("caption").innerHTML =
    (i === 0 ? photo() : "") +
    "<div><b>" +
    esc(names[i]) +
    "</b>" +
    esc(b.text) +
    "</div>";
  if (b.silent) world?.talk(i);
  $("quote").style.visibility = "hidden";
}
function positionBubble(faces, i) {
  const el = $("quote");
  if (el.hidden || !cinema) return;
  const w = scene.clientWidth,
    h = scene.clientHeight,
    W = el.offsetWidth,
    H = el.offsetHeight,
    origin = scene.getBoundingClientRect();
  let f = faces[i],
    x = f.visible ? f.x : w * 0.6,
    y = f.visible ? f.y : h * 0.5,
    r = f.r;
  const obstacles = [
    "identity",
    "badge",
    "excerpt",
    "caption",
    "summary",
    "filmTools",
  ]
    .map((id) => $(id).getBoundingClientRect())
    .filter((a) => a.width)
    .map((a) => [
      a.left - origin.left - 7,
      a.top - origin.top - 7,
      a.right - origin.left + 7,
      a.bottom - origin.top + 7,
      2,
    ]);
  faces.forEach((p, j) => {
    if (p.visible) {
      const [x, y, r] = p.monitor;
      obstacles.push([x - r, y - r * 0.58, x + r, y + r * 0.58, 0.6]);
    }
    if (p.visible)
      obstacles.push([
        p.x - p.r,
        p.y - p.r,
        p.x + p.r,
        p.y + p.r,
        j === i ? 40 : 4,
      ]);
  });
  let best = Infinity,
    left = 0,
    top = 0;
  for (let [a, b] of [
    [x - W / 2, y - H - r - 14],
    [x + r + 18, y - H / 2],
    [x - W - r - 18, y - H / 2],
    [x - W / 2, y + r + 20],
    [w * 0.32, h * 0.15],
    [w * 0.68, h * 0.27],
    [w * 0.36, h * 0.6],
    [w * 0.05, h * 0.22],
  ]) {
    a = Math.max(w * 0.03, Math.min(w * 0.97 - W, a));
    b = Math.max(h * 0.04, Math.min(h * 0.94 - H, b));
    let penalty = Math.hypot(a + W / 2 - x, b + H / 2 - y);
    for (let [l, t, right, bottom, n] of obstacles)
      penalty +=
        n *
        Math.max(0, Math.min(a + W, right) - Math.max(a, l)) *
        Math.max(0, Math.min(b + H, bottom) - Math.max(b, t));
    if (penalty < best) {
      best = penalty;
      left = a;
      top = b;
    }
  }
  el.style.visibility = "visible";
  el.dataset.face = [f.x, f.y, f.r].join(",");
  el.style.left = left + "px";
  el.style.top = top + "px";
}
scene.addEventListener("click", (e) => {
  if (!cinema) return;
  if (e.target.closest("#closing a")) return;
  const key = e.target.dataset.cmd;
  if (!key) return toggleTools();
  if (key === "exit") return endFilm();
  if (key === "restart") return startFilm();
  if (key === "pause") return pauseFilm();
  if (key === "hide") return toggleTools(false);
  if (key === "full") return full.click();
  if (key === "nav") prefs.hideNav = !prefs.hideNav;
  else prefs[key] = !prefs[key];
  syncPrefs();
  controls();
  layer.classList.toggle("noDash", !prefs.dash);
  if (cinema.frame) {
    drawFilm(cinema.frame);
    if (key === "motion") world?.shot(cinema.frame, prefs.motion);
  }
});
window.addEventListener("keydown", (e) => {
  if (!cinema) return;
  const k = e.key.toLowerCase();
  if (k === "h") toggleTools();
  if (k === "escape") endFilm();
  if (k === "r") startFilm();
  if (k === " ") {
    e.preventDefault();
    pauseFilm();
  }
});

showLanding();
