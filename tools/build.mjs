// Builds the four sites into dist/. No packages needed: node tools/build.mjs [--local]
// --local points the app at partner sites on this computer.
import {execFileSync} from "node:child_process";
import {cp, mkdir, readFile, readdir, rm, writeFile} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const at = (...parts) => path.join(root, ...parts);
// --out=<folder> builds somewhere else, for tests.
const dist = process.argv.find(arg => arg.startsWith("--out="))?.slice(6) ?? at("dist");
const local = process.argv.includes("--local");
const HOSTS = local
  ? {APP: "http://127.0.0.1:8080", RECORDS: "http://localhost:8081", CODE: "http://localhost:8082", FORMS: "http://localhost:8083"}
  : {APP: "https://still-broken-nyc.vercel.app", RECORDS: "https://tenant-records-nyc.vercel.app", CODE: "https://housing-code-nyc.vercel.app", FORMS: "https://tenant-forms-nyc.vercel.app"};
const ROUTER = "https://api.otari.ai/api/v1";
const partners = [HOSTS.RECORDS, HOSTS.CODE, HOSTS.FORMS];
const SITES = {
  app: {network: "still_broken", front: "caseworker", brand: "Still Broken assistant", tools: ["get_case", "open_building", "mark_repairs"], peers: partners},
  records: {network: "tenant_records", front: "records_clerk", brand: "Tenant Records", tools: ["find_building", "list_claims", "check_track_record"], peers: []},
  code: {network: "housing_code", front: "code_reader", brand: "Housing Code", tools: ["look_up_rule", "closing_date"], peers: []},
  forms: {network: "tenant_forms", front: "forms_clerk", brand: "Tenant Forms", tools: ["borough_office", "draft_challenge"], peers: []},
};
const json = value => `${JSON.stringify(value, null, 2)}\n`;
const fill = text => Object.entries(HOSTS).reduce((out, [name, url]) => out.replaceAll(`{{${name}}}`, url), text);
const common = (await readFile(at("tools/common.hocon.txt"), "utf8")).trimEnd();

for (const [name, site] of Object.entries(SITES)) {
  const out = path.join(dist, name);
  await rm(out, {recursive: true, force: true});
  await mkdir(out, {recursive: true});
  if (name !== "app") await cp(at("sites/partner-common"), out, {recursive: true});
  await cp(at("sites", name), out, {recursive: true});
  if (name !== "app") { await cp(at("sites/app/fonts"), path.join(out, "fonts"), {recursive: true}); await cp(at("sites/app/base.css"), path.join(out, "base.css")); }
  await cp(at("shared"), path.join(out, "lib"), {recursive: true});
  await cp(at("vendor/agentify-website/runtime"), path.join(out, "runtime"), {recursive: true});
  for (const file of await readdir(out)) if (/\.(html|js)$/.test(file)) await writeFile(path.join(out, file), fill(await readFile(path.join(out, file), "utf8")));
  if (name === "app") {
    await cp(at("results/matcher.json"), path.join(out, "matcher.json"));
    const all = JSON.parse(await readFile(at("results/agents.json"), "utf8"));
    await writeFile(path.join(out, "recorded.json"), json({ranOn: all.ranOn, model: all.chats[0].model, chats: ["spanish", "track-record", "partner-form", "partner-rule", "guess", "hostile"].map(id => all.chats.find(chat => chat.id === id)).filter(Boolean)}));
  }
  const hocon = path.join(out, `${site.network}.hocon`);
  const source = fill((await readFile(hocon, "utf8")).replace("{{COMMON}}", () => common));
  await writeFile(hocon, source);
  const description = source.match(/"description": "([^"]+)"/)[1];
  const queries = JSON.parse(source.match(/"sample_queries": (\[[\s\S]*?\])/)[1]);
  await writeFile(path.join(out, "agent-manifest.json"), json({
    version: 1, brand: site.brand,
    networks: [{name: site.network, front_man: site.front, hocon: `./${site.network}.network.json`, description, tags: ["agentified-website"], sample_queries: queries}],
    llm_router: {base_url: ROUTER, mock: false, byok_router: ROUTER},
    allowed_peers: site.peers,
    peer_policy: {mode: "closed", deny_origins: [], note: site.peers.length ? "Calls the partner sites in allowed_peers only after the visitor agrees." : "Calls no other site."},
    agent_mcp: {protocol: "nsdeploy-agent-mcp/v1", network: site.network, front_man: site.front, available: false, reason: "This is a static bundle; a public MCP facade requires an application host."},
    theme: {primary: "#17233a"},
    linking: {protocol: "nsdeploy-link/v1", exports: [{network: site.network, front_man: site.front, aliases: [site.network, site.front], url: site.network}], imports: [], link_updates: {mode: "browser-local"}},
    deployment: {mode: "static", self_contained_runtime: true, browser_mock: false, direct_byok: true, direct_mcp_requires_cors: true, public_mcp_facade: false},
    actions: {version: 1, module: "./site-actions.js", bridge: "./bridge/action-bridge.html", agentTools: site.tools},
  }));
  await writeFile(path.join(out, "links.json"), json({version: 1, networks: {[site.network]: {}}}));
  if (name !== "app") {
    const actions = (from, shared) => `import {register} from "${from}lib/service-actions.js";\nexport const registerActions = actions => register("${name}", actions, ${shared});\n`;
    await writeFile(path.join(out, "site-actions.js"), actions("./", false));
    await mkdir(path.join(out, "bridge"), {recursive: true});
    await writeFile(path.join(out, "bridge/bridge-actions.js"), actions("../", true));
  }
  const open = source => ({source, headers: [{key: "Access-Control-Allow-Origin", value: "*"}]});
  await writeFile(path.join(out, "vercel.json"), json({
    $schema: "https://openapi.vercel.sh/vercel.json", framework: null,
    headers: [
      open(`/(agent-manifest.json|${site.network}.network.json|links.json|agent-mcp.json)`), open("/.well-known/(.*)"), open("/bridge/agent-manifest.json"),
      {source: "/(.*)", headers: [{key: "X-Content-Type-Options", value: "nosniff"}, {key: "Referrer-Policy", value: "strict-origin-when-cross-origin"}]},
      {source: "/runtime/sandbox-worker.js", headers: [{key: "Content-Security-Policy", value: "default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'"}]},
    ],
  }));
  const builder = at("vendor/agentify-website/scripts/build_network.mjs");
  for (const extra of [[], ["--check"]]) execFileSync(process.execPath, [builder, hocon, "--manifest", path.join(out, "agent-manifest.json"), ...extra], {stdio: ["ignore", extra.length ? "ignore" : "inherit", "inherit"]});
}
