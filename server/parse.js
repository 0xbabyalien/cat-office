/* Parses one line of Hermes agent.log into a structured event (or null). */
const LINE = /^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d),(\d{3}) (\w+) (?:\[([^\]]+)\] )?([\w.]+): (.*)$/;

export function parseLine(line) {
  const m = LINE.exec(line);
  if (!m) return null;
  const [, d, t, ms, level, session, source, msg] = m;
  const base = { ts: new Date(`${d}T${t}.${ms}`).getTime(), level, session: session || null, source };
  let x;
  if ((x = /conversation turn: .*?model=(\S+) provider=(\S+) platform=(\S+) history=(\d+) msg='(.*)'$/.exec(msg))) {
    return { ...base, kind: "turn_start", model: x[1], provider: x[2], platform: x[3], text: x[5].slice(0, 80) };
  }
  if ((x = /API call #(\d+): model=(\S+) provider=(\S+) in=(\d+) out=(\d+) total=(\d+) latency=([\d.]+)s/.exec(msg))) {
    return { ...base, kind: "api_call", n: +x[1], model: x[2], provider: x[3], in: +x[4], out: +x[5], total: +x[6], latency: +x[7] };
  }
  if ((x = /Turn ended: reason=(\S+) model=(\S+)/.exec(msg))) {
    return { ...base, kind: "turn_end", reason: x[1], model: x[2] };
  }
  if (level === "ERROR" || level === "WARNING") return { ...base, kind: "error", text: msg.slice(0, 120) };
  return null;
}
