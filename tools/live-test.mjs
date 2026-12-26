// Runs the whole job on real city records and saves what happened: node tools/live-test.mjs
// It reads public data only. It sends nothing to the city, and the "what I see" text is test text.
import {writeFile} from "node:fs/promises";
import {findAddresses, readBuilding, readViolations, shift} from "../shared/city-records.js";
import {checkMarks, readCase, todayInNewYork} from "../shared/rules.js";
import {buildPack, checkPack} from "../shared/pack.js";

const CASES = [
  // "*" means: use an apartment that has a claim. Its number is not saved.
  ["1772 2nd Avenue, Manhattan", "*"], ["3260 Perry Avenue, Bronx", "*"], ["691 Linden Boulevard, Brooklyn", "*"],
  ["490 East 189 Street, Bronx", "28"], ["490 East 189 Street, Bronx", ""], ["2322 Crotona Avenue, Bronx", ""],
  ["1520 Sedgwick Avenue, Bronx", "*"], ["495 East 158 Street, Bronx", ""], ["1192 Ocean Avenue, Brooklyn", ""],
  ["37-52 80 Street, Queens", "*"], ["37-52 80 Street, Queens", ""], ["225 Parkhill Avenue, Staten Island", ""], ["120-55 Queens Boulevard, Queens", "3"], ["871 Hart Street, Brooklyn", "2"], ["260 Park Hill Avenue, Staten Island", "*"],
  ["100 Broadway", ""], ["490 East 189", "28"], ["99999 Grand Concourse, Bronx", ""], ["10 Downing Street, London", ""],
  ["Grand Concourse", ""], ["", ""], ["<script>alert(1)</script>", ""], ["490 East 189 Street, Bronx", "ZZ99"],
];
const today = todayInNewYork();
const results = [];
for (let [address, unit] of CASES) {
  const out = {address, unit: unit === "*" ? "one with a claim" : unit};
  results.push(out);
  const found = await findAddresses(address);
  if (!found.ok) { out.outcome = `Asked again: ${found.message}`; continue; }
  const exact = found.value.filter(place => place.exact);
  if (!exact.length) { out.outcome = found.value.length ? `No exact match. Offered ${found.value.length} close ones, opened none.` : "No New York City address matches."; continue; }
  if (exact.length > 1) { out.outcome = `${exact.length} places match. Asked which one, opened none.`; continue; }
  const place = exact[0], read = await readBuilding(place, {today});
  if (!read.ok) { out.outcome = `Read failed: ${read.message}`; continue; }
  const building = read.value;
  if (!building.buildingId) { out.outcome = "The city's housing records do not list it. Said so, and did not call it problem-free."; continue; }
  if (unit === "*") unit = readCase(building, {today}).records.find(record => record.canDispute && record.unit)?.unit ?? "";
  const {records, counts} = readCase(building, {today, unit});
  out.opened = place.label; out.building = building.buildingId; out.open = building.open.length; out.claims = counts.claimed; out.unclear = counts.unknown;
  const mine = records.filter(record => record.canDispute && record.place !== "other");
  out.canMark = mine.length;
  out.problems = [...new Set(mine.map(record => record.topic.name))].slice(0, 6);
  out.nextDay70 = mine.map(record => record.closesOn).filter(Boolean).sort()[0] ?? null;
  if (!mine.length) { out.outcome = counts.claimed ? "Claims wait, but only in other apartments. Made no challenge." : "No repair claim is waiting. Made no challenge."; continue; }
  // Mark up to three as not fixed, plus one looked at before the owner's claim. That one must be held back.
  const picks = mine.slice(0, 3), ids = picks.map(record => record.id);
  const fresh = await readViolations(ids);
  if (!fresh.ok) { out.outcome = `Second read failed: ${fresh.message}`; continue; }
  const facts = {buildingId: building.buildingId, unit, today};
  const good = checkMarks(ids.map(id => ({id, seen: "Test text", lookedOn: today})), fresh.value, facts);
  const early = checkMarks([{id: ids[0], seen: "Test text", lookedOn: shift(picks[0].claimedOn, -1)}], fresh.value, facts);
  out.heldEarlyLook = early.ready.length === 0 && early.held.length === 1;
  if (!good.ready.length) { out.outcome = `All held back: ${good.held[0].why}`; continue; }
  const pack = buildPack({building, unit, ready: good.ready, owners: [], today, readAt: fresh.at});
  const check = checkPack(pack, fresh.value);
  out.pack = {repairs: pack.ids.length, readBack: check.ok, office: pack.office.borough};
  out.outcome = `Pack made with ${pack.ids.length} ${pack.ids.length === 1 ? "repair" : "repairs"}. Read back: ${check.ok ? "all match" : check.problems.join(" ")}`;
}
const cell = value => String(value ?? "").replaceAll("|", "\\|").replaceAll("<", "&lt;") || " ";
const table = results.map(r => `| ${cell(r.address || "(empty)")} | ${cell(r.unit)} | ${cell(r.open)} | ${cell(r.claims)} | ${cell(r.canMark)} | ${cell(r.problems?.join(", "))} | ${cell(r.nextDay70)} | ${cell(r.outcome)} |`).join("\n");
await writeFile(new URL("../results/live.json", import.meta.url), `${JSON.stringify({ranOn: today, finishedAt: new Date().toISOString(), results}, null, 2)}\n`);
await writeFile(new URL("../results/live.md", import.meta.url), `# Live test on real addresses

Run on ${today} with \`node tools/live-test.mjs\`, on New York City's live data. ${results.length} inputs, ${results.filter(r => r.pack).length} finished packs.

No tenant took part. The "what I see" text was test text, and nothing was sent to anyone. In every building with a claim to mark, the test also tried a look dated before the owner's claim. ${results.filter(r => r.heldEarlyLook).length} of ${results.filter(r => "heldEarlyLook" in r).length} were held back, as they should be.

| Typed | Apt | Open violations | Claims waiting | This person can mark | Problems | First day 70 | What happened |
|---|---|---|---|---|---|---|---|
${table}
`);
console.log(table);
if (results.some(r => r.pack && !r.pack.readBack || r.heldEarlyLook === false || /failed/.test(r.outcome))) process.exitCode = 1;
