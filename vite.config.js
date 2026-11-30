import { defineConfig } from "vite";
import hermesLogPlugin from "./server/hermes-plugin.js";

export default defineConfig({ plugins: [hermesLogPlugin()] });
