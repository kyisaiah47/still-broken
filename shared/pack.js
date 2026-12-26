// Builds the finished challenge pack from checked marks, then reads it back.
// Names, phone numbers and signatures are blank lines: the renter writes them by hand.
import {CHECKED, CITY_PHONE, COURT_HELP, HOTLINE, OFFICES, RULES} from "./facts.js";
import {longDate, shortDate} from "./rules.js";
import {shift} from "./city-records.js";

const street = value => String(value ?? "").toLowerCase().replace(/\b[a-z]/g, letter => letter.toUpperCase());
export const addressLine = (place, unit) => `${place.house} ${street(place.street)}${unit ? `, Apt ${unit}` : ""}, ${place.borough}${place.zip ? `, NY ${place.zip}` : ""}`;
const placeText = record => [record.place === "shared" ? "Shared area" : record.unit ? `Apt ${record.unit}` : null, record.floor && !["All Stories", "0"].includes(record.floor) ? `floor ${record.floor.replace(/(st|nd|rd|th)?\s*(story|floor)?$/i, "")}` : null, record.room].filter(Boolean).join(", ");

const itemText = ({record, seen, lookedOn, note}, number) => [
  `${number}. Violation ${record.id}${record.class ? ` (class ${record.class})` : ""}: ${record.topic.name}`,
  `   Where: ${placeText(record) || "see the city's order"}`,
  `   Owner certified it fixed: ${longDate(record.claimedOn)}`,
  `   What I see: ${seen}. I looked on ${longDate(lookedOn)}.`,
  ...(record.visit === "missed" ? ["   The city's record says an inspector could not get in. Please set a new visit."] : []),
  ...(note ? [`   ${note}`] : []),
].join("\n");

/** A week before the first closing day. When that is too soon, the day before it, or today. */
const checkDay = (closes, today) => [shift(closes, -7), shift(closes, -1)].find(day => day > today) ?? today;
const inOrder = steps => steps.sort((a, b) => (a.when ?? "9999").localeCompare(b.when ?? "9999"));

/** Build every part of the pack. `ready` comes from checkMarks, never from the AI. */
export function buildPack({building, unit, ready, owners = [], example = false, access = false, today, readAt}) {
  if (!ready.length) throw new Error("Nothing passed the checks, so there is no pack to make.");
  const {place} = building;
  const items = [...ready].sort((a, b) => (a.record.daysLeft ?? 999) - (b.record.daysLeft ?? 999));
  const office = OFFICES[place.boroId];
  const where = addressLine(place, unit);
  const list = items.map((item, index) => itemText(item, index + 1)).join("\n\n");
  const dated = items.map(item => item.record.closesOn).filter(Boolean).sort();
  const firstClose = dated[0] ?? null;
  const ids = items.map(item => item.record.id);
  const plural = ids.length > 1;
  const missed = items.filter(item => item.record.visit === "missed").map(item => item.record.id);
  const email = {
    to: office.email,
    toNote: office.email ? `Email ${office.email}, as printed on the city's Bronx form.` : `Use the email address printed on your mailed notice. If you have no notice, call ${CITY_PHONE.number} and ask for the ${office.borough} tenant challenge email.`,
    subject: `Tenant challenge: ${plural ? `${ids.length} violations` : "violation"} not corrected at ${where}`,
    body: `To: HPD Division of Code Enforcement, ${office.borough} Borough Office

I am a tenant at ${where} (HPD building number ${building.buildingId}).

The owner certified the repair${plural ? "s" : ""} below. ${plural ? "They have" : "It has"} not been corrected. I am challenging the certification and asking for a reinspection.

${list}

Please tell me the inspection date.${access ? " I can let the inspector in." : ""}

Name: ____________________
Phone: ____________________
Signed and dated: ____________________`,
  };
  const phone = `Hello. I am a tenant at ${where}. My building number is ${building.buildingId}.
I want to challenge the owner's certification for violation${plural ? "s" : ""} ${ids.join(", ")}.
${plural ? "These repairs were" : "This repair was"} not made. Please record my challenge and send an inspector.${missed.length ? `
Your record says an inspector could not get in for ${missed.join(", ")}. I want to set a new day.` : ""}
What is the date of the visit? What is your name or badge number?`;
  const owner = {
    to: owners,
    body: `${longDate(today)}

${example ? "[The owner's registered name and address go here]" : owners.length ? owners.map(one => [one.name, ...one.address].join("\n")).filter((text, index, all) => all.indexOf(text) === index).join("\n\n") : "To the owner or managing agent"}

About: ${where}

The city's records say you certified the repair${plural ? "s" : ""} below. ${plural ? "They are" : "This is"} not fixed.

${list}

Please make ${plural ? "these repairs" : "this repair"}. Tell me in writing which day you want to come. I am also telling the city.

Name: ____________________
Signed: ____________________`,
  };
  const steps = inOrder([
    ...(missed.length ? [{title: "Set a new inspection day", when: today, text: `An inspector could not get in for ${missed.join(", ")}. That does not stop the 70 days. Call ${CITY_PHONE.number} and agree on a day when someone can open the door.`}] : []),
    {title: "Send the challenge today", when: today, text: `${office.email ? "Email it, or call" : "Call, or email the address on your notice at"} ${office.email ? CITY_PHONE.number : `${CITY_PHONE.number}`}. ${RULES.fiveDays.text} If those days have passed, send it anyway and call.`},
    {title: "Ask for the inspection date", when: shift(today, 7), text: `If you have heard nothing, call the ${office.borough} office at ${office.phone}. Write down who you spoke to.`},
    ...(firstClose ? [{title: "Check the city's record again", when: checkDay(firstClose, today), text: firstClose < today ? "Day 70 has passed for at least one of these. See if it is still open." : `The first violation can close on or about ${shortDate(firstClose)}. See if the city has set a visit or changed the record.`}] : []),
    {title: "If the city does not inspect", when: null, text: `${RULES.court.text} You can start an HP case at the Housing Court clerk's office without a lawyer. Ask the clerk about the fee and a fee waiver. ${COURT_HELP.name} can explain it: ${COURT_HELP.number}.`},
  ]);
  const pack = {
    madeOn: today, readAt, where, unit: unit || null, buildingId: building.buildingId, registrationId: building.registrationId, office, items, ids, firstClose, email, phone, owner, steps,
    access, places: office.places, hotline: HOTLINE.number, checked: CHECKED,
  };
  pack.calendar = calendar(pack);
  return pack;
}

const icsText = text => String(text).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
/** Calendar lines may hold 75 bytes. Longer ones continue on the next line. */
const fold = line => {
  const out = [];
  let part = "";
  for (const letter of line) {
    if (new TextEncoder().encode(part + letter).length > (out.length ? 74 : 75)) { out.push(part); part = ""; }
    part += letter;
  }
  return [...out, part].join("\r\n ");
};

/** The dates as a calendar file. It holds violation numbers, not the address or a name. */
export function calendar(pack) {
  const events = pack.steps.filter(step => step.when).map(step => ({day: step.when, title: step.title, text: step.text}));
  const closing = new Map();
  for (const {record} of pack.items) if (record.closesOn && record.closesOn >= pack.madeOn) closing.set(record.closesOn, [...(closing.get(record.closesOn) ?? []), record.id]);
  for (const [day, ids] of closing) events.push({day, title: `Day 70: the city can close violation ${ids.join(", ")}`, text: "This is on or about the day. Check the city's record."});
  const stamp = String(pack.readAt ?? `${pack.madeOn}T12:00:00.000Z`).replace(/[-:]|\.\d+/g, "");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Still Broken//Repair challenge//EN", "CALSCALE:GREGORIAN",
    ...events.flatMap((event, index) => ["BEGIN:VEVENT", `UID:${event.day}-${index}-${pack.ids[0]}@still-broken`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${event.day.replaceAll("-", "")}`, `DTEND;VALUE=DATE:${shift(event.day, 1).replaceAll("-", "")}`, `SUMMARY:${icsText(event.title)}`, `DESCRIPTION:${icsText(event.text)}`, "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:PT9H", `DESCRIPTION:${icsText(event.title)}`, "END:VALARM", "END:VEVENT"]),
    "END:VCALENDAR", ""].map(fold).join("\r\n");
}

/**
 * Read the finished pack back and compare it with the city's rows. Catches a wrong or
 * missing number or date before the renter prints it.
 */
export function checkPack(pack, freshRows) {
  const problems = [];
  const wanted = new Set(pack.ids);
  for (const [name, text] of [["email", pack.email.body], ["owner letter", pack.owner.body]]) {
    const found = new Set([...text.matchAll(/Violation (\d+)/g)].map(hit => hit[1]));
    for (const id of wanted) if (!found.has(id)) problems.push(`The ${name} is missing violation ${id}.`);
    for (const id of found) if (!wanted.has(id)) problems.push(`The ${name} has violation ${id}, which you did not mark.`);
    for (const {record} of pack.items) if (!text.includes(longDate(record.claimedOn))) problems.push(`The ${name} is missing the owner's date for ${record.id}.`);
  }
  for (const id of wanted) if (!pack.phone.includes(id)) problems.push(`The phone script is missing violation ${id}.`);
  for (const {record} of pack.items) {
    const row = freshRows.find(item => String(item.violationid) === record.id);
    if (!row) problems.push(`Violation ${record.id} is not in the city's latest reply.`);
    else if (String(row.certifieddate ?? "").slice(0, 10) !== record.claimedOn) problems.push(`The owner's date for ${record.id} does not match the city.`);
    if (record.closesOn && record.closesOn >= pack.madeOn && !pack.calendar.replace(/\r\n /g, "").includes(`DTSTART;VALUE=DATE:${record.closesOn.replaceAll("-", "")}`)) problems.push(`The calendar is missing day 70 for ${record.id}.`);
  }
  return {ok: problems.length === 0, problems, compared: pack.ids.length};
}

/** What changed in the city's records since the renter last saved this case. */
export function changesSince(saved, freshRows, readRecord, today) {
  return saved.map(old => {
    const row = freshRows.find(item => String(item.violationid) === old.id);
    if (!row) return {id: old.id, name: old.name, from: old.status, to: null, text: "The city's reply does not include it. Check HPD Online before you worry."};
    const now = readRecord(row, today);
    const same = now.status === old.status;
    return {id: old.id, name: old.name, from: old.status, to: now.status, kind: now.kind, changed: !same, text: same ? `No change yet. ${now.why}` : now.why};
  });
}
