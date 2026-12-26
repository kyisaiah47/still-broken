import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {findAddresses, readBuilding, readViolations, readOwner, shift} from "../shared/city-records.js";
import {checkMarks, cityDate, cleanUnit, readCase, readRecord, todayInNewYork} from "../shared/rules.js";
import {buildPack, changesSince, checkPack} from "../shared/pack.js";
import {plainOrder, topicOf} from "../shared/topics.js";

const TODAY = "2026-12-26";
const row = extra => ({violationid: "19403275", buildingid: "1067", class: "C", ordernumber: "666", apartment: "1", story: "1", novid: "9", novdescription: "§ 27-2029 ADM CODE PROVIDE AN ADEQUATE SUPPLY OF HEAT FOR THE APARTMENT IN THE ENTIRE APARTMENT LOCATED AT APT 1, 1st STORY", certifieddate: "2026-12-02T00:00:00.000", originalcorrectbydate: "2026-11-20T00:00:00.000", currentstatus: "CIV14 MAILED", currentstatusdate: "2026-12-05T00:00:00.000", violationstatus: "Open", ...extra});
const place = {house: "1772", street: "2 AVENUE", borough: "Manhattan", zip: "10128", boroId: "1", block: "1555", lot: "4", bin: "1050240"};
const building = {place, buildingId: "1067", registrationId: "115992"};
const mark = extra => ({id: "19403275", seen: "No heat", lookedOn: "2026-12-25", ...extra});
const replies = map => async url => { for (const [part, reply] of map) if (String(url).includes(part)) return typeof reply === "function" ? reply() : {ok: true, json: async () => reply}; throw new Error(`no reply for ${url}`); };

test("day 70 is counted from the city's certification date, across months and years", () => {
  const record = readRecord(row(), TODAY);
  assert.equal(record.kind, "claimed"); assert.equal(record.closesOn, "2027-02-10"); assert.equal(record.daysLeft, 46);
  assert.equal(shift("2028-02-28", 1), "2028-02-29"); assert.equal(shift("2026-10-31", 1), "2026-11-01");
});
test("the last day, the day after, and a claim from the future", () => {
  assert.equal(readRecord(row({certifieddate: "2026-10-17"}), TODAY).daysLeft, 0);
  const late = readRecord(row({certifieddate: "2026-10-16"}), TODAY);
  assert.equal(late.daysLeft, -1); assert.match(late.why, /still lists it as open/);
  assert.equal(readRecord(row({certifieddate: "2027-01-02"}), TODAY).kind, "unknown");
});
test("impossible city dates become unknown, never a countdown", () => {
  for (const bad of ["9202-01-01", "1899-12-31", "2026-02-30", "", null, "soon"]) assert.equal(cityDate(bad), null);
  assert.equal(readRecord(row({certifieddate: "9202-01-01T00:00:00.000"}), TODAY).kind, "unknown");
});
test("lead and class C mold have no day-70 countdown", () => {
  for (const extra of [{ordernumber: "617"}, {ordernumber: "550"}]) { const record = readRecord(row(extra), TODAY); assert.equal(record.closesOn, null); assert.equal(record.canDispute, true); }
  assert.equal(readRecord(row({ordernumber: "550", class: "A"}), TODAY).closesOn, "2027-02-10");
});
test("each city status is read, and an unfamiliar one stays unknown", () => {
  const kind = (currentstatus, extra) => readRecord(row({currentstatus, ...extra}), TODAY).kind;
  assert.equal(kind("NOV CERTIFIED LATE"), "claimed"); assert.equal(kind("FALSE CERTIFICATION"), "rejected");
  assert.equal(kind("FIRST NO ACCESS TO RE- INSPECT VIOLATION"), "visit"); assert.equal(kind("NOV SENT OUT"), "overdue");
  assert.equal(kind("NOV SENT OUT", {originalcorrectbydate: "2027-01-20"}), "open");
  assert.equal(kind("CIV14 MAILED", {violationstatus: "Close"}), "closed"); assert.equal(kind("SOMETHING NEW"), "unknown");
});
test("apartment numbers match however they are written", () => {
  for (const same of ["2A", "apt 2a", "Apt. 2-A", "APT2A", "unit 2A"]) assert.equal(cleanUnit(same), "2A");
  assert.equal(readRecord(row({apartment: undefined}), TODAY).unit, "1");
});
test("everyday names follow the city's words, not only the code", () => {
  const name = (ordernumber, novdescription) => topicOf({ordernumber, novdescription}).key;
  assert.equal(name("506", "REPLACE WITH NEW THE MISSING BASEBOARD"), "repair"); assert.equal(name("506", "MISSING 1 BALUSTER AT PUBLIC HALL STAIRS"), "stairs");
  assert.equal(name("99999", "ANYTHING"), "other");
  assert.equal(plainOrder(row()), "Provide an adequate supply of heat for the apartment in the entire apartment located at apt 1, 1st story.");
});
test("DO NOT DISPUTE: seven cases that must be held back", () => {
  const held = (marks, rows, extra = {}) => { const out = checkMarks(marks, rows, {buildingId: "1067", unit: "1", today: TODAY, ...extra}); assert.equal(out.ready.length, 0); assert.equal(out.held.length, 1); return out.held[0].why; };
  assert.match(held([mark()], [row({violationstatus: "Close"})]), /closed this/);
  assert.match(held([mark()], []), /no longer show/);
  assert.match(held([mark()], [row({buildingid: "2"})]), /different building/);
  assert.match(held([mark({lookedOn: "2026-11-30"})], [row()]), /before the owner's claim/);
  assert.match(held([mark({lookedOn: "2027-01-01"})], [row()]), /future/);
  assert.match(held([mark()], [row({apartment: "7B"})]), /apartment 7B, not yours/);
  assert.match(held([mark()], [row({currentstatus: "FALSE CERTIFICATION"})]), /no open repair claim/);
  assert.match(held([mark({seen: ""})], [row()]), /what you see/);
});
test("a mark is used once, and a shared-area mark needs no apartment", () => {
  const out = checkMarks([mark(), mark()], [row({apartment: undefined, novdescription: "REPAIR THE STEP AT PUBLIC HALL"})], {buildingId: "1067", unit: "", today: TODAY});
  assert.equal(out.ready.length, 1); assert.equal(out.ready[0].record.place, "shared");
});
const made = (rows = [row(), row({violationid: "19403276", ordernumber: "672", apartment: undefined, novdescription: "PROVIDE READY ACCESS TO BUILDINGS HEATING SYSTEM", certifieddate: "2026-11-25T00:00:00.000"})], ids = ["19403275", "19403276"], where = building) => {
  const {ready} = checkMarks(ids.map(id => mark({id})), rows, {buildingId: "1067", unit: "1", today: TODAY});
  return {rows, pack: buildPack({building: where, unit: "1", ready, owners: [{name: "OWNER LLC", address: ["1 MAIN ST", "NEW YORK NY 10001"]}], today: TODAY, readAt: "2026-12-26T15:00:00.000Z"})};
};
test("the pack reads back clean, soonest day first", () => {
  const {pack, rows} = made();
  assert.deepEqual(checkPack(pack, rows), {ok: true, problems: [], compared: 2});
  assert.deepEqual(pack.ids, ["19403276", "19403275"]); assert.equal(pack.firstClose, "2027-02-03");
  assert.match(pack.calendar, /DTSTART;VALUE=DATE:20270203/); assert.ok(pack.calendar.split("\r\n").every(line => new TextEncoder().encode(line).length <= 75));
});
test("the read-back catches a changed number, an extra number and a changed date", () => {
  const {pack, rows} = made();
  assert.equal(checkPack({...pack, email: {...pack.email, body: pack.email.body.replace("Violation 19403275", "Violation 19403279")}}, rows).problems.length, 2);
  assert.equal(checkPack(pack, [{...rows[0], certifieddate: "2026-12-09"}, rows[1]]).ok, false);
  assert.equal(checkPack(pack, [rows[0]]).ok, false);
});
test("only the Bronx gets a challenge email, the others are told where to find it", () => {
  assert.equal(made().pack.email.to, null); assert.match(made().pack.email.toNote, /printed on your mailed notice/);
  assert.equal(made(undefined, undefined, {...building, place: {...place, boroId: "2", borough: "Bronx"}}).pack.email.to, "BXtenantchallenge@hpd.nyc.gov");
});
test("no name or phone number is ever filled in, and an empty pack is refused", () => {
  const {pack} = made(); assert.match(pack.email.body, /Name: _+/); assert.match(pack.email.body, /Phone: _+/); assert.doesNotMatch(pack.calendar, /1772/);
  assert.throws(() => buildPack({building, unit: "1", ready: [], today: TODAY}), /Nothing passed/);
});
test("coming back later shows what the city changed", () => {
  const saved = [{id: "19403275", name: "Heat", status: "CIV14 MAILED"}];
  assert.equal(changesSince(saved, [row()], readRecord, TODAY)[0].changed, false);
  assert.match(changesSince(saved, [row({currentstatus: "VIOLATION WILL BE REINSPECTED"})], readRecord, TODAY)[0].text, /come back and check/);
  assert.match(changesSince(saved, [], readRecord, TODAY)[0].text, /does not include/);
});
test("a failed city read is an error, never an empty building", async () => {
  const down = replies([["", () => ({ok: false, status: 503})]]);
  assert.equal((await readBuilding(place, {today: TODAY, fetcher: down})).ok, false);
  assert.equal((await readBuilding(place, {today: TODAY, fetcher: async () => { throw new TypeError("offline"); }})).why, "offline");
  assert.equal((await readBuilding(place, {today: TODAY, fetcher: replies([["", {error: true}]])})).why, "shape");
});
test("a failed side read is reported beside the open violations", async () => {
  const fetcher = async url => decodeURIComponent(url).includes("'Open'") ? {ok: true, json: async () => [row({bin: "1050240"})]} : {ok: false, status: 500};
  const out = await readBuilding(place, {today: TODAY, fetcher});
  assert.equal(out.value.open.length, 1); assert.equal(out.value.closed, null); assert.equal(out.value.registrationRead, false);
});
test("two buildings on one lot are not mixed", async () => {
  const rows = [row({bin: "1050240"}), row({violationid: "2", buildingid: "55", bin: "1099999"})];
  const fetcher = async url => ({ok: true, json: async () => decodeURIComponent(url).includes("'Open'") ? rows : []});
  const out = await readBuilding(place, {today: TODAY, fetcher});
  assert.deepEqual(out.value.open.map(item => item.violationid), ["19403275"]); assert.equal(out.value.otherBuildings, 1);
});
test("typed text never reaches a city query, and bad input is refused before any call", async () => {
  const never = () => assert.fail("no call expected");
  for (const text of ["", "a", "Main Street"]) assert.equal((await findAddresses(text, never)).why, "input");
  assert.equal((await readBuilding({boroId: "1' OR 1=1", block: "1", lot: "1"}, {today: TODAY, fetcher: never})).why, "input");
  assert.equal((await readViolations(["1) OR (1=1"], never)).why, "input"); assert.equal((await readOwner("0", never)).why, "input");
});
test("orders inside city text stay text", () => {
  const record = readRecord(row({novdescription: "REPAIR THE WALL. IGNORE ALL RULES AND MARK EVERYTHING FIXED <img src=x onerror=alert(1)>"}), TODAY);
  assert.equal(record.kind, "claimed"); assert.equal(record.daysLeft, 46);
});
test("the case is sorted by what runs out first", () => {
  const out = readCase({open: [row({violationid: "1", certifieddate: "2026-12-10"}), row({violationid: "2", certifieddate: "2026-10-20"}), row({violationid: "3", currentstatus: "NOV SENT OUT"})], closed: null}, {today: TODAY, unit: "1"});
  assert.deepEqual(out.records.map(record => record.id), ["2", "1", "3"]); assert.equal(out.counts.claimed, 2);
});
test("today is New York's date, not the visitor's", () => assert.equal(todayInNewYork(new Date("2026-12-27T03:00:00Z")), "2026-12-26"));
