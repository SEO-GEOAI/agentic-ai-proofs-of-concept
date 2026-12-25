import {
  fresh,
  monitor,
  act,
  blockers,
  createFilm,
  impact,
} from "./app/engine.mjs";
import { existsSync } from "node:fs";
import clips from "./app/film-clips.mjs";
let checks = 0;
function test(v, k) {
  if (!v) throw Error(k);
  checks++;
}
for (let i = 0; i < 5; i++) {
  let s = fresh(i);
  for (let j = 0; j < 60; j++) monitor(s);
  test(
    i < 3
      ? s.step === 1 && s.time === 9 && s.isolated
      : s.step === 0 && !s.alarm,
    "detection",
  );
  test(!act(s, "approve", "early"), "early");
  if (i >= 3) continue;
  act(s, "pause");
  test(!act(s, "next"), "pause");
  act(s, "resume");
  act(s, "next");
  test(s.impact.loss === 28 && s.impact.saved === 12, "impact");
  act(s, "next");
  test(s.held === 3, "quarantine");
  if (i === 1) {
    act(s, "next");
    test(s.step === 3 && !act(s, "approve", "shortage"), "missing stock");
    act(s, "supply");
  }
  act(s, "next");
  if (i === 2) {
    act(s, "next");
    test(s.step === 4 && !act(s, "approve", "guard"), "open guard");
    act(s, "guard");
  }
  act(s, "next");
  act(s, "next");
  test(
    s.step === 6 &&
      !act(s, "next") &&
      !act(s, "demoApprove", "bot") &&
      !act(s, "approve", ""),
    "authority",
  );
  test(act(s, "revise", "reroute") && s.step === 1, "revise");
  for (let j = 0; j < 5; j++) act(s, "next");
  test(s.impact.saved === 0 && s.revision === 2, "recompute");
  let restore = JSON.parse(JSON.stringify(s));
  restore.guard = false;
  test(!act(restore, "approve", "bad interlock"), "block");
  test(
    act(s, "approve", "evidence reviewed") && !act(s, "release", "early"),
    "authorize",
  );
  test(
    act(s, "next") && act(s, "next") && s.trial && !act(s, "demoRelease"),
    "trial",
  );
  test(act(s, "release", "checked") && !s.isolated && s.held === 3, "release");
  test(
    s.agents.every((a) => a.runs > 0),
    "agents",
  );
  for (let t of [30, 60, 90, 120, 180]) {
    let run = createFilm(null, i, t);
    for (let j = 0; j < run.shots.length; j++) {
      let cue = run.cue(j);
      test(existsSync("app/" + clips[cue.text]), "voice");
      test(!act(run.s, "approve", "manual"), "isolated");
    }
    test(run.s.step === 10 && run.s.decisions.every((x) => x.sim), "cinema");
  }
}
let seed = 42017,
  random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
for (let i = 0; i < 1000; i++) {
  let s = fresh(i % 3, false, {
    minutes: 5 + Math.floor(random() * 86),
    limit: 3 + 3 * random(),
    reserve: Math.floor(random() * 61),
  });
  let a = impact(s);
  test(a.gross === a.loss + a.saved && a.loss >= 0, "conservation");
  for (let j = 0; j < 9; j++) monitor(s);
  for (let j = 0; j < 15; j++)
    act(
      s,
      [
        "supply",
        "next",
        "next",
        "guard",
        "release",
        "demoApprove",
        "resume",
        "pause",
        "revise",
      ][Math.floor(random() * 9)],
    );
  test(
    s.step <= 6 && !s.decisions.some((d) => d.action === "Authorized"),
    "unauthorized progress",
  );
}
console.log({
  checks,
  failures: 0,
  seed: 42017,
  randomizedRuns: 1000,
  cinematicRuns: 15,
});
