export const ZONES = {
  hermes: { color: 0xffd166, cx: 0, cz: -12.5, w: 21, d: 9.5 },
  providers: { color: 0xa7e8bd, cx: 14, cz: 4.5, w: 22, d: 21.5 },
  cli: { color: 0xffc2d1, cx: -13.5, cz: 4.5, w: 23.5, d: 21.5 },
};

/* Labels come from i18n: "filter.all" and "zone.<key>". */
export const FILTERS = ["all", ...Object.keys(ZONES)];

const b = (id, name, color, cat, pos, extra = {}) => ({ id, name, color, cat, pos, status: "idle", activity: { k: "act.waiting", p: {} }, ...extra });

/* Status and activity are filled in live from agent.log (see live.js). */
export const BOTS = [
  b("hermes", "Hermes CLI", "#e8a00c", "hermes", [0, -12.4], { president: true }),
  b("gemini", "Gemini", "#1f6fb2", "providers", [8, -0.5]),
  b("codex", "Codex", "#0e7a5f", "providers", [20, -0.5]),
  b("router9", "9router", "#7c5cd6", "providers", [14, 9.5]),
  b("agentcli", "Agent CLI", "#d97b1e", "cli", [-13.5, 4.5]),
];
