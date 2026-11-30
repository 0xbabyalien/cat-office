import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseLine } from "./parse.js";

/* Vite dev-server plugin: tails Hermes agent.log and streams parsed events over SSE. */
export default function hermesLogPlugin() {
  return {
    name: "hermes-log",
    configureServer(server) {
      const home = process.env.HERMES_HOME || path.join(os.homedir(), ".hermes");
      const file = process.env.HERMES_LOG || path.join(home, "logs", "agent.log");
      const clients = new Set();
      const events = [];
      let pos = 0;
      let buf = "";

      function ingest(text) {
        buf += text;
        const lines = buf.split("\n");
        buf = lines.pop();
        for (const line of lines) {
          const ev = parseLine(line);
          if (!ev) continue;
          events.push(ev);
          if (events.length > 300) events.shift();
          for (const res of clients) res.write(`event: event\ndata: ${JSON.stringify(ev)}\n\n`);
        }
      }

      function readRange(start, end) {
        const fd = fs.openSync(file, "r");
        try {
          const chunk = Buffer.alloc(end - start);
          fs.readSync(fd, chunk, 0, chunk.length, start);
          return chunk.toString("utf8");
        } finally {
          fs.closeSync(fd);
        }
      }

      try {
        const size = fs.statSync(file).size;
        const start = Math.max(0, size - 400000);
        let text = readRange(start, size);
        if (start > 0) text = text.slice(text.indexOf("\n") + 1);
        ingest(text);
        pos = size;
        console.log(`[hermes-log] tailing ${file} (${events.length} recent events)`);
      } catch {
        console.warn(`[hermes-log] cannot read ${file} - set HERMES_LOG or HERMES_HOME`);
      }

      let tick = 0;
      const timer = setInterval(() => {
        try {
          const size = fs.statSync(file).size;
          if (size < pos) { pos = 0; buf = ""; }
          if (size > pos) { const text = readRange(pos, size); pos = size; ingest(text); }
        } catch { /* file missing: keep waiting */ }
        if (++tick % 15 === 0) for (const res of clients) res.write(": ping\n\n");
      }, 1000);
      server.httpServer?.on("close", () => clearInterval(timer));

      server.middlewares.use("/api/hermes/stream", (req, res) => {
        res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
        res.write(`event: snapshot\ndata: ${JSON.stringify(events)}\n\n`);
        clients.add(res);
        req.on("close", () => clients.delete(res));
      });
    },
  };
}
