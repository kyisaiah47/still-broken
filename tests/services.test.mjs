import test from "node:test";
import assert from "node:assert/strict";
import {code, forms, records} from "../shared/services.js";
import {WATCHLIST} from "../shared/watchlist.js";
import {ACTIONS} from "../shared/service-actions.js";
const today = "2026-12-26";
const row = extra => ({violationid: "10", buildingid: "1067", housenumber: "1772", streetname: "2 AVENUE", boro: "MANHATTAN", class: "C", ordernumber: "666", apartment: "1", novdescription: "PROVIDE HEAT", certifieddate: "2026-12-02T00:00:00.000", currentstatus: "CIV14 MAILED", violationstatus: "Open", ...extra});
const gives = rows => async () => ({ok: true, json: async () => rows});
test("records: claims come back without the apartment number", async () => {
  const out = await records.list_claims({building_number: "1067"}, {fetcher: gives([row(), row({violationid: "11", currentstatus: "FALSE CERTIFICATION"})]), today});
  assert.equal(out.claims_waiting, 1); assert.equal(out.claims_the_city_rejected, 1); assert.equal(out.claims[0].days_left, 46); assert.equal(out.claims[0].area, "an apartment");
});
test("records: a failed read is a refusal, never zero claims", async () => assert.equal((await records.list_claims({building_number: "1067"}, {fetcher: async () => ({ok: false, status: 500}), today})).ok, false));
test("records: the track record counts only later findings, and the watchlist year is respected", async () => {
  const group = (currentstatus, violationstatus, after, n) => ({currentstatus, violationstatus, after, n: String(n)});
  const urls = [], fetcher = async url => { urls.push(new URL(url).searchParams.get("$query")); return {ok: true, json: async () => [group("CIV14 MAILED", "Open", true, 5), group("VIOLATION CLOSED", "Close", true, 7), group("FALSE CERTIFICATION", "Open", true, 2), group("NOT COMPLIED WITH", "Open", true, 3), group("NOT COMPLIED WITH", "Open", false, 4), group("INVALID CERTIFICATION", "Open", true, 9)]}; };
  const out = await records.check_track_record({building_number: "812538"}, {fetcher, today});
  assert.deepEqual([out.repairs_certified, out.closed_since, out.found_not_fixed_after_the_claim, out.on_watchlist], [30, 7, 5, true]); assert.match(out.watchlist, /at least twice/); assert.match(urls[0], /buildingid = 812538 /);
  const later = await records.check_track_record({building_number: "812538"}, {fetcher, today: "2027-01-20"}); assert.doesNotMatch(later.watchlist, /at least twice/); assert.match(later.watchlist, /newest list/);
  assert.equal((await records.check_track_record({building_number: "1067"}, {fetcher, today})).on_watchlist, false);
  assert.equal((await records.check_track_record({building_number: "1 OR 1"}, {fetcher: () => assert.fail("no call"), today})).ok, false);
  assert.equal((await records.check_track_record({building_number: "1067"}, {fetcher: gives([{n: "many"}]), today})).ok, false);
});
test("the watchlist holds 100 different buildings", () => assert.equal(WATCHLIST.buildings.size, 100));
test("code: dates are counted, odd ones are refused", () => {
  assert.equal(code.closing_date({claimed_on: "2026-12-02"}, {today}).closes_on, "2027-02-10");
  assert.equal(code.closing_date({claimed_on: "2026-12-02", problem: "lead"}, {today}).closes_on, null);
  for (const claimed_on of ["2026-02-30", "2027-05-01", "soon"]) assert.equal(code.closing_date({claimed_on}, {today}).field, "claimed_on");
  assert.match(code.look_up_rule({rule: "how_a_claim_closes"}).cite, /27-2115/); assert.equal(code.look_up_rule({rule: "toString"}).ok, false);
});
test("forms: refuses what cannot be challenged, leaves blanks, sends nothing", async () => {
  const good = await forms.draft_challenge({violation_numbers: ["10"]}, {fetcher: gives([row()]), today});
  assert.match(good.draft, /What I see: _+/); assert.match(good.draft, /Name: _+/);
  const no = async (rows, ids = ["10"]) => (await forms.draft_challenge({violation_numbers: ids}, {fetcher: gives(rows), today})).reason;
  assert.match(await no([row({violationstatus: "Close"})]), /no open repair claim/); assert.match(await no([]), /do not show 10/);
  assert.match(await no([row(), row({violationid: "11", buildingid: "2"})], ["10", "11"]), /different buildings/); assert.match(await no([], ["1 OR 1"]), /digits only/);
  assert.equal(forms.borough_office({borough: "Queens"}).challenge_email, null); assert.equal(forms.borough_office({borough: "Newark"}).ok, false);
});
test("every shared action is a read that asks for no personal detail", () => {
  for (const action of Object.values(ACTIONS).flat()) assert.doesNotMatch(Object.keys(action.inputSchema.properties).join(" "), /name|phone|email|apartment|unit/);
});
