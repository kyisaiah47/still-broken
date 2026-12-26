// Reads New York City's public housing records in the visitor's browser.
// Every read returns either {ok:true, value, at, url} or {ok:false, why, message}.
// A failed read is never turned into "no violations".

const API = "https://data.cityofnewyork.us/resource/";
const GEO = "https://geosearch.planninglabs.nyc/v2/";
export const DATASETS = {
  violations: {id: "wvxf-dwi5", title: "Housing Maintenance Code Violations", page: "https://data.cityofnewyork.us/Housing-Development/Housing-Maintenance-Code-Violations/wvxf-dwi5"},
  registrations: {id: "tesw-yqqr", title: "Multiple Dwelling Registrations", page: "https://data.cityofnewyork.us/Housing-Development/Multiple-Dwelling-Registrations/tesw-yqqr"},
  contacts: {id: "feu5-w2e2", title: "Registration Contacts", page: "https://data.cityofnewyork.us/Housing-Development/Registration-Contacts/feu5-w2e2"},
};
const FIELDS = "violationid,buildingid,registrationid,boroid,boro,housenumber,streetname,zip,apartment,story,block,lot,class,inspectiondate,originalcorrectbydate,newcorrectbydate,certifieddate,ordernumber,novid,novdescription,novissueddate,currentstatus,currentstatusdate,violationstatus,bin";
const TIMEOUT_MS = 20000;

export const digits = value => /^\d{1,12}$/.test(String(value ?? "").trim()) ? String(value).trim() : null;
const failed = (why, message) => ({ok: false, why, message});

/** Fetch JSON with a time limit and a check of the reply's shape. */
export async function readJson(url, isRight, fetcher = globalThis.fetch) {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), TIMEOUT_MS);
  try {
    const reply = await fetcher(url, {signal: stop.signal, credentials: "omit", referrerPolicy: "no-referrer"});
    if (!reply.ok) return failed("http", `The city's data service answered with error ${reply.status}.`);
    const value = await reply.json();
    if (!isRight(value)) return failed("shape", "The city's data service sent something we could not read.");
    return {ok: true, value, at: new Date().toISOString(), url};
  } catch (error) {
    return error?.name === "AbortError"
      ? failed("timeout", "The city's data service took too long to answer.")
      : failed("offline", "We could not reach the city's data service.");
  } finally {
    clearTimeout(timer);
  }
}

const query = (dataset, params) => `${API}${DATASETS[dataset].id}.json?${new URLSearchParams(params)}`;
const rows = value => Array.isArray(value) && value.every(row => row && typeof row === "object");

/** Suggest New York City addresses for what the visitor typed. */
export async function findAddresses(text, fetcher) {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
  if (clean.length < 4) return failed("input", "Type a building number and street, such as 1772 2nd Avenue.");
  if (!/\d/.test(clean)) return failed("input", "Add the building number, such as 1772 2nd Avenue.");
  const reply = await readJson(`${GEO}autocomplete?${new URLSearchParams({text: clean, size: "6"})}`, value => Array.isArray(value?.features), fetcher);
  if (!reply.ok) return reply;
  const found = [];
  for (const {properties: p = {}} of reply.value.features) {
    const pad = p.addendum?.pad ?? {};
    if (!p.housenumber || !/^\d{10}$/.test(pad.bbl ?? "")) continue;
    const place = {
      label: String(p.label ?? "").replace(/, USA$/, "").replace("B'WAY", "BROADWAY").replace(/, New York, NY$/, ", Manhattan, NY"),
      house: String(p.housenumber), street: String(p.street ?? ""), borough: String(p.borough ?? ""), zip: String(p.postalcode ?? ""),
      boroId: pad.bbl[0], block: String(Number(pad.bbl.slice(1, 6))), lot: String(Number(pad.bbl.slice(6))),
      // A number like 1000000 is the city's stand-in for "no building number".
      bin: /^[1-5]\d{6}$/.test(pad.bin ?? "") && !/^[1-5]0{6}$/.test(pad.bin) ? pad.bin : null,
    };
    const same = other => other.label === place.label || (other.bin && other.bin === place.bin && other.house === place.house);
    if (!found.some(same)) found.push(place);
  }
  // The address service guesses. Say when its building number is not the one typed.
  const typed = clean.match(/^\d+(?:-\d+)?/)?.[0].replace("-", "");
  for (const place of found) place.exact = !typed || place.house.replace("-", "") === typed;
  return {...reply, value: found};
}

/** Read every open violation at a building, and claims that closed in the last months. */
export async function readBuilding(place, {today, fetcher} = {}) {
  const [boro, block, lot] = [digits(place?.boroId), digits(place?.block), digits(place?.lot)];
  if (!boro || !block || !lot) return failed("input", "That address has no city lot number.");
  const at = `boroid='${boro}' AND block='${block}' AND lot='${lot}'`;
  const since = shift(today, -150);
  const [open, closed, registered] = await Promise.all([
    readJson(query("violations", {$select: FIELDS, $where: `${at} AND violationstatus='Open'`, $order: "violationid DESC", $limit: "5000"}), rows, fetcher),
    readJson(query("violations", {$select: FIELDS, $where: `${at} AND violationstatus='Close' AND certifieddate >= '${since}'`, $order: "violationid DESC", $limit: "2000"}), rows, fetcher),
    readJson(query("registrations", {$where: at, $limit: "50"}), rows, fetcher),
  ]);
  if (!open.ok) return open;
  const all = [...open.value, ...(closed.ok ? closed.value : [])];
  const ids = [...new Set([...all.map(row => row.buildingid), ...(registered.ok ? registered.value.map(row => row.buildingid) : [])])].filter(Boolean);
  // A lot can hold several buildings. Keep the one the address names.
  const buildingId = pickBuilding(place, all, registered.ok ? registered.value : []) ?? (ids.length === 1 ? ids[0] : null);
  const mine = row => !buildingId || row.buildingid === buildingId;
  const registration = registered.ok ? registered.value.find(row => row.buildingid === buildingId) ?? null : null;
  return {
    ok: true, at: open.at, url: open.url,
    value: {
      place, buildingId, registrationId: registration?.registrationid ?? all.find(mine)?.registrationid ?? null,
      registrationEnds: registration?.registrationenddate?.slice(0, 10) ?? null,
      known: ids.length > 0, otherBuildings: buildingId ? ids.filter(id => id !== buildingId).length : 0,
      open: open.value.filter(mine), openCapped: open.value.length === 5000,
      closed: closed.ok ? closed.value.filter(mine) : null,
      registrationRead: registered.ok,
    },
  };
}

function pickBuilding(place, violations, registrations) {
  if (place.bin) {
    const hit = violations.find(row => row.bin === place.bin) ?? registrations.find(row => row.bin === place.bin);
    if (hit) return hit.buildingid;
  }
  const house = String(place.house ?? "").toUpperCase();
  const hit = [...violations, ...registrations].find(row => String(row.housenumber ?? "").toUpperCase() === house);
  return hit?.buildingid ?? null;
}

/** Read chosen violations again, straight from the city, just before the pack is made. */
export async function readViolations(ids, fetcher) {
  const clean = [...new Set(ids.map(digits))];
  if (!clean.length || clean.includes(null) || clean.length > 60) return failed("input", "Give 1 to 60 violation numbers.");
  return readJson(query("violations", {$select: FIELDS, $where: `violationid in(${clean.join(",")})`, $limit: "60"}), rows, fetcher);
}

/** Read a building by the city's own building number, for other sites that hold one. */
export async function readByBuildingId(id, fetcher) {
  const clean = digits(id);
  if (!clean) return failed("input", "Give the city's building number, digits only.");
  return readJson(query("violations", {$select: FIELDS, $where: `buildingid=${clean} AND violationstatus='Open'`, $order: "violationid DESC", $limit: "5000"}), rows, fetcher);
}

/**
 * Count one building's certified repairs since a day, grouped by what became of them.
 * `after` is true when the city's latest status is not older than the owner's claim.
 */
export async function countOutcomes(id, {since, until}, fetcher) {
  const clean = digits(id);
  if (!clean) return failed("input", "Give the city's building number, digits only.");
  const $query = `SELECT currentstatus, violationstatus, currentstatusdate >= certifieddate AS after, count(*) AS n WHERE buildingid = ${clean} AND certifieddate BETWEEN '${since}' AND '${until}T23:59:59' GROUP BY currentstatus, violationstatus, after LIMIT 1000`;
  return readCounts($query, fetcher);
}

/** Ask the violations data for counts. Every row must hold a whole number `n`. */
export const readCounts = ($query, fetcher) => readJson(query("violations", {$query}), value => rows(value) && value.every(row => /^\d+$/.test(row.n)), fetcher);

/** Read the owner and managing agent the building registered with the city. */
export async function readOwner(registrationId, fetcher) {
  const id = digits(registrationId);
  if (!id || id === "0") return failed("input", "This building has no current registration on file.");
  const reply = await readJson(query("contacts", {registrationid: id, $limit: "50"}), rows, fetcher);
  if (!reply.ok) return reply;
  const pick = type => reply.value.find(row => row.type === type && row.businessstreetname);
  const shape = row => row && {
    role: row.type === "Agent" ? "Managing agent" : "Owner",
    // The company name when there is one. A person's name only when the city lists no company.
    name: row.corporationname || [row.firstname, row.lastname].filter(Boolean).join(" "),
    address: [[row.businesshousenumber, row.businessstreetname, row.businessapartment].filter(Boolean).join(" "), [row.businesscity, row.businessstate, row.businesszip].filter(Boolean).join(" ")].filter(Boolean),
  };
  return {...reply, value: [shape(pick("Agent")), shape(pick("CorporateOwner") ?? pick("IndividualOwner"))].filter(Boolean)};
}

/** Move a YYYY-MM-DD date by whole days, without time zones getting in the way. */
export function shift(day, count) {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}
