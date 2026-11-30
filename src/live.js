import { BOTS } from "./data.js";

const byId = Object.fromEntries(BOTS.map((b) => [b.id, b]));
const PROVIDERS = [[/gemini/i, "gemini"], [/openai|codex/i, "codex"], [/9router/i, "router9"]];
const DAY = 86400000;

export const feed = [];
export const totals = {};
export const stats = { in: 0, out: 0, total: 0, calls: 0, latSum: 0, turns: 0, errors: 0, models: {}, session: null, lastTs: 0 };
const lastActive = {};
let turnActive = false;

function providerId(p) {
  const hit = PROVIDERS.find(([re]) => re.test(p || ""));
  return hit ? hit[1] : null;
}

function describe(ev) {
  if (ev.kind === "turn_start") return { k: "act.turnStart", p: { text: ev.text } };
  if (ev.kind === "api_call") return { k: "act.apiCall", p: { n: ev.n, model: ev.model, in: ev.in, out: ev.out, latency: ev.latency } };
  if (ev.kind === "turn_end") return { k: "act.turnEnd", p: { reason: ev.reason } };
  return { k: "act.error", p: { level: ev.level, text: ev.text } };
}

function touch(id, ev, text) {
  lastActive[id] = Math.max(lastActive[id] || 0, ev.ts);
  byId[id].activity = text;
}

function apply(ev) {
  const text = describe(ev);
  stats.lastTs = Math.max(stats.lastTs, ev.ts);
  if (ev.session) stats.session = ev.session;
  if (ev.kind === "turn_start") stats.turns++;
  if (ev.kind === "error") stats.errors++;
  if (ev.kind === "turn_start") turnActive = true;
  if (ev.kind === "turn_end") turnActive = false;
  if (ev.kind !== "error") touch("hermes", ev, text);
  if (ev.kind === "api_call") {
    const id = providerId(ev.provider);
    if (id) touch(id, ev, text);
    if (Date.now() - ev.ts < DAY) {
      const m = (stats.models[ev.model] = stats.models[ev.model] || { total: 0, calls: 0 });
      m.total += ev.total; m.calls++;
      stats.in += ev.in; stats.out += ev.out; stats.total += ev.total; stats.calls++; stats.latSum += ev.latency;
      totals.hermes = (totals.hermes || 0) + ev.total;
      if (id) totals[id] = (totals[id] || 0) + ev.total;
    }
  }
  feed.unshift({ ts: ev.ts, d: text });
  if (feed.length > 40) feed.length = 40;
}

function recompute() {
  const now = Date.now();
  const changed = [];
  BOTS.forEach((bot) => {
    const last = lastActive[bot.id] || 0;
    const status = bot.id === "hermes" ? (turnActive && now - last < 180000 ? "working" : "idle") : now - last < 20000 ? "working" : "idle";
    if (status !== bot.status) {
      bot.status = status;
      changed.push(bot.id);
    }
  });
  return changed;
}

export function connectLive({ onChange, onConnection }) {
  const src = new EventSource("/api/hermes/stream");
  let dirty = true;
  src.addEventListener("snapshot", (e) => {
    JSON.parse(e.data).forEach(apply);
    dirty = true;
  });
  src.addEventListener("event", (e) => {
    apply(JSON.parse(e.data));
    dirty = true;
  });
  src.onopen = () => onConnection(true);
  src.onerror = () => onConnection(false);
  setInterval(() => {
    const changed = recompute();
    if (changed.length || dirty) {
      dirty = false;
      onChange(changed);
    }
  }, 1000);
}
