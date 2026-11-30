import { defineConfig } from "vite";
import hermesLogPlugin from "./server/hermes-plugin.js";

export default defineConfig({
  base: "./",
  plugins: [hermesLogPlugin()],
});
