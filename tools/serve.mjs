// Serves the four built sites on this computer. Run "npm run build:local" first.
import {spawn} from "node:child_process";
import {fileURLToPath} from "node:url";
const root = new URL("../", import.meta.url);
const serve = fileURLToPath(new URL("vendor/agentify-website/scripts/serve_site.mjs", root));
const runs = [["app", 8080, "127.0.0.1"], ["records", 8081, "localhost"], ["code", 8082, "localhost"], ["forms", 8083, "localhost"]].map(([site, port, name]) => spawn(process.execPath, [serve, fileURLToPath(new URL(`dist/${site}`, root)), "--port", String(port), "--open-as", name], {stdio: "inherit"}));
process.on("SIGINT", () => runs.forEach(run => run.kill()));
process.on("SIGTERM", () => runs.forEach(run => run.kill()));
