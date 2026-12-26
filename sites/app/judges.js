// The judge page. It calls the same shared code as the main page and shows what came back.
import {findAddresses, readBuilding, shift} from "./lib/city-records.js";
import {closedByAge, countWaiting} from "./lib/city-count.js";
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

const $ = id => document.getElementById(id);
function h(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) if (value !== undefined) node.setAttribute(name, value);
  node.append(...kids.flat().filter(kid => kid !== null && kid !== undefined));
  return node;
}
const line = ({what, said, passed, wantPass}) => h("li", {}, h("p", {}, what), h("p", {class: "said"}, said),
  h("strong", {class: passed === wantPass ? undefined : "wrong"}, passed === wantPass ? passed ? "Accepted" : "Refused" : "Wrong answer"));

async function showCount(today) {
  const [now, ages] = await Promise.all([countWaiting(today), closedByAge(today)]);
  $("waiting").textContent = now.ok ? `Today ${number(now.value.waiting)} repairs in New York City wait on the owner’s word. ${number(now.value.week)} of them reach day 70 within a week.` : `${now.message} Reload to try again.`;
  if (!ages.ok) return;
  const at = from => ages.value.find(group => group.from === from).share;
  $("cliff").append(
    h("figcaption", {}, `${at(65)}% of claims 65 to 69 days old are closed. At 75 to 79 days it is ${at(75)}%.`),
    h("div", {class: "bars", role: "img", "aria-label": ages.value.map(group => `Days ${group.from} to ${group.to}: ${group.share}% closed`).join(". ")},
      ages.value.map(group => h("div", {style: `height:${group.share * .86}%`, class: group.from >= 70 ? "after" : undefined}, h("b", {}, `${group.share}%`)))),
    h("div", {class: "axis", "aria-hidden": "true"}, ages.value.map(group => h("span", {}, `${group.from}–${group.to}`))),
    h("p", {class: "small"}, "Days since the owner said it was fixed, and the share the city has closed."));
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
  $("tricks").append(...list.map(line));
  $("tamper").append(...damage(building, list[0].ready, day).map(line));
}

async function showMatcher() {
  const {ranOn, model, writer, cases, scores, misses} = await (await fetch(new URL("./matcher.json", import.meta.url))).json();
  const row = (name, key) => h("tr", {}, h("th", {scope: "row"}, name), h("td", {}, `${scores.matcher[key]} of ${cases}`), h("td", {}, `${scores.keyword[key]} of ${cases}`));
  $("matcher").replaceChildren(
    h("p", {}, `We drew ${cases} live repair claims at random from across the city, each in a list of at least 5 open records. For each, another AI model wrote how a tenant might say it, in 6 languages, and one problem that is not on the list. Then the matcher had to find the record, or say there is none.`),
    h("table", {class: "scores"}, h("thead", {}, h("tr", {}, h("th", {scope: "col"}, "Test"), h("th", {scope: "col"}, "Our matcher"), h("th", {scope: "col"}, "Plain word search"))),
      h("tbody", {}, row("Found the right record", "found"), row("Found it, with no wrong record added", "clean"), row("Said “no match” when there was none", "refused"))),
    h("p", {class: "source"}, `Run ${shortDate(ranOn)}. Matcher: ${model}. Messages written by ${writer}, not by tenants. The site’s default model can score differently.`),
    misses.length ? h("details", {class: "misses"}, h("summary", {}, `Every miss (${misses.length})`), h("ul", {class: "tricks"}, misses.map(miss => h("li", {}, h("p", {}, miss.words), h("p", {}, `Wanted: ${miss.want}. Got: ${miss.got}.`), h("strong", {}, miss.language))))) : h("p", {}, "It missed none."));
}

if (typeof document !== "undefined") {
  const today = todayInNewYork();
  showCount(today).catch(() => { $("waiting").textContent = "The count could not load. Reload to try again."; });
  showTricks(today).catch(() => { $("tricks-from").textContent = "This check could not load. Reload to try again."; });
  showMatcher().catch(() => { $("matcher").textContent = "The results could not load. They are in the results folder on GitHub."; });
}
