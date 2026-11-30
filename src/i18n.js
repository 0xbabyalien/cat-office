/* Minimal i18n: a dictionary per language, English is the default and the fallback. */
export const LANGS = [
  { code: "en", label: "English" },
  { code: "ms", label: "Bahasa Melayu" },
  { code: "id", label: "Bahasa Indonesia" },
  { code: "zh", label: "中文" },
];
const LOCALES = { en: "en-US", ms: "ms-MY", id: "id-ID", zh: "zh-CN" };

const DICT = {
  en: {
    subtitle: "Voxel cat agents · live Hermes CLI log monitor",
    "tab.office": "Office", "tab.tokens": "Token usage", "tab.debug": "Activity",
    "legend.working": "working = typing", "legend.idle": "idle = Zzz", "legend.scheduled": "scheduled = clock", "legend.hint": "drag = rotate · scroll = zoom",
    "filter.all": "All", "zone.hermes": "Hermes Room", "zone.providers": "API Providers", "zone.cli": "CLI Agents",
    "status.working": "Working", "status.idle": "Idle", "status.scheduled": "Scheduled",
    "lane.hermes": "Main agent (platform=cli)", "lane.gemini": "Provider: gemini", "lane.codex": "Provider: openai / codex", "lane.router9": "Provider: 9router", "lane.agentcli": "Placeholder - no log source yet",
    "act.waiting": "Waiting for log events...", "act.turnStart": "Turn started: \"{text}\"", "act.apiCall": "API call #{n} {model} in={in} out={out} ({latency}s)", "act.turnEnd": "Turn ended: {reason}", "act.error": "{level}: {text}",
    "live.on": "Live - tailing Hermes agent.log - {tokens} tokens (24h)", "live.off": "Disconnected - run <code>npm run dev</code> on the machine that runs Hermes",
    "card.tokens": "24h tokens: {n}",
    "tok.total": "Total tokens", "tok.in": "Input", "tok.out": "Output", "tok.calls": "API calls", "tok.latency": "Avg latency", "tok.models": "Tokens per model (24h)", "tok.agents": "Tokens per agent (24h)", "tok.none": "No API calls yet.",
    "dbg.connection": "Connection", "dbg.session": "Active session", "dbg.turns": "Turns", "dbg.calls": "API calls", "dbg.errors": "Warnings / errors", "dbg.last": "Last event", "dbg.uptime": "Page uptime",
    "conn.live": "live", "conn.down": "disconnected", webgl: "WebGL is not available in this browser.",
  },
  ms: {
    subtitle: "Ejen kucing voxel · pemantau log Hermes CLI secara langsung",
    "tab.office": "Pejabat", "tab.tokens": "Penggunaan token", "tab.debug": "Aktiviti",
    "legend.working": "bekerja = menaip", "legend.idle": "rehat = Zzz", "legend.scheduled": "berjadual = jam", "legend.hint": "seret = putar · skrol = zum",
    "filter.all": "Semua", "zone.hermes": "Bilik Hermes", "zone.providers": "Penyedia API", "zone.cli": "Ejen CLI",
    "status.working": "Bekerja", "status.idle": "Rehat", "status.scheduled": "Berjadual",
    "lane.hermes": "Ejen utama (platform=cli)", "lane.gemini": "Penyedia: gemini", "lane.codex": "Penyedia: openai / codex", "lane.router9": "Penyedia: 9router", "lane.agentcli": "Pemegang tempat - belum ada sumber log",
    "act.waiting": "Menunggu peristiwa log...", "act.turnStart": "Giliran bermula: \"{text}\"", "act.apiCall": "Panggilan API #{n} {model} masuk={in} keluar={out} ({latency}s)", "act.turnEnd": "Giliran tamat: {reason}", "act.error": "{level}: {text}",
    "live.on": "Langsung - memantau agent.log Hermes - {tokens} token (24j)", "live.off": "Terputus - jalankan <code>npm run dev</code> pada mesin yang menjalankan Hermes",
    "card.tokens": "Token 24j: {n}",
    "tok.total": "Jumlah token", "tok.in": "Masukan", "tok.out": "Keluaran", "tok.calls": "Panggilan API", "tok.latency": "Purata kependaman", "tok.models": "Token setiap model (24j)", "tok.agents": "Token setiap ejen (24j)", "tok.none": "Belum ada panggilan API.",
    "dbg.connection": "Sambungan", "dbg.session": "Sesi aktif", "dbg.turns": "Giliran", "dbg.calls": "Panggilan API", "dbg.errors": "Amaran / ralat", "dbg.last": "Peristiwa terakhir", "dbg.uptime": "Masa halaman aktif",
    "conn.live": "langsung", "conn.down": "terputus", webgl: "WebGL tidak tersedia dalam pelayar ini.",
  },
  id: {
    subtitle: "Agen kucing voxel · pemantau log Hermes CLI secara langsung",
    "tab.office": "Kantor", "tab.tokens": "Pemakaian token", "tab.debug": "Aktivitas",
    "legend.working": "kerja = mengetik", "legend.idle": "nyantai = Zzz", "legend.scheduled": "terjadwal = jam", "legend.hint": "geser = putar · gulir = zoom",
    "filter.all": "Semua", "zone.hermes": "Ruang Hermes", "zone.providers": "Penyedia API", "zone.cli": "Agen CLI",
    "status.working": "Bekerja", "status.idle": "Nyantai", "status.scheduled": "Terjadwal",
    "lane.hermes": "Agen utama (platform=cli)", "lane.gemini": "Penyedia: gemini", "lane.codex": "Penyedia: openai / codex", "lane.router9": "Penyedia: 9router", "lane.agentcli": "Placeholder - belum ada sumber log",
    "act.waiting": "Menunggu event log...", "act.turnStart": "Giliran dimulai: \"{text}\"", "act.apiCall": "Panggilan API #{n} {model} masuk={in} keluar={out} ({latency}dtk)", "act.turnEnd": "Giliran selesai: {reason}", "act.error": "{level}: {text}",
    "live.on": "Live - memantau agent.log Hermes - {tokens} token (24j)", "live.off": "Terputus - jalankan <code>npm run dev</code> di mesin yang menjalankan Hermes",
    "card.tokens": "Token 24j: {n}",
    "tok.total": "Total token", "tok.in": "Masuk", "tok.out": "Keluar", "tok.calls": "Panggilan API", "tok.latency": "Rata-rata latensi", "tok.models": "Token per model (24j)", "tok.agents": "Token per agen (24j)", "tok.none": "Belum ada panggilan API.",
    "dbg.connection": "Koneksi", "dbg.session": "Sesi aktif", "dbg.turns": "Giliran", "dbg.calls": "Panggilan API", "dbg.errors": "Peringatan / error", "dbg.last": "Event terakhir", "dbg.uptime": "Lama halaman terbuka",
    "conn.live": "live", "conn.down": "terputus", webgl: "WebGL tidak tersedia di browser ini.",
  },
  zh: {
    subtitle: "体素猫代理 · Hermes CLI 实时日志监控",
    "tab.office": "办公室", "tab.tokens": "令牌用量", "tab.debug": "活动",
    "legend.working": "工作 = 打字", "legend.idle": "空闲 = Zzz", "legend.scheduled": "已排程 = 时钟", "legend.hint": "拖动 = 旋转 · 滚轮 = 缩放",
    "filter.all": "全部", "zone.hermes": "Hermes 房间", "zone.providers": "API 提供商", "zone.cli": "CLI 代理",
    "status.working": "工作中", "status.idle": "空闲", "status.scheduled": "已排程",
    "lane.hermes": "主代理 (platform=cli)", "lane.gemini": "提供商：gemini", "lane.codex": "提供商：openai / codex", "lane.router9": "提供商：9router", "lane.agentcli": "占位 - 尚无日志来源",
    "act.waiting": "等待日志事件...", "act.turnStart": "回合开始：\"{text}\"", "act.apiCall": "API 调用 #{n} {model} 输入={in} 输出={out} ({latency}秒)", "act.turnEnd": "回合结束：{reason}", "act.error": "{level}：{text}",
    "live.on": "实时 - 正在跟踪 Hermes agent.log - {tokens} 令牌 (24小时)", "live.off": "已断开 - 请在运行 Hermes 的机器上执行 <code>npm run dev</code>",
    "card.tokens": "24小时令牌：{n}",
    "tok.total": "令牌总数", "tok.in": "输入", "tok.out": "输出", "tok.calls": "API 调用", "tok.latency": "平均延迟", "tok.models": "各模型令牌 (24小时)", "tok.agents": "各代理令牌 (24小时)", "tok.none": "暂无 API 调用。",
    "dbg.connection": "连接", "dbg.session": "当前会话", "dbg.turns": "回合数", "dbg.calls": "API 调用", "dbg.errors": "警告 / 错误", "dbg.last": "最近事件", "dbg.uptime": "页面运行时间",
    "conn.live": "实时", "conn.down": "已断开", webgl: "此浏览器不支持 WebGL。",
  },
};

let lang = "en";
try {
  const saved = localStorage.getItem("cat-office-lang");
  if (DICT[saved]) lang = saved;
} catch { /* storage unavailable: keep the default */ }
const listeners = [];

export const getLang = () => lang;
export const locale = () => LOCALES[lang];
export const onLangChange = (fn) => listeners.push(fn);

export function t(key, params = {}) {
  const str = DICT[lang][key] ?? DICT.en[key] ?? key;
  return str.replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined ? params[k] : ""));
}

export function setLang(code) {
  if (!DICT[code]) return;
  lang = code;
  try { localStorage.setItem("cat-office-lang", code); } catch { /* ignore */ }
  document.documentElement.lang = code;
  listeners.forEach((fn) => fn());
}

export function applyStatic() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
}
