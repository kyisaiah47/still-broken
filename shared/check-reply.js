// Reads an AI reply back against the city's record. Plain code, no AI, no page.
// It compares every violation number, date and "days left" it can read. It reads dates in
// numbers, English and Spanish. It does not judge the rest of the reply, and it says so.
import {shortDate} from "./rules.js";

const NAMES = {
  en: ["january|jan", "february|feb", "march|mar", "april|apr", "may", "june|jun", "july|jul", "august|aug", "september|sept|sep", "october|oct", "november|nov", "december|dec"],
  es: ["enero|ene", "febrero|feb", "marzo|mar", "abril|abr", "mayo|may", "junio|jun", "julio|jul", "agosto|ago", "septiembre|setiembre|sept|sep", "octubre|oct", "noviembre|nov", "diciembre|dic"],
};
const MONTH = new Map(Object.values(NAMES).flatMap(list => list.flatMap((names, index) => names.split("|").map(name => [name, index + 1]))));
const WORD = [...MONTH.keys()].sort((a, b) => b.length - a.length).join("|"), S = "[ \\u00a0]";
const DATES = new RegExp([
  "\\b(\\d{4})-(\\d{2})-(\\d{2})\\b",
  "\\b(\\d{1,2})/(\\d{1,2})/(\\d{4})\\b",
  `\\b(${WORD})\\.?${S}+(\\d{1,2})(?:st|nd|rd|th)?\\b(?!:)(?:,?${S}+(\\d{4})\\b)?`,
  `\\b(\\d{1,2})(?:${S}+de)?${S}+(${WORD})\\b\\.?(?:(?:${S}+del?|,)?${S}+(\\d{4})\\b)?`,
].join("|"), "gi");
const two = value => String(value).padStart(2, "0");

/** Every date in a line, with the year left empty when the reply gives none. */
export function datesIn(line) {
  return [...line.matchAll(DATES)].map(hit => {
    const [text, y1, m1, d1, m2, d2, y2, name3, d3, y3, d4, name4, y4] = hit;
    const year = y1 ?? y2 ?? y3 ?? y4 ?? null, month = m1 ?? m2 ?? MONTH.get((name3 ?? name4 ?? "").toLowerCase()), day = d1 ?? d2 ?? d3 ?? d4;
    return {text: text.trim(), at: hit.index, end: hit.index + text.length, year, key: `${two(month)}-${two(day)}`};
  });
}
const fits = (date, day) => Boolean(day) && (date.year ? `${date.year}-${date.key}` === day : day.slice(5) === date.key);

const CLAIM = /certif|claim|says?\b.{0,20}\b(?:fixed|done)|arreglad/gi, CLOSE = /clos(?:e|es|ed|ing)\b|cierr|cerrar|cerrad|\bday 70|\bdía 70/gi;
const LOOK = /\blook|\bsaw\b|\bseen?\b|\bread\b|\bas of\b|\btoday(?:['’]s date| is)|\bhoy es\b|\bmir[aóeé]|revis|\bvio\b/gi;
const LEFT = /\b(\d{1,3}) (?:days? (?:left|from now|remaining|to go)|días? (?:restantes?|más))|\b(?:quedan?|faltan?) (\d{1,3}) días?/gi;
const lastAt = (text, words) => [...text.matchAll(words)].at(-1)?.index ?? -1;
/** What a date is said to be, from the words just before it on the same line. */
function roleOf(before) {
  const near = before.slice(-60);
  const [at, role] = [[lastAt(near, CLAIM), "claimedOn"], [lastAt(near, CLOSE), "closesOn"], [lastAt(near, LOOK), "looked"]].sort((a, b) => b[0] - a[0])[0];
  return at < 0 ? null : role;
}

/**
 * Compare a reply with the open case.
 *
 * text: the reply as shown. said: what the visitor typed, because a reply may repeat their dates.
 * Returns what matched, what is wrong, and how many dates are about something else.
 */
export function checkReply(text, {records, buildingId = "", marks = [], today, said = ""}) {
  const byId = new Map(records.map(record => [record.id, record]));
  const typed = datesIn(said), looked = new Map(marks.map(mark => [mark.id, mark.lookedOn]));
  const result = {ids: [], numbers: 0, dates: 0, days: 0, yours: 0, other: 0, problems: []};
  const numbers = new Set(), told = new Set();
  const wrong = problem => { const key = JSON.stringify(problem); if (!told.has(key)) { told.add(key); result.problems.push(problem); } };
  const theirs = date => fits(date, today) || typed.some(other => other.key === date.key && (!date.year || !other.year || date.year === other.year));
  let carried = [], columns = [];
  for (const raw of String(text).split("\n")) {
    // Links and phone numbers hold digits that are not violation numbers.
    const line = raw.replace(/https?:\/\/\S+/g, " ");
    if (!line.trim()) { carried = []; columns = []; continue; }
    const found = [...line.matchAll(/(?<![\d,./-])\d{7,12}(?![\d/-]|,\d)/g)].filter(hit => hit[0] !== String(buildingId) && !/(?:building|edificio)\D{0,25}$/i.test(line.slice(0, hit.index)));
    const ids = [];
    for (const {0: id} of found) {
      if (byId.has(id)) { ids.push(id); numbers.add(id); } else wrong({kind: "number", id});
    }
    if (found.length) carried = ids;
    const about = carried.map(id => byId.get(id));
    const dates = datesIn(line);
    // The first row of a table names what each column holds.
    if (line.includes("\t") && !found.length && !dates.length) columns = line.split("\t");
    for (const date of dates) {
      if (!about.length) {
        // Nothing on this line says which repair it is about.
        if (theirs(date)) result.yours++;
        else if (records.some(record => fits(date, record.claimedOn) || fits(date, record.closesOn))) result.dates++;
        else result.other++;
        continue;
      }
      const before = line.slice(0, date.at), cell = before.slice(before.lastIndexOf("\t") + 1);
      const role = roleOf(cell) ?? roleOf(columns[before.split("\t").length - 1] ?? "");
      const strict = role === "claimedOn" || role === "closesOn";
      if (strict ? about.some(record => fits(date, record[role])) : about.some(record => [record.claimedOn, record.closesOn, record.issuedOn, record.fixBy, record.statusOn].some(day => fits(date, day)))) result.dates++;
      else if (!strict && (theirs(date) || about.some(record => fits(date, looked.get(record.id))))) result.yours++;
      else wrong({kind: "date", id: about.map(record => record.id).join(", "), said: date.text, want: strict && about.length === 1 ? about[0][role] : null, day70: role === "closesOn"});
    }
    if (about.length === 1 && typeof about[0].daysLeft === "number") for (const hit of line.matchAll(LEFT)) {
      const days = Number(hit[1] ?? hit[2]);
      days === about[0].daysLeft ? result.days++ : wrong({kind: "days", id: about[0].id, said: days, want: about[0].daysLeft});
    }
  }
  result.ids = [...numbers];
  result.numbers = numbers.size;
  return result;
}

const many = (n, one) => `${n} ${n === 1 ? one : `${one}s`}`;
/** The lines the page shows under a reply. Empty when the reply holds nothing to check. */
export function replyNote({numbers, dates, days, other, problems}) {
  const lines = problems.slice(0, 4).map(({kind, id, said, want, day70}) =>
    kind === "number" ? `The reply names violation ${id}. It is not in this building’s record.`
    : kind === "days" ? `The reply says ${many(said, "day")} left for violation ${id}. The record gives ${want}.`
    : want && day70 ? `The reply says ${said} for violation ${id}. Day 70 is ${shortDate(want)}.`
    : want ? `The reply says ${said} for violation ${id}. The city’s record gives ${shortDate(want)}.`
    : `The reply says ${said} for violation ${id}. The city’s record does not have that date.`);
  if (problems.length > 4) lines.push(`${problems.length - 4} more do not match.`);
  if (problems.length) return {ok: false, title: "Don’t rely on this reply. It does not match the city’s record.", lines};
  if (!numbers) return null;
  return {ok: true, title: `Checked against the city’s record: ${dates ? `${many(numbers, "violation number")} and ${many(dates, "date")} match` : `${many(numbers, "violation number")} ${numbers === 1 ? "matches" : "match"}`}.`, lines: other ? [`${many(other, "date")} not checked, because no violation here has ${other === 1 ? "it" : "them"}.`] : []};
}
