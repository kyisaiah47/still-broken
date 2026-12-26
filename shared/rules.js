// The dates and the status of each city record. Plain code, no AI, no page, no clock:
// callers pass today's date, so every answer can be tested.
import {shift} from "./city-records.js";
import {plainOrder, roomOf, topicOf} from "./topics.js";

export const WINDOW_DAYS = 70;

/** Today in New York as YYYY-MM-DD, wherever the visitor is. */
export const todayInNewYork = (now = new Date()) => new Intl.DateTimeFormat("en-CA", {timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit"}).format(now);

/** A usable date from the city's data, or null. The city has years such as 9202 and 1899. */
export function cityDate(value) {
  const day = String(value ?? "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const year = Number(day.slice(0, 4));
  const parsed = new Date(`${day}T12:00:00Z`);
  return year >= 1950 && year <= 2060 && !Number.isNaN(+parsed) && parsed.toISOString().slice(0, 10) === day ? day : null;
}

export const daysBetween = (from, to) => Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86400000);
export const longDate = day => day ? new Intl.DateTimeFormat("en-US", {timeZone: "UTC", weekday: "short", month: "long", day: "numeric", year: "numeric"}).format(new Date(`${day}T12:00:00Z`)) : "not in the city's record";
export const shortDate = day => day ? new Intl.DateTimeFormat("en-US", {timeZone: "UTC", month: "short", day: "numeric", year: "numeric"}).format(new Date(`${day}T12:00:00Z`)) : "no date";
export const cleanUnit = value => String(value ?? "").toUpperCase().replace(/\b(APARTMENT|APT|UNIT|NO)\b\.?/g, "").replace(/[^A-Z0-9]/g, "").replace(/^APT(?=.)/, "");

const REJECTED = {
  "FALSE CERTIFICATION": "A city inspector checked and found the repair was not done.",
  "INVALID CERTIFICATION": "The city did not accept the owner's paperwork.",
  "NOT COMPLIED WITH": "A city inspector checked and the problem was still there.",
};

/**
 * Work out what a city record means today.
 *
 * kind: claimed     the owner says it is fixed and the city has not closed it
 *       rejected    the city did not accept the owner's claim
 *       visit       a city visit is planned, or the inspector could not get in
 *       overdue     no claim, and the date to fix it has passed
 *       open        no claim, and the owner still has time, or there is no date
 *       closed      the city closed it
 *       unknown     a status we do not know. Shown as the city wrote it, never guessed.
 */
export function readRecord(row, today) {
  const status = String(row.currentstatus ?? "").toUpperCase().replace(/RE- /g, "RE-").replace(/\s+/g, " ").trim();
  const claimedOn = cityDate(row.certifieddate);
  const fixBy = cityDate(row.newcorrectbydate) ?? cityDate(row.originalcorrectbydate);
  const topic = topicOf(row);
  const unit = cleanUnit(row.apartment) || cleanUnit(/\bAPT\.?\s+(?:APT\s*)?([0-9A-Z-]+)/i.exec(row.novdescription ?? "")?.[1]);
  const base = {
    id: String(row.violationid), buildingId: String(row.buildingid ?? ""), noticeId: row.novid ? String(row.novid) : null,
    class: /^[ABC]$/.test(row.class ?? "") ? row.class : null, order: String(row.ordernumber ?? ""), topic, unit: unit || null,
    floor: row.story ? String(row.story) : null, room: roomOf(row), plain: plainOrder(row), cityWords: String(row.novdescription ?? "").replace(/\s+/g, " ").trim(),
    issuedOn: cityDate(row.novissueddate), fixBy, claimedOn, status, statusOn: cityDate(row.currentstatusdate),
    closesOn: null, daysLeft: null, special: null, canDispute: false,
  };
  if (row.violationstatus === "Close") return {...base, kind: "closed", why: "The city has closed this violation."};
  if (REJECTED[status]) return {...base, kind: "rejected", why: REJECTED[status]};
  if (/NO ACCESS/.test(status)) return {...base, kind: "visit", why: "An inspector came and could not get in. Call the city to set a new visit."};
  if (/WILL BE REINSPECTED/.test(status)) return {...base, kind: "visit", why: "The city plans to come back and check."};
  if (/^(CIV14 MAILED|NOV CERTIFIED (ON TIME|LATE))$/.test(status)) {
    if (!claimedOn || claimedOn > today) return {...base, kind: "unknown", why: "The owner claimed a repair, but the city's date is missing or wrong. Ask the city."};
    const special = topic.key === "lead" ? "lead" : topic.key === "mold" && base.class !== "A" ? "mold" : topic.key === "door" ? "doors" : null;
    const closesOn = special === "lead" || special === "mold" ? null : shift(claimedOn, WINDOW_DAYS);
    const daysLeft = closesOn ? daysBetween(today, closesOn) : null;
    const late = status === "NOV CERTIFIED LATE";
    const why = special === "lead" || special === "mold" ? "The owner says it is fixed. This kind does not close just because time passes, but the city still needs to hear if it is not fixed."
      : daysLeft < 0 ? "The 70 days have passed, but the city still lists it as open. Tell the city now."
      : `The owner says it is fixed. The city can close it on or about ${shortDate(closesOn)}.${late ? " The owner filed late, so the city may keep it open longer. Use this date to be safe." : ""}`;
    return {...base, kind: "claimed", closesOn, daysLeft, special, late, canDispute: true, why};
  }
  if (/^(VIOLATION OPEN|NOTICE OF ISSUANCE SENT TO TENANT|NOV SENT OUT|DEFECT LETTER ISSUED|VIOLATION REOPEN|CERTIFICATION POSTPON\w* (DENIED|GRANTED)|LEAD DOCS SUBMITTED, (NOT )?ACCEPTABLE|INFO NOV SENT OUT|VIOLATION ACTIVE)$/.test(status) || /^$/.test(status)) {
    if (!status) return {...base, kind: "unknown", why: "The city's record has no status."};
    if (fixBy && fixBy < today) return {...base, kind: "overdue", why: `The date to fix it was ${shortDate(fixBy)}. The owner has not claimed a repair that the city accepted.`};
    return {...base, kind: "open", why: fixBy ? `The owner has until ${shortDate(fixBy)} to fix it.` : "The city lists it as open."};
  }
  return {...base, kind: "unknown", why: `The city's status is "${row.currentstatus}". We do not explain statuses we do not know.`};
}

/** Whose problem it is: the visitor's home, a shared area, or another apartment. */
export function placeOf(record, unit) {
  if (!record.unit) return "shared";
  const mine = cleanUnit(unit);
  return mine && record.unit === mine ? "mine" : "other";
}

const ORDER = ["claimed", "visit", "rejected", "overdue", "open", "unknown", "closed"];
/** Read all of a building's records and sort them by what needs attention first. */
export function readCase(building, {today, unit = ""}) {
  const records = [...building.open, ...(building.closed ?? [])].map(row => readRecord(row, today)).map(record => ({...record, place: placeOf(record, unit)}));
  const rank = record => record.daysLeft ?? (record.special ? 500 : 900);
  records.sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || rank(a) - rank(b) || (b.class ?? "").localeCompare(a.class ?? "") || Number(b.id) - Number(a.id));
  const count = kind => records.filter(record => record.kind === kind).length;
  return {records, counts: Object.fromEntries(ORDER.map(kind => [kind, count(kind)])), units: [...new Set(records.map(record => record.unit).filter(Boolean))].sort((a, b) => a.localeCompare(b, "en", {numeric: true}))};
}

/**
 * Try to prove a dispute wrong before it goes on paper. Runs on records read again from
 * the city moments before. Returns the marks that pass and the ones held back, with why.
 */
export function checkMarks(marks, freshRows, {buildingId, unit = "", today}) {
  const ready = [], held = [];
  const seen = new Set();
  for (const mark of marks) {
    const hold = why => held.push({id: mark.id, why});
    if (seen.has(mark.id)) continue;
    seen.add(mark.id);
    const row = freshRows.find(item => String(item.violationid) === String(mark.id));
    if (!row) { hold("The city's records no longer show this violation number."); continue; }
    if (String(row.buildingid) !== String(buildingId)) { hold("This violation belongs to a different building."); continue; }
    const record = {...readRecord(row, today)};
    record.place = placeOf(record, unit);
    if (record.kind === "closed") { hold(`The city closed this on ${shortDate(record.statusOn)}. A challenge form no longer fits. Report it as a new problem to 311.`); continue; }
    if (!record.canDispute) { hold(`${record.why} There is no open repair claim to challenge.`); continue; }
    if (!mark.seen) { hold("Say what you see now, in your own words."); continue; }
    const looked = cityDate(mark.lookedOn);
    if (!looked || looked > today) { hold("Give the day you last looked. It cannot be in the future."); continue; }
    if (looked < record.claimedOn) { hold(`You last looked on ${shortDate(looked)}, before the owner's claim of ${shortDate(record.claimedOn)}. Look again first: it may have been fixed since.`); continue; }
    if (record.place === "other") { hold(`The city lists this for apartment ${record.unit}, not yours. The person who lives there should mark it.`); continue; }
    ready.push({...mark, lookedOn: looked, record});
  }
  return {ready, held};
}
