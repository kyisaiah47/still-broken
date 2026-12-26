// The judge page. It calls the same shared code as the main page and shows what came back.
import {findAddresses, readBuilding, shift} from "./lib/city-records.js";
import {cliff} from "./cliff.js";
import {closedByAge, countWaiting} from "./lib/city-count.js";
import {checkReply, replyNote} from "./lib/check-reply.js";
import {buildPack, checkPack} from "./lib/pack.js";
import {checkMarks, longDate, readCase, shortDate, todayInNewYork} from "./lib/rules.js";

const UNIT = "28", ADDRESS = "490 East 189 Street, Bronx";
const number = value => value.toLocaleString("en-US");

/** Bad marks and one good one, each made from this building's real rows. */
export function trials(building, today) {
  const rows = [...building.open, ...(building.closed ?? [])];
  const {records} = readCase(building, {today, unit: UNIT});
  const mine = records.filter(record => record.place !== "other");
  const good = mine.find(record => record.canDispute && record.daysLeft >= 0);
  if (!good) return null;
  const run = (what, mark, options = {}) => {
    const {ready, held} = checkMarks([{id: good.id, seen: "Still broken", lookedOn: today, ...mark}], rows, {buildingId: building.buildingId, unit: UNIT, today, ...options});
    return {what, passed: ready.length === 1, wantPass: options.wantPass === true, said: held[0]?.why ?? "Every check passed. It goes in the papers.", ready};
  };
  const other = records.find(record => record.place === "other" && record.canDispute), noClaim = mine.find(record => !record.canDispute && record.kind !== "closed"), closed = mine.find(record => record.kind === "closed");
  return {good, list: [
    run(`A good mark: violation ${good.id}, ${good.topic.name.toLowerCase()}, seen today.`, {}, {wantPass: true}),
    run("The same repair, last seen the day before the owner’s claim.", {lookedOn: shift(good.claimedOn, -1)}),
    run("The same repair, seen tomorrow.", {lookedOn: shift(today, 1)}),
    run("The same repair, with nothing said about what is wrong.", {seen: ""}),
    other && run(`Violation ${other.id}, in someone else’s apartment.`, {id: other.id}),
    noClaim && run(`Violation ${noClaim.id}, where the owner has no open claim.`, {id: noClaim.id}),
    closed && run(`Violation ${closed.id}, which the city already closed.`, {id: closed.id}),
    run("A violation number we made up.", {id: "999999999999"}),
    run("The right number, sent for a different building.", {}, {buildingId: "1"}),
  ].filter(Boolean)};
}

/** Damage a finished pack in three ways and read each one back. */
export function damage(building, ready, today) {
  const rows = [...building.open, ...(building.closed ?? [])];
  const make = () => buildPack({building, unit: UNIT, ready, example: true, today, readAt: new Date().toISOString()});
  const {record} = ready[0], wrongId = `${record.id.slice(0, -1)}${(Number(record.id.at(-1)) + 1) % 10}`;
  const change = (what, edit, wantPass = false) => {
    const pack = make();
    edit(pack);
    const {ok, problems} = checkPack(pack, rows);
    return {what, passed: ok, wantPass, said: ok ? "The papers match the city’s record." : problems[0]};
  };
  return [
    change("The papers as made.", () => {}, true),
    change("One digit of the violation number changed in the email.", pack => { pack.email.body = pack.email.body.replaceAll(record.id, wrongId); }),
    change("The owner’s date moved by one day in the letter.", pack => { pack.owner.body = pack.owner.body.replaceAll(longDate(record.claimedOn), longDate(shift(record.claimedOn, 1))); }),
    change("Day 70 removed from the calendar file.", pack => { pack.calendar = pack.calendar.replaceAll(record.closesOn.replaceAll("-", ""), "20000101"); }),
  ];
}

/** Write a correct assistant reply from one record, change one fact at a time, and check each. */
export function replies(building, record, today) {
  const {records} = readCase(building, {today, unit: UNIT});
  const write = (change = {}) => { const said = {...record, ...change}; return `Violation ${said.id}, ${record.topic.name}. The owner certified it on ${shortDate(said.claimedOn)}. The city can close it on or about ${shortDate(said.closesOn)}. You have ${said.daysLeft} days left.`; };
  const run = (what, change, wantPass = false) => {
    const note = replyNote(checkReply(write(change), {records, buildingId: building.buildingId, today}));
    return {what, passed: note.ok, wantPass, no: "Flagged", said: note.ok ? note.title : note.lines[0]};
  };
  return [
    run(`A right reply about violation ${record.id}.`, {}, true),
    run("The closing date is one week too late.", {closesOn: shift(record.closesOn, 7)}),
    run("The two dates are swapped. Both are real, in the wrong place.", {claimedOn: record.closesOn, closesOn: record.claimedOn}),
    run("It says there are 10 more days than there are.", {daysLeft: record.daysLeft + 10}),
    run("It names a violation that does not exist.", {id: "99999999"}),
  ];
}

const $ = id => document.getElementById(id);
function h(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) if (value !== undefined) node.setAttribute(name, value);
  node.append(...kids.flat().filter(kid => kid !== null && kid !== undefined));
  return node;
}
const verdict = ({passed, wantPass, no = "Refused"}) => passed === wantPass ? [passed ? "Accepted" : no, passed ? "yes" : ""] : ["Wrong answer", "wrong"];
/** The score first, then the examples worth seeing, then every other one folded. All of it comes from the run. */
function show(box, list, {bad, caught, picks}) {
  const tried = list.filter(item => !item.wantPass), stopped = tried.filter(item => !item.passed).length, chosen = picks.map(at => tried[at]).filter(Boolean), rest = list.filter(item => !chosen.includes(item));
  box.replaceChildren(
    h("p", {class: "score"}, h("b", {}, String(stopped)), h("span", {}, `of ${tried.length} ${bad} ${caught}.`)),
    h("ul", {class: "shown"}, chosen.map(item => { const [word, tone] = verdict(item); return h("li", {}, h("p", {}, item.what), h("strong", {class: `stamp ${tone}`}, word), h("p", {}, item.said)); })),
    h("details", {class: "rest"}, h("summary", {}, `See the other ${rest.length}, with the good one`), h("ul", {}, rest.map(item => { const [word, tone] = verdict(item); return h("li", {}, h("p", {}, item.what), h("p", {}, item.said), h("strong", {class: tone}, word)); }))));
}

async function showCount(today) {
  const [now, ages] = await Promise.all([countWaiting(today), closedByAge(today)]);
  $("waiting").replaceChildren(...(now.ok ? [h("b", {}, number(now.value.waiting)), ` repairs in New York City wait on the owner’s word today. ${number(now.value.week)} of them reach day 70 within a week.`] : [`${now.message} Reload to try again.`]));
  if (!ages.ok) return;
  $("cliff").append(...cliff(ages.value, h));
  $("cliff").hidden = false;
}

async function showTricks(today) {
  let building = null, note = "";
  const found = await findAddresses(ADDRESS), read = found.ok && found.value[0] ? await readBuilding(found.value[0], {today}) : found;
  let day = today;
  if (read.ok && trials(read.value, today)) {
    building = read.value;
    note = `${ADDRESS}, read from the city ${new Date(read.at).toLocaleTimeString("en-US", {hour: "numeric", minute: "2-digit"})} your time. ${building.open.length} open violations.`;
  } else {
    // The city is down, or this building has no live claim any more. Say so and use the saved copy.
    const saved = await (await fetch(new URL("./example.json", import.meta.url))).json();
    building = saved.building;
    day = todayInNewYork(new Date(saved.readAt));
    note = `${read.ok ? "This building has no live claim today." : read.message} So this uses our saved copy from ${shortDate(day)}.`;
  }
  const {list} = trials(building, day);
  $("tricks-from").textContent = note;
  const at = list.filter(item => !item.wantPass).findIndex(item => item.what.includes("someone else’s"));
  show($("tricks"), list, {bad: "false challenges", caught: "were refused", picks: [at < 0 ? 2 : at, 0, 1]});
  show($("tamper"), damage(building, list[0].ready, day), {bad: "damaged sets", caught: "were caught", picks: [0]});
  show($("replies"), replies(building, list[0].ready[0].record, day), {bad: "wrong replies", caught: "were flagged", picks: [1]});
}

async function showMatcher() {
  const {ranOn, model, writer, cases, scores, misses} = await (await fetch(new URL("./matcher.json", import.meta.url))).json();
  const card = (name, key) => h("li", {}, h("b", {}, String(scores.matcher[key]), h("small", {}, `of ${cases}`)), h("h3", {}, name),
    h("div", {class: "meter", "aria-hidden": "true"}, h("i", {style: `width:${scores.matcher[key] / cases * 100}%`})), h("p", {}, `Plain word search: ${scores.keyword[key]} of ${cases}`), h("div", {class: "meter old", "aria-hidden": "true"}, h("i", {style: `width:${scores.keyword[key] / cases * 100}%`})));
  $("matcher").replaceChildren(
    h("p", {}, `We drew ${cases} live repair claims at random from across the city, each in a list of at least 5 open records. For each, an AI model wrote how a tenant might say it, in 6 languages, and one problem that is not on the list. Then the matcher had to find the record, or say there is none.`),
    h("ul", {class: "scores"}, card("Found the right record", "found"), card("Found it, with no wrong record added", "clean"), card("Said “no match” when there was none", "refused")),
    h("p", {class: "source"}, `Run ${shortDate(ranOn)}. Matcher: ${model}. Messages written by ${writer}, not by tenants. The site’s default model can score differently.`),
    misses.length ? h("details", {class: "rest"}, h("summary", {}, `Every miss (${misses.length})`), h("ul", {}, misses.map(miss => h("li", {}, h("p", {}, miss.words), h("p", {}, `Wanted: ${miss.want}. Got: ${miss.got}.`), h("strong", {}, miss.language))))) : h("p", {}, "It missed none."));
}

if (typeof document !== "undefined") {
  const today = todayInNewYork();
  showCount(today).catch(() => { $("waiting").textContent = "The count could not load. Reload to try again."; });
  showTricks(today).catch(() => { $("tricks-from").textContent = "This check could not load. Reload to try again."; });
  showMatcher().catch(() => { $("matcher").textContent = "The results could not load. They are in the results folder on GitHub."; });
}
