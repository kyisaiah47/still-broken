// What the three partner sites answer. Each function is used by that site's own page
// and by its agent, so a person and another website get the same reply.
// They take building and violation numbers, never a name, a phone number or an apartment.
import {countOutcomes, digits, findAddresses, readByBuildingId, readViolations, shift} from "./city-records.js";
import {WATCHLIST} from "./watchlist.js";
import {CHECKED, CITY_PHONE, OFFICES, RULES, sourceOf} from "./facts.js";
import {WINDOW_DAYS, cityDate, daysBetween, longDate, readRecord, todayInNewYork} from "./rules.js";

const refuse = (reason, field) => ({ok: false, reason, ...(field ? {field} : {})});
const brief = record => ({violation: record.id, class: record.class, problem: record.topic.name, area: record.unit ? "an apartment" : "shared area", owner_claimed_fixed_on: record.claimedOn, city_visit: record.visit ?? "none on record", city_can_close_on_or_about: record.closesOn, days_left: record.daysLeft, note: record.why});

/** What the Certification Watchlist means for a building today. The list lasts one year. */
export function watchlistNote(buildingId, today) {
  const listed = WATCHLIST.buildings.has(String(buildingId)), current = today.startsWith(String(WATCHLIST.year));
  const said = listed ? `This building is on the city's ${WATCHLIST.year} Certification Watchlist, for owners whose repair claims were found false at least 4 times in the year before.` : `This building is not on the city's ${WATCHLIST.year} Certification Watchlist.`;
  return {listed, current, text: [said, listed && current && RULES.watchlist.text, !current && "That year has ended. Check the city's newest list."].filter(Boolean).join(" ")};
}

export const records = {
  async find_building({address}, {fetcher} = {}) {
    const found = await findAddresses(address, fetcher);
    if (!found.ok) return refuse(found.message, "address");
    const place = found.value.find(item => item.exact);
    if (!place) return refuse(found.value.length ? `No exact match. Did you mean ${found.value.slice(0, 3).map(item => item.label).join("; ")}?` : "No New York City address matches that.", "address");
    const {readBuilding} = await import("./city-records.js");
    const read = await readBuilding(place, {today: todayInNewYork(), fetcher});
    if (!read.ok) return refuse(read.message);
    return {ok: true, address: place.label, building_number: read.value.buildingId, borough: place.borough, open_violations: read.value.open.length, read_at: read.at, source: sourceOf("data").url,
      ...(read.value.buildingId ? {} : {note: "The city's housing records do not list this address. That is not proof that it has no problems."})};
  },
  async list_claims({building_number}, {fetcher, today = todayInNewYork()} = {}) {
    if (!digits(building_number)) return refuse("Give the city's building number, digits only.", "building_number");
    const read = await readByBuildingId(building_number, fetcher);
    if (!read.ok) return refuse(read.message);
    const all = read.value.map(row => readRecord(row, today));
    const claims = all.filter(record => record.kind === "claimed").sort((a, b) => (a.daysLeft ?? 999) - (b.daysLeft ?? 999));
    return {ok: true, today, building_number: String(building_number), open_violations: all.length, claims_waiting: claims.length, claims_the_city_rejected: all.filter(record => record.kind === "rejected").length,
      claims: claims.slice(0, 25).map(brief), not_shown: Math.max(0, claims.length - 25), read_at: read.at, source: sourceOf("data").url};
  },
  /** How this owner's claims turned out. Counts records, and never calls the owner a liar. */
  async check_track_record({building_number}, {fetcher, today = todayInNewYork()} = {}) {
    if (!digits(building_number)) return refuse("Give the city's building number, digits only.", "building_number");
    const since = shift(today, -365), read = await countOutcomes(building_number, {since, until: today}, fetcher);
    if (!read.ok) return refuse(read.message);
    const sum = test => read.value.filter(test).reduce((total, row) => total + Number(row.n), 0);
    const failed = sum(row => row.violationstatus !== "Close" && row.after === true && /^(NOT COMPLIED WITH|FALSE CERTIFICATION)$/.test(row.currentstatus));
    const total = sum(() => true), closed = sum(row => row.violationstatus === "Close"), watch = watchlistNote(building_number, today);
    return {ok: true, building_number: String(building_number), from: since, to: today, repairs_certified: total, closed_since: closed, found_not_fixed_after_the_claim: failed,
      summary: total ? `The owner certified ${total} ${total === 1 ? "repair" : "repairs"} here in the last 12 months. ${failed ? `For at least ${failed}, a city inspector later found the problem still there.` : "No open record shows an inspector finding one still there after the claim."}` : "The city's records show no certified repairs here in the last 12 months.",
      how_we_counted: "Counts violations that are still open with the status Not complied with or False certification, dated on or after the owner's claim. Ones that were fixed and closed later are not in it, so the real number can be higher.",
      on_watchlist: watch.listed, watchlist: watch.text, watchlist_source: WATCHLIST.url, read_at: read.at, source: sourceOf("data").url};
  },
};

const FIX_TIMES = {A: "90 days", B: "30 days", C: "24 hours for most problems. Heat and hot water: at once. Self-closing doors: 14 days. Lead paint, window guards, mold, mice, rats and roaches: 21 days"};
export const RULE_NAMES = {how_a_claim_closes: "seventy", planned_or_missed_visit: "visit", sale_or_new_mortgage: "sale", certification_watchlist: "watchlist", who_can_challenge: "challenge", mailed_notice: "notice", reply_within: "fiveDays", if_the_city_does_not_inspect: "court", penalties_for_false_claims: "penalties", lead_paint: "lead", mold: "mold", self_closing_doors: "doors"};
export const code = {
  look_up_rule({rule}) {
    if (rule === "time_to_fix") return {ok: true, rule, text: Object.entries(FIX_TIMES).map(([level, time]) => `Class ${level}: ${time}.`).join(" "), cite: "HPD guidance", source: sourceOf("hpd").url, read_on: CHECKED, note: "Not legal advice."};
    if (!Object.hasOwn(RULE_NAMES, rule)) return refuse(`Choose one of: ${[...Object.keys(RULE_NAMES), "time_to_fix"].join(", ")}.`, "rule");
    const found = RULES[RULE_NAMES[rule]];
    return {ok: true, rule, text: found.text, cite: found.cite, source: sourceOf(found.source).url, read_on: CHECKED, note: "Not legal advice."};
  },
  closing_date({claimed_on, problem = "other"}, {today = todayInNewYork()} = {}) {
    const day = cityDate(claimed_on);
    if (!day) return refuse("Give the owner's certification date as YYYY-MM-DD.", "claimed_on");
    if (day > today) return refuse("That date is in the future. An owner cannot have certified a repair yet.", "claimed_on");
    if (problem === "lead" || problem === "mold") return {ok: true, today, claimed_on: day, closes_on: null, text: RULES[problem].text, cite: RULES[problem].cite, source: sourceOf("report").url, read_on: CHECKED};
    const closes = shift(day, WINDOW_DAYS), left = daysBetween(today, closes);
    return {ok: true, today, claimed_on: day, closes_on: closes, days_left: left, text: left < 0 ? `Day 70 was on or about ${longDate(closes)}. Check whether the city still lists the violation as open.` : `Day 70 is on or about ${longDate(closes)}, ${left} ${left === 1 ? "day" : "days"} from today. It is counted from the city's certification date.`, cite: RULES.seventy.cite, source: sourceOf("law").url, read_on: CHECKED};
  },
};

const BOROUGHS = {manhattan: 1, bronx: 2, "the bronx": 2, brooklyn: 3, queens: 4, "staten island": 5};
export const forms = {
  borough_office({borough}) {
    const office = OFFICES[BOROUGHS[String(borough ?? "").trim().toLowerCase()]];
    if (!office) return refuse("Choose Manhattan, Bronx, Brooklyn, Queens or Staten Island.", "borough");
    return {ok: true, borough: office.borough, challenge_phone: CITY_PHONE.number, office_phone: office.phone, offices: office.places.map(lines => lines.join(", ")), challenge_email: office.email, email_note: office.email ? "Printed on the city's Bronx form." : "Use the email address printed on the mailed notice.", source: sourceOf("report").url, read_on: CHECKED};
  },
  async draft_challenge({violation_numbers}, {fetcher, today = todayInNewYork()} = {}) {
    const ids = [...new Set((violation_numbers ?? []).map(String))];
    if (!ids.length || ids.length > 20 || ids.some(id => !digits(id))) return refuse("Give 1 to 20 violation numbers, digits only.", "violation_numbers");
    const read = await readViolations(ids, fetcher);
    if (!read.ok) return refuse(read.message);
    const found = ids.map(id => ({id, row: read.value.find(row => String(row.violationid) === id)}));
    const missing = found.filter(item => !item.row).map(item => item.id);
    if (missing.length) return refuse(`The city's records do not show ${missing.join(", ")}.`, "violation_numbers");
    if (new Set(read.value.map(row => row.buildingid)).size > 1) return refuse("Those violations are in different buildings. Make one challenge for each building.", "violation_numbers");
    const all = found.map(({row}) => readRecord(row, today)), wrong = all.filter(record => !record.canDispute);
    if (wrong.length) return refuse(`There is no open repair claim to challenge for ${wrong.map(record => `${record.id} (${record.why})`).join("; ")}`, "violation_numbers");
    const row = found[0].row;
    return {ok: true, building_number: row.buildingid, violation_numbers: ids, read_at: read.at,
      draft: [`I am a tenant at ${row.housenumber} ${row.streetname}, ${row.boro} (HPD building number ${row.buildingid}).`, "The owner certified the repairs below. They have not been corrected. I am challenging the certification and asking for a reinspection.", ...all.map(record => `Violation ${record.id}: ${record.topic.name}. Owner certified it fixed on ${longDate(record.claimedOn)}. What I see: ____________. Day I last looked: ____________.`), "Name: ____________  Phone: ____________  Signed and dated: ____________"].join("\n"),
      before_sending: "Use this only for repairs the tenant has looked at and says are not done. Nothing has been sent.", office: forms.borough_office({borough: row.boro})};
  },
};
