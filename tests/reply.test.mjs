import assert from "node:assert/strict";
import {test} from "node:test";
import {checkReply, datesIn, replyNote} from "../shared/check-reply.js";

const mice = {id: "19374926", claimedOn: "2026-11-24", closesOn: "2027-02-02", daysLeft: 38}, roaches = {id: "19441198", claimedOn: "2026-12-23", closesOn: "2027-03-03", daysLeft: 67};
const check = (text, extra = {}) => checkReply(text, {records: [mice, roaches], buildingId: "66833", today: "2026-12-26", ...extra});
const problems = (text, extra) => check(text, extra).problems.map(({kind, said, want}) => [kind, said, want].filter(value => value !== undefined && value !== null));

test("dates are read in numbers, English and Spanish, and other words are not dates", () => {
  const keys = text => datesIn(text).map(({year, key}) => `${year ?? "?"}-${key}`);
  assert.deepEqual(keys("2026-11-24, 11/24/2026, Nov 24, 2026, November 24th, Nov. 24 2026"), ["2026-11-24", "2026-11-24", "2026-11-24", "?-11-24", "2026-11-24"]);
  assert.deepEqual(keys("24 nov 2026, 24 de noviembre de 2026, el 2 de febrero, 3 mar 2027"), ["2026-11-24", "2026-11-24", "?-02-02", "2027-03-03"]);
  assert.deepEqual(keys("I marked 4 repairs. You may look. Call 212-863-7250. Apt 28, 3rd room."), []);
});
test("a right reply passes, in a sentence, in a table and in Spanish", () => {
  for (const text of [
    "19374926, Mice. The owner certified it Nov 24, 2026. The city can close it about Feb 2, 2027, 38 days left.",
    "Violation\tProblem\tOwner certified fixed\tCity can close on or about\n19374926\tMice\t2026-11-24\t2027-02-02\n19441198\tRoaches\t2026-12-23\t2027-03-03",
    "19374926, Ratón. El dueño certificó el 24 nov 2026. La ciudad puede cerrarla alrededor del 2 de febrero de 2027. Quedan 38 días.",
    "19374926 Mice\nCertified: Nov 24\nCan close: Feb 2",
  ]) { const result = check(text); assert.deepEqual(result.problems, [], text); assert.ok(result.dates >= 2); assert.equal(replyNote(result).ok, true); }
});
test("a wrong, swapped or borrowed date is caught", () => {
  assert.deepEqual(problems("19374926: the city can close it on Feb 9, 2027."), [["date", "Feb 9, 2027", "2027-02-02"]]);
  assert.deepEqual(problems("19374926: certified Feb 2, 2027, can close Nov 24, 2026."), [["date", "Feb 2, 2027", "2026-11-24"], ["date", "Nov 24, 2026", "2027-02-02"]]);
  assert.deepEqual(problems("19374926: the city can close it on March 3, 2027."), [["date", "March 3, 2027", "2027-02-02"]]);
  assert.deepEqual(problems("Violation\tOwner certified\tCan close\n19374926\t2027-02-02\t2026-11-24").length, 2);
  assert.deepEqual(problems("19374926: the city can close it today, 2026-12-26."), [["date", "2026-12-26", "2027-02-02"]]);
  assert.deepEqual(problems("19374926: certified Nov 24, 2026. Today is 2026-12-26."), []);
  assert.deepEqual(problems("19374926: it can close on 2026-12-26."), [["date", "2026-12-26", "2027-02-02"]]);
  assert.deepEqual(problems("19374926, mice, something about June 5, 2026."), [["date", "June 5, 2026"]]);
});
test("a wrong number or count of days is caught, and a phone, link or building number is not", () => {
  assert.deepEqual(check("Violation 19999999 is about mice.").problems, [{kind: "number", id: "19999999"}]);
  assert.deepEqual(problems("19374926 has 45 days left."), [["days", 45, 38]]);
  assert.deepEqual(check("Building number 1008126. Call 212-863-7250. https://example.org/19999999").problems, []);
});
test("the visitor's own dates are not counted as the city's", () => {
  const result = check("You last looked March 3, 2026, before the owner certified it on Nov 24, 2026.", {said: "I looked on 3/3/2026"});
  assert.deepEqual([result.yours, result.dates, result.other], [1, 1, 0]);
  assert.deepEqual(problems("19374926. You looked on Dec 20, 2026.", {marks: [{id: "19374926", lookedOn: "2026-12-20"}]}), []);
  assert.equal(check("These counts run from 2025-12-26 to 2026-12-26.").other, 1);
});
test("a reply with nothing to check gets no note", () => assert.equal(replyNote(check("Tell me your address first.")), null));

// The saved chats are real AI replies. None may raise a false alarm, and every date moved by
// hand on a line that names a violation must be caught.
function replay({chats, ranOn}, saved, readCase) {
  const {records} = readCase(saved.building, {today: ranOn, unit: saved.unit}), {buildingId} = saved.building;
  const count = {replies: 0, alarms: [], moved: 0, missed: []};
  for (const chat of chats.filter(chat => chat.log[0].text.includes("490 East 189"))) {
    let said = "";
    for (const {who, text} of chat.log) {
      if (who === "Visitor") said += `${text}\n`;
      if (who !== "Assistant") continue;
      const read = reply => checkReply(reply, {records, buildingId, today: ranOn, said});
      const first = read(text);
      if (first.numbers) count.replies++;
      count.alarms.push(...first.problems.map(problem => ({chat: chat.id, ...problem})));
      const lines = text.split("\n");
      lines.forEach((line, index) => {
        if (!records.some(record => line.includes(record.id))) return;
        for (const date of datesIn(line)) {
          const away = date.key.slice(3) === "15" ? "2026-09-16" : "2026-09-15";
          const reply = [...lines.slice(0, index), line.slice(0, date.at) + away + line.slice(date.end), ...lines.slice(index + 1)].join("\n");
          count.moved++;
          if (!read(reply).problems.length) count.missed.push(`${chat.id}: ${line.slice(0, date.end)}`);
        }
      });
    }
  }
  return count;
}
test("the saved chats raise no false alarm, and every date moved in them is caught", async () => {
  const {readFile} = await import("node:fs/promises"), {readCase} = await import("../shared/rules.js");
  const file = async path => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
  const count = replay(await file("../results/agents.json"), await file("../sites/app/example.json"), readCase);
  assert.deepEqual(count.alarms, []); assert.deepEqual(count.missed, []);
  assert.ok(count.replies >= 4 && count.moved >= 20);
  console.log(`# ${count.replies} saved replies checked, ${count.moved} moved dates caught`);
});
