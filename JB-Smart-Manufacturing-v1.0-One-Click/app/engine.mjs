import { introduction, disciplines } from "./branding.mjs";
export const names = [
  "Jon Barrett",
  "Maintenance",
  "Production",
  "Quality",
  "Inventory",
  "Safety",
];
export const roles = [
  "Agentic AI Software Engineer & Content Marketing Manager",
  "Predictive maintenance",
  "Production optimization",
  "Quality assurance",
  "Inventory management",
  "Industrial safety",
];
export const colors = [
  "#5af2d2",
  "#ffc062",
  "#68d8ff",
  "#c7adff",
  "#94e4a5",
  "#ff8e86",
];
export const scenarios = [
  "Spindle vibration",
  "Spare shortage",
  "Open guard",
  "Transient spike",
  "Normal production",
];
export const gates = [
  "Monitoring",
  "Anomaly detected",
  "Capacity assessed",
  "Batch isolated",
  "Stock checked",
  "Safety review",
  "Plan ready",
  "Authorized",
  "Service complete",
  "Trial passed",
  "Production restored",
];
export const closeLine =
  "Thank you for watching the demonstration. Explore my agentic AI engineering proofs of concepts on GitHub, visit my professional portfolio, and connect with me on LinkedIn.";
export const lines = [
  [0, introduction],
  [0, "Monitor the spindle and report any sustained vibration."],
  [1, "Three high readings. The spindle is on hold."],
  [2, "I recommend diverting work to the reserve cell."],
  [3, "I have quarantined the last production batch."],
  [4, "One replacement kit is reserved."],
  [5, "The simulated isolation checks passed."],
  [1, "The maintenance plan is ready for engineering review."],
  [0, "I authorize this simulated maintenance plan."],
  [1, "Service is complete. Begin the trial cycle."],
  [3, "Trial readings and dimensions passed inspection."],
  [5, "The line has returned to production."],
  [0, closeLine],
  [4, "No kit is available. Request a simulated delivery."],
  [5, "The guard signal is open. Keep the line on hold."],
  [0, "I have requested a revised production plan."],
  [0, "I release the line after trial inspection."],
  [0, "I have suspended the simulation."],
  [0, "Resume monitoring the production cell."],
  [1, "The vibration spike cleared before the alarm limit."],
  [2, "The reserve cell is unavailable. Plan a full production stop."],
];
export function fresh(scenario = 0, sim = false, config = {}) {
  const { limit = 4.5, minutes = 20, reserve = 36 } = config;
  if (
    !Number.isInteger(scenario) ||
    !scenarios[scenario] ||
    !Number.isFinite(limit) ||
    limit < 3 ||
    limit > 6 ||
    !Number.isInteger(minutes) ||
    minutes < 5 ||
    minutes > 90 ||
    !Number.isInteger(reserve) ||
    reserve < 0 ||
    reserve > 60
  )
    throw Error("Invalid simulation settings");
  return {
    scenario,
    sim,
    limit,
    minutes,
    reserve,
    step: 0,
    time: 0,
    samples: [],
    stock: scenario === 1 ? 0 : 2,
    guard: scenario !== 2,
    isolated: false,
    reserved: false,
    held: 0,
    count: 0,
    high: 0,
    paused: false,
    decisions: [],
    log: [],
    agents: names.map((name, i) => ({
      name,
      role: roles[i],
      status: i ? "Standby" : "Monitoring",
      runs: 0,
    })),
    revision: 1,
    alarm: false,
  };
}
function event(s, i, action, data = {}, to = 0) {
  s.log.push({
    id: s.log.length + 1,
    at: new Date().toISOString(),
    second: s.time,
    sender: names[i],
    recipient: names[to],
    action,
    data,
    stage: gates[s.step],
    actor: i ? "Local rule" : s.sim ? "Simulated reviewer" : "Operator",
    simulatedDecision: s.sim,
  });
  const a = s.agents[i];
  a.status = action;
  a.runs++;
}
function announce(s, index, data, to) {
  const [i, line] = lines[index];
  s.line = index;
  event(s, i, line, data, to);
}
function sample(s, v) {
  s.samples.push({ second: ++s.time, vibration: +v.toFixed(2) });
}
export function monitor(s) {
  if (s.paused || s.step !== 0) return false;
  const n = s.time + 1,
    noise = 0.13 * Math.sin(n * 2.2) + 0.08 * Math.cos(n * 0.8);
  const v =
    (n >= 7 && (s.scenario < 3 || (s.scenario === 3 && n === 7))
      ? 6.65 + 0.18 * (n - 7)
      : 1.72) + noise;
  sample(s, v);
  if (n % 3 === 0) s.count++;
  s.high = v >= s.limit ? s.high + 1 : 0;
  if (s.high === 3) {
    s.step = 1;
    s.alarm = true;
    s.isolated = true;
    s.peak = Math.max(...s.samples.slice(-3).map((x) => x.vibration));
    announce(
      s,
      2,
      { peak: s.peak, threshold: s.limit, consecutive: s.high },
      2,
    );
  } else if (n === 8 && s.scenario === 3) announce(s, 19, { consecutive: 0 });
  return true;
}
export function impact(s) {
  let gross = Math.floor((120 * s.minutes) / 60),
    saved = Math.floor((s.reserve * s.minutes) / 60);
  return { gross, saved, loss: gross - saved };
}
export function blockers(s) {
  const list = [];
  if (!s.alarm || !s.isolated) list.push("Isolation unconfirmed");
  if (!s.guard) list.push("Guard signal open");
  if (!s.reserved || s.stock < 1) list.push("No reserved kit");
  if (!s.held) list.push("Batch review pending");
  if (!s.safety) list.push("Safety review pending");
  return list;
}
export function act(s, command, note = "") {
  if (s.paused && command !== "resume") return false;
  if (command === "pause") {
    s.paused = true;
    announce(s, 17);
    return true;
  }
  if (command === "resume" && s.paused) {
    s.paused = false;
    announce(s, 18);
    return true;
  }
  if (command === "supply" && s.step === 3 && !s.stock) {
    s.stock = 1;
    event(s, 0, "Simulated delivery received", { stock: 1 }, 4);
    return true;
  }
  if (command === "guard" && s.step === 4 && !s.guard) {
    s.guard = true;
    event(s, 0, "Simulated guard signal restored", {}, 5);
    return true;
  }
  if (command === "revise" && s.step === 6) {
    s.decisions.push({
      action: "Rejected",
      revision: s.revision,
      note,
      sim: s.sim,
    });
    s.revision++;
    s.reserve = s.reserve ? 0 : 36;
    s.step = 1;
    s.safety = false;
    s.reserved = false;
    announce(s, 15, { note, revision: s.revision }, 2);
    return true;
  }
  if (command === "approve" || command === "demoApprove") {
    if (
      s.step !== 6 ||
      s.sim !== (command === "demoApprove") ||
      blockers(s).length ||
      !note.trim()
    )
      return false;
    s.step = 7;
    s.decisions.push({
      action: "Authorized",
      revision: s.revision,
      note,
      sim: s.sim,
    });
    announce(s, 8, { revision: s.revision, note, plan: s.plan }, 1);
    return true;
  }
  if (command === "release" || command === "demoRelease") {
    if (
      s.step !== 9 ||
      s.sim !== (command === "demoRelease") ||
      !s.trial ||
      !s.guard ||
      !s.isolated ||
      !s.decisions.some(
        (d) =>
          d.action === "Authorized" &&
          d.revision === s.revision &&
          d.sim === s.sim,
      )
    )
      return false;
    s.step = 10;
    s.isolated = false;
    s.alarm = false;
    s.decisions.push({ action: "Released", sim: s.sim, note });
    event(s, 0, lines[16][1], { note }, 5);
    announce(s, 11, { held: s.held });
    return true;
  }
  if (command !== "next") return false;
  switch (s.step) {
    case 1:
      s.impact = impact(s);
      s.step = 2;
      announce(s, s.reserve ? 3 : 20, s.impact, 3);
      break;
    case 2:
      s.held = Math.min(s.count, 3);
      s.step = 3;
      announce(s, 4, { units: s.held }, 4);
      break;
    case 3:
      if (!s.stock) {
        announce(s, 13);
        break;
      }
      s.reserved = true;
      s.step = 4;
      announce(s, 5, { stock: s.stock }, 5);
      break;
    case 4:
      if (!s.guard || !s.isolated) {
        announce(s, 14);
        break;
      }
      s.safety = true;
      s.step = 5;
      announce(s, 6, { guard: s.guard, isolated: s.isolated }, 1);
      break;
    case 5:
      if (blockers(s).length) return false;
      s.plan =
        "Keep M-04 isolated. Assign a qualified technician to inspect the spindle assembly and replace the simulated bearing kit. " +
        (s.reserve
          ? "Divert " + s.impact.saved + " units to cell B."
          : "Hold all scheduled work.") +
        " Validate a trial before release.";
      s.step = 6;
      announce(s, 7, { plan: s.plan, revision: s.revision });
      break;
    case 7:
      if (
        blockers(s).length ||
        !s.decisions.some(
          (d) =>
            d.action === "Authorized" &&
            d.revision === s.revision &&
            d.sim === s.sim,
        )
      )
        return false;
      s.stock--;
      s.reserved = false;
      s.step = 8;
      announce(s, 9, { minutes: s.minutes, remaining: s.stock }, 3);
      break;
    case 8:
      for (let v of [1.84, 1.76, 1.68]) sample(s, v);
      s.dimensions = [20.01, 19.99, 20.02];
      s.trial =
        s.samples.slice(-3).every((x) => x.vibration < s.limit) &&
        s.dimensions.every((x) => Math.abs(x - 20) <= 0.05);
      if (!s.trial) return false;
      s.step = 9;
      announce(
        s,
        10,
        { trial: s.samples.slice(-3), dimensions: s.dimensions },
        0,
      );
      break;
    default:
      return false;
  }
  return true;
}
export function detail(s) {
  const d = s.impact;
  return [
    "Bearing M-04 · " +
      s.high +
      " of 3 consecutive readings at or above " +
      s.limit +
      " mm/s.",
    "Peak " +
      s.peak +
      " mm/s · Three consecutive samples exceeded the simulated limit. Conveyor stopped.",
    d &&
      s.minutes +
        " minute window · " +
        d.gross +
        " scheduled units, " +
        d.saved +
        " recoverable, " +
        d.loss +
        " projected shortfall.",
    "Lot A17 · " +
      s.held +
      " units held for separate inspection. No automatic scrap decision.",
    "BR-04 bearing kit · " + s.stock + " on hand, one reserved for M-04.",
    "Guard closed · Stop confirmed · Simulated isolation confirmed.",
    s.plan,
    "Revision " +
      s.revision +
      " approved. Service can now proceed in the simulation.",
    "One kit consumed · " +
      s.stock +
      " remaining. The line is held for a controlled trial.",
    "Three vibration readings below limit. Trial dimensions within 20 ± 0.05 mm.",
    "M-04 online · " +
      s.held +
      " previous units still quarantined. " +
      s.log.length +
      " audit events.",
  ][s.step];
}
export function createFilm(job, scenario, seconds) {
  const s = fresh(scenario, true);
  const frames = [
    0,
    1,
    2,
    3,
    4,
    ...(scenario === 1 ? [13] : []),
    5,
    ...(scenario === 2 ? [14] : []),
    6,
    7,
    8,
    9,
    10,
    11,
    12,
  ];
  function cue(n) {
    let k = frames[n],
      [i, text] = lines[k];
    if (k === 0 || k === 1 || k === 12) {
      if (k === 1) for (let j = 0; j < 6; j++) monitor(s);
      announce(s, k, {}, k === 1 ? 1 : 0);
    } else if (k === 2) {
      for (let j = 0; j < 3; j++) monitor(s);
    } else if (k === 8)
      act(s, "demoApprove", "Simulated engineer accepted reviewed plan");
    else if (k === 11) act(s, "demoRelease", "Simulated trial accepted");
    else {
      if (k === 5 && !s.stock) act(s, "supply");
      if (k === 6 && !s.guard) act(s, "guard");
      act(s, "next");
    }
    if (s.line !== k) throw Error("Scenario out of sequence");
    return {
      k,
      i,
      text,
      title:
        k === 0
          ? "Portfolio"
          : k === 13
            ? "Stock exception"
            : k === 14
              ? "Safety hold"
              : gates[s.step],
      details:
        k === 0
          ? [
              "JB Agentic AI Smart Manufacturing Digital Twin v1.0",
              disciplines.join(" · "),
            ]
          : [k === 1 ? "Assembly line A" : names[i], k > 12 ? text : detail(s)],
      cam: [0, 6, 1, 2, 3, 4, 5, 1, 6, 1, 3, 0, 0, 4, 5][k],
      duration: k === 12 ? 15 : seconds / (frames.length - 1),
      m: { progress: s.step * 10 },
      decisions: s.decisions.length,
      job: "Line A · M-04",
      stage: gates[s.step],
    };
  }
  return { s, shots: frames, cue };
}
