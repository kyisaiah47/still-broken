// Two city-wide counts, asked of the city's data in the visitor's browser.
// Lead paint and mold orders are left out: those do not close just because time passes.
import {readCounts, shift} from "./city-records.js";
import {WINDOW_DAYS, cityDate, daysBetween} from "./rules.js";

const NO_CLOCK = "610 611 612 613 614 616 617 618 619 620 621 622 623 624 625 626 627 628 550 850".split(" ");
/** The statuses rules.js reads as a live claim. A test compares the two. */
export const LIVE = ["CIV14 MAILED", "NOV CERTIFIED ON TIME", "NOV CERTIFIED LATE", "FIRST NO ACCESS TO RE- INSPECT VIOLATION", "SECOND NO ACCESS TO RE-INSPECT VIOLATION", "VIOLATION WILL BE REINSPECTED"];
const list = items => items.map(item => `'${item}'`).join(", ");
const dated = value => value.map(row => ({...row, day: cityDate(row.certifieddate), n: Number(row.n)})).filter(row => row.day);

/** Repairs waiting on the owner's word today, and those that reach day 70 within a week. */
export async function countWaiting(today, fetcher) {
  const $query = `SELECT certifieddate, count(*) AS n WHERE violationstatus = 'Open' AND certifieddate BETWEEN '${shift(today, -WINDOW_DAYS)}' AND '${today}T23:59:59' AND currentstatus in(${list(LIVE)}) AND ordernumber NOT IN(${list(NO_CLOCK)}) GROUP BY certifieddate LIMIT 1000`;
  const reply = await readCounts($query, fetcher);
  if (!reply.ok) return reply;
  const sum = rows => rows.reduce((total, row) => total + row.n, 0);
  const all = dated(reply.value).map(row => ({...row, left: daysBetween(today, shift(row.day, WINDOW_DAYS))})).filter(row => row.left >= 0 && row.left <= WINDOW_DAYS);
  // An empty reply means the data is late or broken. It is never shown as zero.
  if (!sum(all)) return {ok: false, why: "shape", message: "The city's data service sent no claims."};
  return {...reply, value: {waiting: sum(all), week: sum(all.filter(row => row.left <= 7))}};
}

/** For claims 40 to 99 days old: what share has the city closed? In groups of 5 days. */
export async function closedByAge(today, fetcher) {
  const $query = `SELECT certifieddate, violationstatus, count(*) AS n WHERE certifieddate BETWEEN '${shift(today, -99)}' AND '${shift(today, -40)}T23:59:59' AND ordernumber NOT IN(${list(NO_CLOCK)}) GROUP BY certifieddate, violationstatus LIMIT 1000`;
  const reply = await readCounts($query, fetcher);
  if (!reply.ok) return reply;
  const groups = Array.from({length: 12}, (_, index) => ({from: 40 + index * 5, to: 44 + index * 5, closed: 0, all: 0}));
  for (const row of dated(reply.value)) {
    const group = groups[Math.floor((daysBetween(row.day, today) - 40) / 5)];
    if (!group) continue;
    group.all += row.n;
    if (row.violationstatus === "Close") group.closed += row.n;
  }
  if (groups.some(group => !group.all)) return {ok: false, why: "shape", message: "The city's data has gaps for these days."};
  return {...reply, value: groups.map(group => ({...group, share: Math.round(100 * group.closed / group.all)}))};
}
