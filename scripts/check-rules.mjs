// Hard checks for the project's rules. scripts/gate.sh runs it; any ✗ stops the push.
// The ids are the rows of FEATURES.md. A rule counts once you have seen it fail.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
let failed = 0;
const ran = new Set();
const check = (id, ok, msg) => { ran.add(id); if (!ok) { failed++; console.error(`✗ [${id}] ${msg}`); } };

const html = readFileSync(path.join(root, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
const logic = scripts.find(s => s[1].includes('id="logic"'))?.[2] ?? "";

// script: both inline scripts parse. A syntax error leaves a blank page.
let api = null;
try {
  api = new Function(logic + "; return { LESSONS, SCR, P, ORDER, newCube, run, home, parse };")();
  for (const s of scripts) if (s[2] !== logic) new Function(logic + s[2]);
  check("script", scripts.length === 2, `expected 2 inline scripts, found ${scripts.length}`);
} catch (e) {
  check("script", false, e.message);
}

if (api) {
  const { LESSONS, SCR, P, ORDER, newCube, run, home, parse } = api;
  const moves = d => (d.segs || []).map(s => s[0]).join(" ");
  const demos = LESSONS.flatMap(l => l.demos.map(d => ({ ...d, where: `${l.title} / ${d.label ?? "-"}` })));
  const at = (cs, h) => cs.find(c => c.home.join() === h);
  const all = (cs, hs) => hs.every(h => home(at(cs, h)));

  // parse: a token the parser skips would be shown as a chip but never turned.
  for (const d of demos) for (const s of [d.setup || "", moves(d)]) {
    const tokens = s.split(/\s+/).filter(Boolean);
    check("parse", parse(s).length === tokens.length && tokens.every(t => /^[RLUDFBM]['2]?$/.test(t)), `unknown move in ${d.where}: ${s}`);
  }

  // demos: a principle demo that claims to end solved does.
  for (const d of demos.filter(d => d.ends === "solved"))
    check("demos", run(newCube(), `${d.setup || ""} ${moves(d)}`).every(home), `does not end solved: ${d.where}`);

  // stages: the state after each real step is what the lesson text says.
  const after = k => run(newCube(), [SCR, ...ORDER.slice(0, ORDER.indexOf(k) + 1).map(x => P[x].map(s => s[0]).join(" "))].join(" "));
  const left = ["-1,-1,0", "-1,0,-1", "-1,0,1", "-1,-1,1", "-1,-1,-1"], right = left.map(h => h.replace("-1", "1"));
  const corners = ["-1,1,-1", "-1,1,1", "1,1,-1", "1,1,1"];
  check("stages", all(after("lb3"), left), "left bridge is not done after lb3");
  check("stages", all(after("rb3"), [...left, ...right]), "both bridges are not done after rb3");
  check("stages", corners.every(h => at(after("co"), h).m[1][1] === 1) && all(after("co"), [...left, ...right]), "corners are not yellow-up after co");
  check("stages", all(after("cp"), [...left, ...right, ...corners]), "corners are not home after cp");
  check("stages", all(after("lr"), [...left, ...right, ...corners, "-1,1,0", "1,1,0"]), "left and right layers are not done after lr");

  // solve: the whole real solve ends solved, and not one step early.
  const last = ORDER[ORDER.length - 1];
  check("solve", after(last).every(home), "the real solve does not end solved");
  check("solve", !after(ORDER[ORDER.length - 2]).every(home), "the cube is already solved before the last step");

  // focus: a highlight that matches no cubie greys out the whole cube.
  for (const d of demos.filter(d => d.focus))
    check("focus", newCube().some(c => d.focus(c.home)), `empty highlight: ${d.where}`);
}

// offline: one file, no build, no script from outside. Only the font stylesheet may be remote.
const remote = [...html.matchAll(/<(?:script|link|img)[^>]*(?:src|href)="(https?:[^"]+)"/g)].map(m => m[1]);
check("offline", remote.every(u => u.startsWith("https://fonts.googleapis.com/")), `remote resource: ${remote.join(", ")}`);
check("offline", !/<script[^>]*\ssrc=/.test(html), "a script is loaded from a file");
check("offline", readdirSync(root).filter(f => f.endsWith(".html")).length === 1, "more than one HTML file at the root");

// credit: the text is adapted from a CC BY-NC-SA 4.0 article; the licence needs the link and the licence name.
const src = "https://philoli.com/zh/blog/solve-rubiks-cube-without-formulas";
check("credit", html.split(src).length - 1 >= 2 && html.split("CC BY-NC-SA 4.0").length - 1 >= 2, "source link or licence name is missing from the first or last lesson");

// The feature map and this file list the same ids.
const map = existsSync(path.join(root, "FEATURES.md")) ? readFileSync(path.join(root, "FEATURES.md"), "utf8") : "";
const ids = new Set([...map.matchAll(/^\| `([a-z-]+)` \|/gm)].map(m => m[1]));
if (!map) { failed++; console.error("✗ no FEATURES.md"); }
for (const id of ids) if (!ran.has(id)) { failed++; console.error(`✗ FEATURES.md row \`${id}\` has no check`); }
for (const id of ran) if (!ids.has(id)) { failed++; console.error(`✗ check \`${id}\` has no FEATURES.md row`); }

if (failed) { console.error(`${failed} check(s) failed`); process.exit(1); }
console.log(`✓ ${ran.size} rules ok`);
