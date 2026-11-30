import "./style.css";
import { BOTS, FILTERS } from "./data.js";
import { createScene } from "./scene.js";
import { connectLive, feed, totals, stats } from "./live.js";
import { t, LANGS, getLang, setLang, onLangChange, applyStatic, locale } from "./i18n.js";

const sceneEl = document.getElementById("scene");
const popupEl = document.getElementById("popup");
const filtersEl = document.getElementById("filters");
const gridEl = document.getElementById("grid");
const liveEl = document.getElementById("live");
const feedEl = document.getElementById("feed");
const tokensEl = document.getElementById("tokens");
const debugEl = document.getElementById("debug");
const langEl = document.getElementById("lang");

let filter = "all";
let selected = null;
let hovered = null;
let api = null;
let connected = false;
const started = Date.now();

const fmt = (n) => new Intl.NumberFormat(locale()).format(n);
const clock = (ts) => new Date(ts).toLocaleTimeString(locale());
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const botById = (id) => BOTS.find((b) => b.id === id);
const badge = (bot) => `<span class="badge ${bot.status}">${t("status." + bot.status)}</span>`;
const activityText = (a) => t(a.k, a.p);
const activeId = () => hovered || selected;

/* ---------- popup ---------- */
function renderPopup() {
  const bot = botById(activeId());
  if (!bot) {
    popupEl.innerHTML = "";
    return;
  }
  popupEl.innerHTML = `<div class="popup"><b>${esc(bot.name)}</b>
    <div style="color:${bot.color};font-weight:700;font-size:12px">${esc(t("lane." + bot.id))}</div>
    ${badge(bot)}<p>${esc(activityText(bot.activity))}</p></div>`;
  positionPopup();
}

function positionPopup() {
  const el = popupEl.firstElementChild;
  const id = activeId();
  if (!el || !id || !api) return;
  const p = api.project(id);
  if (!p) return;
  el.style.left = Math.max(130, Math.min(sceneEl.clientWidth - 130, p.x)) + "px";
  el.style.top = p.y + "px";
  el.style.transform = "translate(-50%, calc(-100% - 12px))";
}

function select(id) {
  selected = id === selected ? null : id;
  api.setSelected(selected);
  renderPopup();
  renderCards();
}

/* ---------- office panel ---------- */
function renderLang() {
  langEl.innerHTML = LANGS.map((l) => `<button class="chip${l.code === getLang() ? " on" : ""}" data-lang="${l.code}" lang="${l.code}">${l.label}</button>`).join("");
  langEl.querySelectorAll("button").forEach((btn) => btn.addEventListener("click", () => setLang(btn.dataset.lang)));
}

function renderFilters() {
  filtersEl.innerHTML = FILTERS.map((key) => `<button class="chip${key === filter ? " on" : ""}" data-key="${key}">${t(key === "all" ? "filter.all" : "zone." + key)}</button>`).join("");
  filtersEl.querySelectorAll("button").forEach((btn) =>
    btn.addEventListener("click", () => {
      filter = btn.dataset.key;
      renderFilters();
      renderCards();
    })
  );
}

function renderCards() {
  gridEl.innerHTML = BOTS.map((bot) => {
    const dim = filter !== "all" && bot.cat !== filter;
    const tokens = totals[bot.id] ? `<div class="act">${t("card.tokens", { n: fmt(totals[bot.id]) })}</div>` : "";
    return `<button class="card${selected === bot.id ? " sel" : ""}${dim ? " dim" : ""}" data-id="${bot.id}">
      <b>${esc(bot.name)}</b><div class="lane" style="color:${bot.color}">${esc(t("lane." + bot.id))}</div>
      ${badge(bot)}<div class="act">${esc(activityText(bot.activity))}</div>${tokens}</button>`;
  }).join("");
  gridEl.querySelectorAll(".card").forEach((el) => el.addEventListener("click", () => select(el.dataset.id)));
}

/* ---------- live status, token and activity panels ---------- */
function renderLive() {
  liveEl.innerHTML = `<i class="${connected ? "on" : ""}"></i>` + (connected ? t("live.on", { tokens: fmt(totals.hermes || 0) }) : t("live.off"));
  feedEl.innerHTML = feed.slice(0, 12).map((f) => `<li><span>${clock(f.ts)}</span> ${esc(activityText(f.d))}</li>`).join("");
}

const bar = (label, v, max, color) =>
  `<li><div class="trow"><b>${esc(label)}</b><span>${fmt(v)}</span></div><div class="tbar"><div style="width:${max ? (v / max) * 100 : 0}%;background:${color}"></div></div></li>`;

function renderTokens() {
  const models = Object.entries(stats.models).sort((a, b) => b[1].total - a[1].total);
  const maxM = models[0] ? models[0][1].total : 0;
  const maxA = Math.max(0, ...BOTS.map((b) => totals[b.id] || 0));
  const latency = stats.calls ? (stats.latSum / stats.calls).toFixed(1) + "s" : "-";
  const cells = [["tok.total", fmt(stats.total)], ["tok.in", fmt(stats.in)], ["tok.out", fmt(stats.out)], ["tok.calls", fmt(stats.calls)], ["tok.latency", latency]];
  tokensEl.innerHTML = `<div class="stats">${cells.map(([k, v]) => `<div class="stat"><div class="v">${v}</div><div class="c">${t(k)}</div></div>`).join("")}</div>
    <h3>${t("tok.models")}</h3><ul class="tlist">${models.map(([m, x]) => bar(m, x.total, maxM, "#1f6fb2")).join("") || `<li>${t("tok.none")}</li>`}</ul>
    <h3>${t("tok.agents")}</h3><ul class="tlist">${BOTS.map((b) => bar(b.name, totals[b.id] || 0, maxA, b.color)).join("")}</ul>`;
}

function renderDebug() {
  const up = Math.floor((Date.now() - started) / 1000);
  const hms = [Math.floor(up / 3600), Math.floor((up % 3600) / 60), up % 60].map((n) => String(n).padStart(2, "0")).join(":");
  const rows = [
    ["dbg.connection", t(connected ? "conn.live" : "conn.down")], ["dbg.session", stats.session || "-"], ["dbg.turns", stats.turns],
    ["dbg.calls", stats.calls], ["dbg.errors", stats.errors], ["dbg.last", stats.lastTs ? new Date(stats.lastTs).toLocaleString(locale()) : "-"], ["dbg.uptime", hms],
  ];
  debugEl.innerHTML = `<dl class="kv">${rows.map(([k, v]) => `<dt>${t(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
    <ul class="feed">${feed.map((f) => `<li><span>${clock(f.ts)}</span> ${esc(activityText(f.d))}</li>`).join("")}</ul>`;
}

function renderAll() {
  renderLive();
  renderTokens();
  renderDebug();
}

/* ---------- tabs ---------- */
document.querySelectorAll("#tabs .chip").forEach((btn) =>
  btn.addEventListener("click", () => {
    document.querySelectorAll("#tabs .chip").forEach((b) => b.classList.toggle("on", b === btn));
    document.querySelectorAll(".panel").forEach((p) => (p.hidden = p.id !== "panel-" + btn.dataset.tab));
    dispatchEvent(new Event("resize"));
  })
);
setInterval(() => !document.getElementById("panel-debug").hidden && renderDebug(), 1000);

/* ---------- language switching ---------- */
onLangChange(() => {
  applyStatic();
  renderLang();
  renderFilters();
  renderCards();
  renderPopup();
  renderAll();
  if (api) api.refreshLabels();
});

/* ---------- start ---------- */
try {
  api = createScene(sceneEl, {
    onHover(id) {
      hovered = id;
      renderPopup();
    },
    onSelect(id) {
      if (id) select(id);
      else if (selected) select(selected);
    },
    onFrame: positionPopup,
  });
} catch (err) {
  sceneEl.innerHTML = `<p style="padding:24px">${t("webgl")}</p>`;
  console.error(err);
}

applyStatic();
renderLang();
renderFilters();
renderCards();
renderAll();
connectLive({
  onChange(changed) {
    if (api) changed.forEach((id) => api.setStatus(id));
    renderCards();
    renderPopup();
    renderAll();
  },
  onConnection(ok) {
    connected = ok;
    renderAll();
  },
});
