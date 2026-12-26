// Measures the matcher agent on real city records nobody picked by hand.
//   node tools/build.mjs && MODEL=<exact name> node tools/matcher-test.mjs
// 1. A fixed random seed picks repair claims across the city. Each must sit in a list of at
//    least 5 open records with 3 different problems, so there is something to confuse.
// 2. A different AI model (WRITER) writes how a tenant might say that problem, and one
//    problem that is NOT in the list. It sees the city's words, never our names for problems.
// 3. The matcher runs with the site's own instructions and the page's own case data.
// 4. The same words go to a plain keyword search, for comparison.
// The words are written by a model, not by tenants. The model under test is the one in MODEL
// (see model.mjs), because this computer has no key for the site's default model.
import {readFile, writeFile, mkdir} from "node:fs/promises";
import {ask} from "./model.mjs";
const SIZE = Number(process.env.SIZE ?? 30), SEED = Number(process.env.SEED ?? 70), CACHE = process.env.CASES ?? "/tmp/still-broken-matcher-cases.json";
const LANGUAGES = ["English", "Spanish", "English", "Chinese (Simplified)", "Spanish", "English", "Russian", "Bengali", "English", "Haitian Creole"];
const {page} = await import("../dist/app/app.js");
const network = JSON.parse(await readFile(new URL("../dist/app/still_broken.network.json", import.meta.url), "utf8"));
const matcher = network.tools.find(tool => tool.name === "matcher");
const swap = text => Object.entries(network.commondefs?.replacement_strings ?? {}).reduce((out, [name, value]) => out.replaceAll(`{${name}}`, value), text);
const INSTRUCTIONS = swap(swap(matcher.instructions));

const random = (seed => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; })(SEED);
const listFor = state => state.violations.map(({violation, problem, where, city_words}) => ({violation, problem, where: where.replace(/^Apt \S+/, "Apartment"), city_words}));

async function pickCases() {
  if (!process.env.WRITER) throw new Error("Set WRITER to the exact name of a different model.");
  const cases = [], used = new Set();
  while (cases.length < SIZE) {
    const $query = `SELECT violationid, buildingid, housenumber, streetname, boro, apartment WHERE violationstatus = 'Open' AND currentstatus = 'CIV14 MAILED' AND certifieddate >= '2026-10-20' AND apartment IS NOT NULL ORDER BY violationid LIMIT 1 OFFSET ${Math.floor(random() * 30000)}`;
    const [row] = await fetch(`https://data.cityofnewyork.us/resource/wvxf-dwi5.json?${new URLSearchParams({$query})}`).then(answer => answer.json()).catch(() => []);
    if (!row || used.has(row.buildingid)) continue;
    used.add(row.buildingid);
    const state = await page.openBuilding({address: `${row.housenumber} ${row.streetname}, ${row.boro}`, apartment: row.apartment});
    if (!state.ok) continue;
    const target = state.violations.find(item => item.violation === row.violationid);
    if (!target || state.violations.length < 5 || new Set(state.violations.map(item => item.problem)).size < 3) continue;
    const language = LANGUAGES[cases.length % LANGUAGES.length];
    let reply; try { reply = await ask("You write test sentences. Reply with one JSON object and nothing else.", `These are New York City housing records for one home:\n${state.violations.map(item => `${item.violation}: ${item.city_words}`).join("\n")}\n\nWrite two short messages in ${language}, the way an ordinary tenant texts, with no official words.\n"real": the tenant says that the problem in record ${target.violation} is still there. Mention the room only if the record does. Do not give the number.\n"absent": the tenant reports a different home repair problem that none of these records covers, not even loosely.\n{"real": "...", "absent": "...", "absent_in_english": "..."}`, process.env.WRITER); } catch (error) { console.error(error.message); continue; }
    let words; try { words = JSON.parse(reply.text.slice(reply.text.indexOf("{"), reply.text.lastIndexOf("}") + 1)); } catch { continue; }
    cases.push({building: row.buildingid, language, target: target.violation, problem: target.problem, city_words: target.city_words, real: words.real, absent: words.absent, absent_in_english: words.absent_in_english, writer: reply.model, list: listFor(state), full: state});
    console.log(cases.length, language, "|", target.problem, "|", words.real, "|", words.absent);
  }
  return cases;
}

const STOP = new Set("the a an and or of in on at is are was it its my i to with for from this that there still not no have has be been by when we our you your me so all".split(" "));
const tokens = text => new Set(String(text).toLowerCase().normalize("NFKD").match(/[\p{L}]{3,}/gu)?.filter(word => !STOP.has(word)).map(word => word.replace(/(ing|es|s)$/, "")) ?? []);
/** The comparison: the records that share the most words with the message. */
function keyword(message, list) {
  const said = tokens(message), scored = list.map(item => ({id: item.violation, score: [...tokens(`${item.problem} ${item.city_words} ${item.where}`)].filter(word => said.has(word)).length}));
  const best = Math.max(...scored.map(item => item.score));
  return best ? scored.filter(item => item.score === best).map(item => item.id) : [];
}
/** The numbers on the matcher's own "MATCH:" line. A reply without that line counts as a miss. */
function numbers(text, list) {
  const answer = /^\W*MATCH:\W*(.+)$/im.exec(text)?.[1];
  if (!answer) return null;
  return list.map(item => item.violation).filter(id => answer.includes(id));
}

const cases = await readFile(CACHE, "utf8").then(JSON.parse).catch(pickCases);
if (process.env.REFRESH) for (const item of cases) {
  // Same messages and same records, read again so the lists hold the page's present names.
  const state = await page.openBuilding({address: item.full.building.address, apartment: item.full.building.apartment ?? ""});
  const target = state.ok && state.violations.find(entry => entry.violation === item.target);
  if (!target) throw new Error(`Case ${item.target} could not be read again.`);
  Object.assign(item, {full: state, list: listFor(state), problem: target.problem});
}
await mkdir(new URL("../results/", import.meta.url), {recursive: true});
await writeFile(CACHE, JSON.stringify(cases)); // Holds addresses, so it stays out of the repository.
const results = [];
for (const [index, item] of cases.entries()) for (const kind of ["real", "absent"]) {
  const words = item[kind];
  let reply;
  for (let attempt = 0; attempt < 3 && !reply; attempt++) reply = await ask(INSTRUCTIONS, `The assistant asks: ${words}\n\nwebsite_get_case was called once and returned (status "succeeded"):\n${JSON.stringify(item.full)}\n\nGive your answer now.`).catch(error => { console.error(error.message); return null; });
  if (!reply) throw new Error("The model did not answer three times. Nothing was saved.");
  const problem = Object.fromEntries(item.list.map(entry => [entry.violation, entry.problem]));
  const grade = ids => !ids ? {right: false, extra: 0} : kind === "absent" ? {right: ids.length === 0, extra: ids.length} : {right: ids.includes(item.target), extra: ids.filter(id => problem[id] !== item.problem).length};
  const ids = numbers(reply.text, item.list), plain = keyword(words, item.list);
  results.push({case: index + 1, kind, language: item.language, words, want: kind === "real" ? item.target : "no match", choices: item.list.length, matcher: {ids, ...grade(ids), said: reply.text}, keyword: {ids: plain, ...grade(plain)}, model: reply.model});
  const last = results.at(-1); console.log(index + 1, kind, item.language, last.matcher.right ? "ok" : "MISS", `extra ${last.matcher.extra}`, "| keyword", last.keyword.right ? "ok" : "miss", last.keyword.extra);
}
const of = (kind, who, test) => results.filter(r => r.kind === kind && test(r[who])).length;
const scores = Object.fromEntries(["matcher", "keyword"].map(who => [who, {found: of("real", who, r => r.right), clean: of("real", who, r => r.right && !r.extra), refused: of("absent", who, r => r.right)}]));
const tidy = text => text.replace(/\s+/g, " ").trim();
const misses = results.filter(r => !r.matcher.right || r.matcher.extra).map(r => ({language: r.language, words: r.words, want: r.kind === "real" ? r.want : "no match", got: r.matcher.ids?.join(", ") || (r.matcher.ids ? "no match" : "no clear answer")}));
const report = {ranOn: new Date().toISOString().slice(0, 10), seed: SEED, model: results[0].model, writer: cases[0].writer, cases: cases.length, scores, misses, results: results.map(({matcher: {said, ...matcher}, ...r}) => ({...r, matcher}))};
await writeFile(new URL("../results/matcher.json", import.meta.url), `${JSON.stringify(report, null, 1)}\n`);
const line = (name, key) => `| ${name} | ${scores.matcher[key]} of ${cases.length} | ${scores.keyword[key]} of ${cases.length} |`;
await writeFile(new URL("../results/matcher.md", import.meta.url), `# Does the matcher find the right record?

Run on ${report.ranOn} with \`tools/matcher-test.mjs\`. ${cases.length} repair claims were drawn with a random seed (${SEED}) from the city's live data. Each sits in a list of at least 5 open records with at least 3 different problems. ${report.writer} read the city's words and wrote how a tenant might say that problem, and one problem that is not on the list. ${report.model} then ran the matcher's own instructions on the page's own data. None of these messages was seen before this run: earlier sets were used to fix our names for problems and the matcher's instructions. The writer is an AI model, not a tenant, and the site's default model can score differently.

| Test | Our matcher | Plain word search |
|---|---|---|
${line("Found the right record", "found")}
${line("Found it, and added no record of another problem", "clean")}
${line("Said \"no match\" when nothing fits", "refused")}

The word search picks the records that share the most words with the message. It has no translation.

## Every miss of the matcher

${misses.length ? `| Language | Message | Wanted | Got |\n|---|---|---|---|\n${misses.map(m => `| ${m.language} | ${tidy(m.words)} | ${m.want} | ${m.got} |`).join("\n")}` : "None."}

## Every message

| Language | Message | Wanted | Matcher | Word search |
|---|---|---|---|---|
${results.map(r => `| ${r.language} | ${tidy(r.words)} | ${r.want} | ${r.matcher.ids?.join(", ") || (r.matcher.ids ? "no match" : "no clear answer")} | ${r.keyword.ids.slice(0, 4).join(", ") || "no match"}${r.keyword.ids.length > 4 ? ` and ${r.keyword.ids.length - 4} more` : ""} |`).join("\n")}
`);
console.log(scores, misses);
