// The page. Buttons and the assistant's actions both go through `page`.
import {findAddresses, readBuilding, readOwner, readViolations, shift} from "./lib/city-records.js";
import {closedByAge, countWaiting} from "./lib/city-count.js";
import {checkReply, replyNote} from "./lib/check-reply.js";
import {cliff} from "./cliff.js";
import {pictureOf} from "./pictures.js";
import {CHECKED, CITY_PHONE, OFFICES, RULES, SOURCES, sourceOf} from "./lib/facts.js";
import {WINDOW_DAYS, checkMarks, cityDate, cleanUnit, longDate, readCase, readRecord, shortDate, todayInNewYork} from "./lib/rules.js";
import {watchlistNote} from "./lib/services.js";
import {addressLine, buildPack, changesSince, checkPack} from "./lib/pack.js";
import {inSpanish, keepEnglish, say, setSpanish} from "./spanish.js";

export const SAMPLES = [
  {address: "490 East 189 Street, Bronx", unit: "28"},
  {address: "1772 2 Avenue, Manhattan", unit: "2"},
  {address: "691 Linden Boulevard, Brooklyn", unit: "4A"},
];
const HELPERS = {tenant_records: "{{RECORDS}}/", housing_code: "{{CODE}}/", tenant_forms: "{{FORMS}}/"};
const KEEP = "still-broken:case";
const state = {building: null, readAt: null, unit: "", list: null, marks: new Map(), pack: null, held: [], practice: false, savedCopy: null, busy: false, access: false};
const $ = selector => document.querySelector(selector);
const inBrowser = typeof document !== "undefined";

function h(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  const words = props.translate === "no" ? text => text : say;
  for (let [name, value] of Object.entries(props)) {
    if (value === null || value === undefined || value === false) continue;
    if (["aria-label", "placeholder", "alt", "data-label"].includes(name)) value = words(value);
    if (name.startsWith("on")) node.addEventListener(name.slice(2), value);
    else if (name in node && !["list", "form"].includes(name) && typeof value !== "string") node[name] = value;
    else node.setAttribute(name === "className" ? "class" : name, value === true ? "" : value);
  }
  node.append(...kids.flat(Infinity).filter(kid => kid !== null && kid !== undefined && kid !== false).map(kid => typeof kid === "string" ? words(kid) : kid));
  return node;
}
const ring = () => {
  const box = document.createElement("span");
  box.innerHTML = '<svg class="ring" viewBox="2 2 30 20" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M17 3C8 2 2 7 3 13c1 6 9 9 17 8 8-1 13-6 11-12C29 4 22 2 13 4"/></svg>';
  return box.firstChild;
};
const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const where = record => [record.place === "shared" ? "Shared area" : `Apt ${record.unit}`, record.place === "shared" && /[1-9]/.test(record.floor ?? "") && `floor ${parseInt(record.floor, 10)}`, record.room].filter(Boolean).join(", ");
const brief = day => shortDate(day).replace(/, \d{4}$/, day.slice(0, 4) === todayInNewYork().slice(0, 4) || Math.abs(Date.parse(day) - Date.now()) < 120 * 864e5 ? "" : "$&");
const clock = at => new Date(at).toLocaleString("en-US", {timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit"});
const seenText = mark => [...(mark.chips ?? []), mark.text?.trim()].filter(Boolean).join(". ").replace(/\.+$/, "");
const visible = () => state.list ? state.list.records.filter(record => record.place !== "other") : [];
const hidden = () => state.list ? state.list.records.filter(record => record.place === "other") : [];

/** What the assistant may read: the open case, without photos. */
function getState() {
  const today = todayInNewYork();
  if (!state.building) return {ok: true, today, building: null, partner_links: HELPERS, note: "No building is open. Ask for the address and apartment, then open it."};
  const shown = visible();
  const violations = shown.filter(record => record.kind !== "closed").slice(0, 60).map(record => ({
    violation: record.id, class: record.class, problem: record.topic.name, where: where(record), city_words: record.plain.slice(0, 260), status: record.kind,
    can_challenge: Boolean(record.canDispute), owner_claimed_fixed_on: record.claimedOn, can_close_on_or_about: record.closesOn ?? null, days_left: record.daysLeft ?? null, city_visit: record.visit ?? "none on record", meaning: record.why,
    marked_not_fixed: state.marks.has(record.id),
  }));
  return {
    ok: true, today, example_building: state.practice,
    building: {address: addressLine(state.building.place), building_number: state.building.buildingId, apartment: state.unit || null, borough: state.building.place.borough},
    read_at: state.readAt, violations, not_listed: Math.max(0, shown.filter(record => record.kind !== "closed").length - violations.length), in_other_apartments: hidden().length,
    marked: [...state.marks.values()].map(mark => ({violation: mark.id, seen: seenText(mark), last_looked: mark.lookedOn})),
    challenge_ready: Boolean(state.pack), rule: {text: RULES.seventy.text, cite: RULES.seventy.cite, source: sourceOf("law").url, read_on: CHECKED}, partner_links: HELPERS,
  };
}

function show(place, building, readAt, unit, extra = {}) {
  Object.assign(state, {building, readAt, unit: cleanUnit(unit) ?? "", marks: new Map(), pack: null, held: [], savedCopy: null, practice: false, access: false, ...extra});
  state.list = readCase(building, {today: todayInNewYork(), unit: state.unit});
  if (inBrowser) { renderCase(); renderPack(); }
}

async function openPlace(place, unit, extra) {
  const read = await readBuilding(place, {today: todayInNewYork()});
  if (!read.ok) return {ok: false, reason: read.message, why: read.why};
  show(place, read.value, read.at, unit, extra);
  return getState();
}

/** Find an address and open it when there is one clear match. */
async function openBuilding({address, apartment = ""}, extra) {
  const found = await findAddresses(address);
  if (!found.ok) return {ok: false, reason: found.message, field: "address", why: found.why};
  const exact = found.value.filter(place => place.exact);
  if (exact.length === 1) return openPlace(exact[0], apartment, extra);
  if (!found.value.length) return {ok: false, field: "address", reason: "We found no New York City address like that. Check the number and add the borough."};
  const choices = (exact.length ? exact : found.value).slice(0, 6);
  return {ok: false, field: "address", choices, reason: exact.length ? "That address is in more than one place. Which one is yours?" : "We could not find that building number. Is it one of these?", options: choices.map(place => place.label)};
}

/** Check the assistant's proposed marks. The dialog shows the result before anything changes. */
function checkProposal({repairs}) {
  if (!state.building) return {ok: false, reason: "Open a building first."};
  const today = todayInNewYork(), marks = [];
  for (const {violation, seen, last_looked} of repairs) {
    const record = state.list.records.find(item => item.id === String(violation));
    if (!record || record.place === "other") return {ok: false, field: "violation", reason: `Violation ${violation} is not on this page's list. Read the case again and use a number from it.`};
    if (!record.canDispute) return {ok: false, field: "violation", reason: `Violation ${violation} has no open repair claim to challenge. ${record.why}`};
    const looked = cityDate(last_looked);
    if (!looked || looked > today) return {ok: false, field: "last_looked", reason: "Ask which day the visitor last looked. It cannot be in the future."};
    if (looked < record.claimedOn) return {ok: false, field: "last_looked", reason: `The visitor looked on ${shortDate(looked)}, before the owner's claim of ${shortDate(record.claimedOn)}. They need to look again first.`};
    if (!seen.trim()) return {ok: false, field: "seen", reason: "Ask what the visitor sees now."};
    marks.push({record, mark: {id: record.id, chips: [], text: seen.trim(), lookedOn: looked, photos: state.marks.get(record.id)?.photos ?? []}});
  }
  return {ok: true, marks};
}
function markRepairs(input) {
  const checked = checkProposal(input);
  if (!checked.ok) return checked;
  for (const {mark} of checked.marks) state.marks.set(mark.id, mark);
  state.pack = null;
  if (inBrowser) { renderCase(); renderPack(); }
  return {ok: true, marked: checked.marks.map(({record, mark}) => ({violation: record.id, problem: record.topic.name, seen: mark.text, last_looked: mark.lookedOn})), next: "Nothing is sent. The visitor presses \"Make my challenge\" on the page to check these against the city and get the papers."};
}

/** Read the circled violations again, check each one, write the papers, and read them back. */
async function makePack() {
  const marks = [...state.marks.values()].map(mark => ({...mark, seen: seenText(mark)}));
  if (!marks.length) return {ok: false, reason: "Circle at least one repair first."};
  let rows, readAt;
  if (state.savedCopy) [rows, readAt] = [state.savedCopy.rows, state.readAt];
  else {
    const fresh = await readViolations(marks.map(mark => mark.id));
    if (!fresh.ok) return {ok: false, reason: `${fresh.message} We need a fresh copy to check your marks, so no papers were made. Your marks are still here.`};
    [rows, readAt] = [fresh.value, fresh.at];
  }
  const today = todayInNewYork();
  const {ready, held} = checkMarks(marks, rows, {buildingId: state.building.buildingId, unit: state.unit, today});
  state.held = held;
  state.pack = null;
  if (!ready.length) return {ok: false, held, reason: "None of your marks can go on a challenge yet. Each one says why."};
  const owner = state.practice ? {ok: false} : await readOwner(state.building.registrationId);
  const pack = buildPack({building: state.building, unit: state.unit, ready, example: state.practice, access: state.access, owners: owner.ok ? owner.value : [], today, readAt});
  const check = checkPack(pack, rows);
  if (!check.ok) return {ok: false, reason: `The papers did not match the city's record, so we did not show them. ${check.problems.join(" ")}`};
  state.pack = {...pack, check};
  return {ok: true};
}

export const page = {getState, openBuilding, checkProposal, markRepairs, makePack, replyCheck, state};

/** Compare a finished AI reply with the open case. Null when it names no violation, or no building is open. */
function replyCheck(text, said = "") {
  if (!state.list) return null;
  const {records} = state.list, result = checkReply(text, {records, buildingId: state.building.buildingId, marks: [...state.marks.values()], today: todayInNewYork(), said});
  const note = replyNote(result);
  return note && {...note, records: result.ids.map(id => records.find(record => record.id === id))};
}

// ---------- Everything below draws the page ----------

/** The note under an AI reply: what matched or did not, and the record's own dates. */
export function drawReplyCheck({ok, title, lines, records}) {
  return h("div", {className: `reply-check${ok ? "" : " bad"}`, role: ok ? undefined : "alert"}, h("p", {}, h("strong", {}, title)), lines.map(text => h("p", {}, text)),
    records.length > 0 && h("details", {}, h("summary", {}, "What the record says"), h("ul", {}, records.map(record => h("li", {}, record.place === "other" ? h("b", {}, record.id) : h("a", {href: `#v-${record.id}`}, record.id), ", ", h("span", {}, record.topic.name), ". ", h("span", {}, record.claimedOn ? `Owner certified it ${shortDate(record.claimedOn)}` : "The owner has not claimed a repair"), ". ", record.closesOn && record.canDispute && h("span", {}, `Can close about ${shortDate(record.closesOn)}`), record.closesOn && record.canDispute && ".")))),
    h("p", {className: "small"}, "The page checks violation numbers, dates and days left. It does not check the rest of the reply."));
}

/** How soon the city can close it: red for the last 10 days, yellow for the last 30. */
const tone = ({daysLeft}) => daysLeft === null || daysLeft === undefined ? "none" : daysLeft < 0 ? "past" : daysLeft <= 10 ? "soon" : daysLeft <= 30 ? "next" : "later";
function rail(record) {
  if (record.daysLeft === null || record.daysLeft === undefined) return h("p", {className: "days words"}, "No 70-day limit");
  const gone = Math.min(WINDOW_DAYS, Math.max(0, WINDOW_DAYS - record.daysLeft));
  const label = record.daysLeft < 0 ? "Day 70 has passed" : record.daysLeft === 0 ? "Last day today" : null;
  return [label ? h("p", {className: "days words"}, label) : h("p", {className: "days"}, h("b", {}, String(record.daysLeft)), h("span", {}, record.daysLeft === 1 ? " day left" : " days left")),
    h("div", {className: "rail", "aria-hidden": "true"}, h("i", {style: `width:${gone / WINDOW_DAYS * 100}%`})), h("p", {}, record.daysLeft < 0 ? `Was about ${brief(record.closesOn)}` : `Can close about ${brief(record.closesOn)}`)];
}

function markPanel(record) {
  const mark = state.marks.get(record.id), id = record.id, today = todayInNewYork();
  const touched = () => { if (state.pack) { state.pack = null; renderPack(); } state.held = state.held.filter(item => item.id !== id); document.querySelector(`#held-${id}`)?.remove(); renderBar(); };
  const lastDay = [...state.marks.values()].filter(other => other.id !== id && other.lookedOn).at(-1)?.lookedOn;
  const day = h("input", {type: "date", id: `day-${id}`, min: record.claimedOn, max: today, onchange: event => { mark.lookedOn = event.target.value; touched(); }});
  day.value = mark.lookedOn ?? "";
  const setDay = value => () => { mark.lookedOn = day.value = value; touched(); };
  const note = h("input", {id: `see-${id}`, maxlength: "240", autocomplete: "off", placeholder: "Add details, such as when and where", oninput: event => { mark.text = event.target.value; touched(); }});
  note.value = mark.text ?? "";
  const photos = h("div", {className: "photos"});
  const drawPhotos = () => photos.replaceChildren(...mark.photos.map((photo, index) => h("span", {}, h("img", {src: photo, alt: `Your photo ${index + 1} of ${record.topic.name}`}), h("button", {type: "button", "aria-label": `Remove photo ${index + 1}`, onclick: () => { mark.photos.splice(index, 1); touched(); drawPhotos(); }}, "Remove"))));
  drawPhotos();
  const photoMessage = h("span", {role: "status", className: "small"});
  return h("div", {className: "mark"},
    state.held.find(item => item.id === id) && h("p", {className: "held", id: `held-${id}`}, h("strong", {}, "Left out. "), state.held.find(item => item.id === id).why),
    h("fieldset", {}, h("legend", {}, "What do you see now?"), h("div", {className: "chips"}, record.topic.see.map(text => h("label", {}, h("input", {type: "checkbox", checked: mark.chips.includes(text), onchange: event => { mark.chips = event.target.checked ? [...mark.chips, text] : mark.chips.filter(item => item !== text); touched(); }}), h("span", {}, text)))),
      h("label", {className: "hide", for: `see-${id}`}, "Details in your own words"), note),
    h("div", {className: "looked"}, h("label", {for: `day-${id}`}, "When did you last look?"), day,
      h("button", {type: "button", className: "quiet", onclick: setDay(today)}, "Today"),
      lastDay && lastDay !== today && lastDay >= record.claimedOn && h("button", {type: "button", className: "quiet", onclick: setDay(lastDay)}, `${shortDate(lastDay)}, like the last one`)),
    h("div", {className: "photo"}, h("label", {for: `photo-${id}`}, "Photo, if you have one"), h("input", {type: "file", id: `photo-${id}`, accept: "image/*", multiple: true, onchange: async event => {
      for (const file of [...event.target.files].slice(0, 3 - mark.photos.length)) { try { mark.photos.push(await cleanPhoto(file)); } catch { photoMessage.textContent = say("That file is not a photo this browser can open."); } }
      event.target.value = ""; touched(); drawPhotos();
    }}), h("span", {className: "small"}, record.topic.shoot ? `${record.topic.shoot} ` : "", "Up to 3. They stay on this device, and location data is removed."), photoMessage), photos);
}

/** Reads the words next to the button aloud, with a voice stored on this device. A second tap stops it. */
function listen(name, words) {
  if (typeof speechSynthesis === "undefined") return null;
  const start = ["Read aloud", `Read aloud: ${name}`], show = ([text, label]) => { button.textContent = say(text); button.setAttribute("aria-label", say(label)); };
  const button = h("button", {type: "button", className: "listen", onclick: async () => {
    const playing = button.dataset.on === "1", lang = inSpanish() ? "es" : "en";
    speechSynthesis.cancel(); document.querySelectorAll(".listen[data-on]").forEach(other => other.dispatchEvent(new Event("quiet")));
    if (playing) return;
    // Some browsers load their voices only after the first question.
    if (!speechSynthesis.getVoices().length) await new Promise(done => { speechSynthesis.addEventListener("voiceschanged", done, {once: true}); setTimeout(done, 1500); });
    const voices = speechSynthesis.getVoices().filter(voice => voice.localService && voice.lang.toLowerCase().startsWith(lang));
    const voice = voices.find(item => item.default) ?? voices.find(item => /-(us|mx)$/i.test(item.lang)) ?? voices[0];
    if (!voice) { show(["This device has no voice for this", `Read aloud: ${name}`]); return; }
    const speech = Object.assign(new SpeechSynthesisUtterance(words(button)), {voice, lang: voice.lang, rate: .95});
    speech.onend = speech.onerror = () => button.dispatchEvent(new Event("quiet"));
    button.dataset.on = "1"; show(["Stop reading", `Stop reading: ${name}`]);
    speechSynthesis.speak(speech);
  }});
  button.addEventListener("quiet", () => { delete button.dataset.on; show(start); });
  show(start);
  return button;
}
const aloud = nodes => [...nodes].map(node => node.textContent.trim().replace(/ · /g, ", ").replace(/[.]?$/, ".")).join(" ");

/** Redraw a photo at a smaller size. The new copy has no location or camera data. */
async function cleanPhoto(file) {
  const picture = await createImageBitmap(file), scale = Math.min(1, 1400 / Math.max(picture.width, picture.height));
  const canvas = h("canvas", {width: Math.round(picture.width * scale), height: Math.round(picture.height * scale)});
  canvas.getContext("2d").drawImage(picture, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", .82);
}

function line(record) {
  const marked = state.marks.has(record.id);
  const item = h("li", {className: `line${marked ? " marked" : ""}`, id: `v-${record.id}`},
    h("div", {className: "circle"}, h("button", {type: "button", className: "no", "aria-pressed": String(marked), "aria-label": `${marked ? "Remove the circle from" : "Circle"} violation ${record.id}, ${record.topic.name}`, onclick: () => toggle(record)}, h("img", {src: pictureOf(record.topic), alt: "", width: 440, height: 440}), h("span", {className: "id"}, record.id), ring()), h("span", {className: "hint"}, marked ? "Not fixed" : "Tap to circle")),
    h("div", {className: "what"}, h("h3", {}, record.topic.name), h("p", {className: "small"}, [where(record), record.class && `class ${record.class}`].filter(Boolean).join(" · ")), record.topic.look && h("p", {}, record.topic.look), h("details", {open: !matchMedia("(max-width:640px)").matches && (["repair", "other", "nuisance"].includes(record.topic.key) || visible().filter(other => other.kind === "claimed" && other.topic.name === record.topic.name).length > 1)}, h("summary", {}, "The city’s exact words"), h("p", {className: "city", lang: "en", translate: "no"}, record.plain)), listen(record.topic.name, button => aloud(button.closest(".line").querySelectorAll(".what > h3, .what > p, .when > p")))),
    h("div", {className: `when ${tone(record)}`}, rail(record), h("p", {}, `Owner certified it ${brief(record.claimedOn)}`), record.visit && h("p", {className: "visit"}, record.visit === "missed" ? "An inspector came and could not get in. That does not stop the clock." : "The city plans to check it. That does not stop the clock."), record.late && h("p", {}, "Filed late, so it may stay open longer."), (record.special === "lead" || record.special === "mold") && h("p", {}, "It still helps to tell the city.")));
  if (marked) item.append(markPanel(record));
  return item;
}

function toggle(record) {
  if (state.marks.has(record.id)) state.marks.delete(record.id);
  else state.marks.set(record.id, {id: record.id, chips: [], text: "", lookedOn: null, photos: []});
  state.pack = null;
  state.held = state.held.filter(item => item.id !== record.id);
  const next = line(record);
  $(`#v-${record.id}`).replaceWith(next);
  next.querySelector(".no").focus();
  renderBar(); renderPack();
}

const GROUPS = {
  found: ["An inspector found these still not fixed", "The owner has not claimed a repair, so there is nothing to challenge. Report it again to 311, or ask Housing Court about an HP case.", null],
  visit: ["The city did not finish checking these", "A visit was planned or missed long ago, or the owner has made no claim. Call to set a new one.", "phone"],
  rejected: ["The city already turned down the owner’s claim", "These stay open. If they are still broken, you can report them again to 311 or ask Housing Court about an HP case.", null],
  overdue: ["Past the fix-by date, with no accepted repair", "There is no claim to challenge here. Report it again to 311, or ask Housing Court about an HP case.", null],
  open: ["Open, and the owner still has time", "Nothing to challenge yet. Come back if the owner says it is done.", null],
  unknown: ["The city’s record is not clear", "Ask the city about these before you act.", "phone"],
  closed: ["Closed in the last 5 months", "A challenge no longer fits. If it is still broken, report it to 311 as a new problem.", null],
};

function group(kind) {
  const list = visible().filter(record => record.kind === kind);
  if (!list.length) return null;
  const [title, text, call] = GROUPS[kind];
  const row = record => h("li", {}, h("span", {className: "city"}, record.id), h("span", {}, h("strong", {}, record.topic.name), ", ", where(record), h("small", {}, record.why)));
  const items = h("ul", {}, list.slice(0, 15).map(row));
  const more = list.length > 15 && h("button", {type: "button", className: "quiet", onclick: event => { items.append(...list.slice(15).map(row)); event.target.remove(); }}, `Show ${list.length - 15} more`);
  return h("details", {className: "group"}, h("summary", {}, h("span", {}, title), h("b", {}, String(list.length))), h("p", {}, text, call && ` Call ${CITY_PHONE.number}.`), items, more);
}

function renderCase() {
  const box = $("#case"), {building} = state, claims = visible().filter(record => record.kind === "claimed"), others = hidden().filter(record => record.kind === "claimed").length;
  const first = claims.find(record => record.daysLeft !== null && record.daysLeft >= 0), passed = claims.filter(record => record.daysLeft < 0 && record.daysLeft !== null).length;
  const unitName = state.unit ? `apartment ${state.unit} and the shared areas` : "the shared areas";
  let title, text;
  if (!building.known) [title, text] = ["The city’s housing records don’t list this building", "That can happen with one and two family homes and new buildings. It is not proof that nothing is wrong. If something is broken, call 311."];
  else if (!building.buildingId) [title, text] = ["This lot holds more than one building", "The city’s records don’t say which one is yours, so we can’t show a list we trust. Look it up on HPD Online or call 311."];
  else if (!claims.length) [title, text] = [`No repair claims are waiting in ${unitName}`, "So there is nothing to challenge today. The city’s other records for you are below."];
  else [title, text] = [`${count(claims.length, "repair")} the owner says ${claims.length === 1 ? "is" : "are"} done`, `In ${unitName}. ${first ? `The first can close about ${longDate(first.closesOn)}, ${first.daysLeft === 0 ? "today" : `${count(first.daysLeft, "day")} from now`}.` : ""}${passed ? ` ${count(passed, "claim")} ${passed === 1 ? "is" : "are"} past day 70 but still open.` : ""} Go and look at each one. Circle the number if it is not fixed.`];
  const unlisted = state.unit && !state.list.units.includes(state.unit);
  const unitAsk = (!state.unit || unlisted) && hidden().length ? h("form", {className: "ask-unit", onsubmit: event => { event.preventDefault(); const value = event.target.elements.own.value; if (!cleanUnit(value)) return; $("#unit").value = value; state.unit = cleanUnit(value); state.list = readCase(state.building, {today: todayInNewYork(), unit: state.unit}); renderCase(); $("#case-title").focus(); }}, h("label", {for: "own"}, unlisted ? `The city has no recent records for apartment ${state.unit}. It may write yours another way, such as 2A for A2. Try it here.` : `${count(others, "more claim")} and ${count(hidden().length - others, "other record")} are inside apartments. Which one is yours?`), h("input", {id: "own", name: "own", maxlength: "12", autocomplete: "off"}), h("button", {}, "Show mine")) : null;
  const watch = building.buildingId ? watchlistNote(building.buildingId, todayInNewYork()) : null;
  const helper = `{{RECORDS}}/?building=${building.buildingId}`;
  box.replaceChildren(h("div", {className: "wrap"}, [
    state.practice && h("p", {className: "practice"}, h("strong", {}, "Example building. "), state.savedCopy ? `This is a saved copy of the city’s records from ${longDate(state.savedCopy.on)}. ` : "These are its real city records. ", "Try everything, but don’t send a challenge for a home that isn’t yours."),
    h("div", {className: "case-head"}, h("p", {className: "case-address"}, h("span", {translate: "no"}, addressLine(building.place, state.unit)), building.buildingId && ` · city building number ${building.buildingId}`), h("h2", {id: "case-title", tabIndex: -1}, title), h("p", {}, text)),
    watch?.listed && h("p", {className: "watch"}, watch.text, " ", h("a", {href: SOURCES.watchlist.url}, "Read about the list")),
    building.buildingId && h("p", {className: "track"}, h("a", {href: helper}, "How did this owner’s other claims turn out?"), " Counted from the city’s records on our partner site, Tenant Records."),
    unitAsk,
    claims.length ? h("ol", {className: "lines"}, claims.map(line)) : null,
    claims.length ? h("div", {id: "access", className: "access"}) : null,
    claims.length ? h("div", {className: "makebar", id: "makebar"}) : null,
    building.known && building.buildingId ? h("div", {className: "groups"}, ["rejected", "found", "overdue", "open", "visit", "unknown", "closed"].map(group)) : null,
    h("p", {className: "source"}, `Read from `, h("a", {href: SOURCES.data.url, translate: "no"}, "NYC Open Data"), ` ${clock(state.readAt)}. The city updates it daily. The record shows what the owner claimed. It cannot show if the repair was really made, so only someone who looks can say.`,
      state.unit && hidden().length ? ` ${count(hidden().length, "record")} in other apartments ${hidden().length === 1 ? "is" : "are"} not shown.` : "",
      building.otherBuildings ? ` This lot has ${count(building.otherBuildings, "other building")}. We left ${building.otherBuildings === 1 ? "it" : "them"} out.` : "",
      building.closed === null ? " We could not read recently closed records just now." : "", building.openCapped ? " This building has more than 5,000 open records, so the list may be incomplete." : ""),
  ]));
  box.hidden = false;
  renderBar();
}

function renderBar(message = "") {
  const bar = $("#makebar");
  if (!bar) return;
  const n = state.marks.size;
  bar.classList.toggle("on", n > 0);
  $("#access").hidden = n === 0;
  if (n && !$("#access input")) $("#access").replaceChildren(h("label", {}, h("input", {type: "checkbox", checked: state.access, onchange: event => { state.access = event.target.checked; if (state.pack) { state.pack = null; renderPack(); } }}), h("span", {}, "I can let an inspector in")));
  bar.replaceChildren(...[h("p", {role: "status"}, message || (n ? `${count(n, "repair")} circled` : "Nothing circled yet")), h("button", {type: "button", className: "main", disabled: n === 0 || state.busy, onclick: press}, state.busy ? "Checking with the city…" : "Make my challenge")].filter(Boolean));
}

async function press() {
  state.busy = true; renderBar();
  let result;
  try { result = await makePack(); } catch (error) { console.error(error); result = {ok: false, reason: "Something went wrong while making the papers. Your marks are still here. Try again."}; }
  state.busy = false;
  const held = state.held;
  if (held.length) for (const {id} of held) { const record = state.list.records.find(item => item.id === id); if (record && $(`#v-${id}`)) $(`#v-${id}`).replaceWith(line(record)); }
  renderBar(result.ok ? "" : result.reason); renderPack();
  if (result.ok) { $("#pack-title").focus({preventScroll: true}); $("#pack").scrollIntoView(); }
  else if (held.length) { const target = $(`#held-${held[0].id}`); target.tabIndex = -1; target.focus(); }
}

async function copy(text, button) {
  const old = button.textContent;
  try { await navigator.clipboard.writeText(text); button.textContent = say("Copied"); } catch { button.textContent = say("Select the text and copy it"); }
  setTimeout(() => { button.textContent = old; }, 2500);
}
const copyButton = (text, label) => h("button", {type: "button", className: "quiet", onclick: event => copy(text, event.target)}, label);
const sign = labels => h("div", {className: "sign"}, labels.map(label => h("span", {}, label)));

function renderPack() {
  const box = $("#pack"), {pack} = state;
  if (!pack) { box.hidden = true; box.replaceChildren(); return; }
  const {office} = pack, stamp = () => state.practice ? h("p", {className: "stamp"}, "Example. Do not send.") : null;
  const or = office.places.map(lines => lines.join(", ")).join(", or "), places = inSpanish() ? or.replace(", or ", ", o ").replaceAll("phone", "teléfono") : or;
  const table = keepEnglish(() => h("table", {}, h("thead", {}, h("tr", {}, ["Violation", "Class", "Problem and place", "Owner certified", "What I see, and when I looked"].map(text => h("th", {scope: "col"}, text)))),
    h("tbody", {}, pack.items.map(({record, seen, lookedOn}) => h("tr", {}, h("td", {}, h("span", {className: "no ringed"}, record.id, ring())), h("td", {"data-label": "Class"}, record.class ?? ""), h("td", {}, record.topic.name, h("small", {}, where(record))), h("td", {"data-label": "Owner certified"}, shortDate(record.claimedOn)), h("td", {"data-label": "What I see"}, seen, h("small", {}, `Looked ${shortDate(lookedOn)}`)))))));
  const photos = keepEnglish(() => pack.items.flatMap(({record, photos: list = []}) => list.map((photo, index) => h("figure", {}, h("img", {src: photo, alt: `Photo ${index + 1} for violation ${record.id}`}), h("figcaption", {}, `Violation ${record.id}, ${record.topic.name}, photo ${index + 1}`)))));
  const mail = pack.email.to && !state.practice ? keepEnglish(() => h("a", {className: "main", href: `mailto:${pack.email.to}?subject=${encodeURIComponent(pack.email.subject)}&body=${encodeURIComponent(pack.email.body)}`}, "Open in my email")) : null;
  box.replaceChildren(h("div", {className: "wrap"},
    h("div", {className: "pack-head"}, h("h2", {id: "pack-title", tabIndex: -1}, `Your challenge is ready: ${count(pack.items.length, "repair")}`),
      h("p", {}, `Checked against the city’s record ${state.savedCopy ? "saved" : "read"} ${clock(pack.readAt)}. ${count(pack.check.compared, "number")} and every date match.${state.held.length ? ` ${count(state.held.length, "mark")} left out, with the reason above.` : ""} Nothing has been sent.`),
      h("div", {className: "actions"}, h("button", {type: "button", className: "main", onclick: () => print()}, "Print or save as PDF"), h("button", {type: "button", onclick: () => save(pack)}, "Add the dates to my calendar"))),
    inSpanish() && h("p", {className: "gloss", lang: "es", translate: "no"}, "La copia para la ciudad, el correo y la carta están en inglés, para que la ciudad y el dueño los lean. Dicen esto: “Las reparaciones de esta lista no se hicieron. Reclamo la certificación del dueño y pido otra inspección.” Lo que usted escribió sale tal como lo escribió. Los botones que tocó salen en inglés."),
    h("div", {className: "sheets"},
      keepEnglish(() => h("article", {className: "sheet", lang: "en"}, h("p", {className: "tab"}, "City copy"), stamp(), h("h3", {}, "Tenant challenge: repairs not made"), h("p", {className: "small"}, "This is not the city’s own form. If you got form CIV-14 in the mail, circle these same numbers on it too."),
        h("dl", {className: "boxes"}, [["To", `HPD Code Enforcement, ${office.borough}`], ["Address", pack.where], ["Building no.", pack.buildingId], ["Date", shortDate(pack.madeOn)]].map(([label, value]) => h("div", {}, h("dt", {}, label), h("dd", {}, value)))),
        table, h("p", {}, `The violations circled above have not been corrected. I challenge the owner’s certification and ask for a reinspection.${pack.access ? " I can let the inspector in." : ""}`), sign(["Name", "Phone", "Signature", "Date signed"]), photos.length ? h("div", {className: "evidence"}, h("h4", {}, "Photos"), photos) : null)),
      h("div", {className: "side"}, h("article", {className: "sheet yours"}, h("p", {className: "tab"}, "Your copy"), stamp(), h("h3", {}, "What to do, in order"), listen("What to do, in order", button => aloud(button.closest(".sheet").querySelectorAll(".todo > li"))),
        h("ol", {className: "todo"}, pack.steps.map(step => h("li", {}, h("strong", {}, step.title), step.when && h("time", {datetime: step.when}, shortDate(step.when)), h("p", {}, step.text)))),
        h("h4", {}, "Where it goes"), h("p", {}, `Challenge line ${CITY_PHONE.number}. ${office.borough} office ${office.phone}, ${places}. ${pack.email.toNote}`),
        h("h4", {}, "What to say on the phone"), keepEnglish(() => h("p", {className: "script", lang: "en"}, pack.phone)), inSpanish() && h("p", {className: "script small"}, pack.phone), h("h4", {}, "Write down"), sign(["Date called", "Who answered", "Inspection date"])),
        h("img", {className: "pack-picture", src: "./img/mailing.webp", alt: "", loading: "lazy"})),
      h("div", {className: "side"}, keepEnglish(() => h("article", {className: "sheet mail", lang: "en"}, h("p", {className: "tab"}, "Email to the city"), stamp(), h("p", {className: "small"}, `To: ${pack.email.to ?? "the address on your notice"}`), h("p", {}, h("strong", {}, pack.email.subject)), h("pre", {}, pack.email.body), h("div", {className: "actions"}, mail, copyButton(pack.email.body, "Copy the email")))),
      keepEnglish(() => h("article", {className: "sheet letter", lang: "en"}, h("p", {className: "tab"}, "Letter to the owner"), stamp(), state.practice ? h("p", {className: "small"}, "For your own home, this is filled from the building’s city registration.") : pack.owner.to.length ? h("p", {className: "small"}, "Names and addresses from the building’s city registration.") : h("p", {className: "small"}, "We could not read the owner’s registered address. Use the one on your lease or rent bill."), h("pre", {}, pack.owner.body), h("div", {className: "actions"}, copyButton(pack.owner.body, "Copy the letter")))))),
    keepBox(), h("p", {className: "source"}, "Rules: ", h("a", {href: SOURCES.law.url, translate: "no"}, `${SOURCES.law.title}(f)`), ", ", h("a", {href: SOURCES.report.url}, "the city’s 2025 report"), " and ", h("a", {href: SOURCES.court.url}, "Housing Court"), `, read ${longDate(CHECKED)}. General information, not legal advice.`)));
  box.hidden = false;
}

function save(pack) {
  const link = h("a", {href: URL.createObjectURL(new Blob([pack.calendar], {type: "text/calendar"})), download: "still-broken-dates.ics"});
  link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

function readKept() { try { const kept = JSON.parse(localStorage.getItem(KEEP)); return kept?.version === 1 && kept.items?.length ? kept : null; } catch { return null; } }
function keepBox() {
  if (state.practice && state.savedCopy) return null;
  const input = h("input", {type: "checkbox", checked: readKept()?.key === state.pack.ids.join(), onchange: event => {
    try {
      if (event.target.checked) localStorage.setItem(KEEP, JSON.stringify({version: 1, key: state.pack.ids.join(), where: state.pack.where, buildingId: state.pack.buildingId, savedOn: todayInNewYork(), items: state.pack.items.map(({record}) => ({id: record.id, name: record.topic.name, status: record.status}))}));
      else localStorage.removeItem(KEEP);
    } catch { event.target.checked = false; }
  }});
  return h("label", {className: "keep"}, input, h("span", {}, h("strong", {}, "Remember these numbers on this device"), " so you can come back and see what the city changed. Don’t use it on a shared computer. Your notes and photos are not kept."));
}

function renderKept(changes, message) {
  const kept = readKept(), box = $("#saved");
  if (!kept) { box.hidden = true; return; }
  box.replaceChildren(h("div", {className: "wrap"}, h("h2", {}, `Your challenge for ${kept.where}`), h("p", {role: "status"}, message ?? `${count(kept.items.length, "repair")}, saved ${longDate(kept.savedOn)}.`),
    changes && h("ul", {}, changes.map(item => h("li", {className: item.changed ? "changed" : ""}, h("span", {className: "city"}, item.id), h("span", {}, h("strong", {}, item.name), h("small", {}, item.changed ? "Changed. " : "", item.text))))),
    h("div", {className: "actions"}, h("button", {type: "button", onclick: async () => {
      const fresh = await readViolations(kept.items.map(item => item.id));
      if (!fresh.ok) return renderKept(null, `${fresh.message} Try again later.`);
      const list = changesSince(kept.items, fresh.value, readRecord, todayInNewYork()), n = list.filter(item => item.changed || !item.to).length;
      renderKept(list, n ? `The city changed ${n} of ${list.length}.` : `No changes yet, as of ${clock(fresh.at)}.`);
    }}, "Check for changes"), h("button", {type: "button", className: "quiet", onclick: () => { localStorage.removeItem(KEEP); box.hidden = true; }}, "Forget it"))));
  box.hidden = false;
}

/** Chats saved by tools/agent-test.mjs. Shown as recordings, never as a live answer. */
async function showRecorded() {
  const box = $("#recorded div");
  if (!box) return;
  try {
    const {ranOn, model, chats} = await (await fetch(new URL("./recorded.json", import.meta.url))).json();
    const say1 = ({who, text}) => {
      // A table in the reply was saved with tabs between its cells, so it is drawn as a table again.
      const parts = text.split(/((?:^[^\n]*\t[^\n]*(?:\n|$))+)/m).filter(part => part.trim());
      const words = h("div", {className: "said", translate: "no"}, parts.map(part => part.includes("\t")
        ? h("table", {}, part.trim().split("\n").map((row, index) => h("tr", {}, row.split("\t").map(cell => h(index ? "td" : "th", {}, cell)))))
        : h("p", {}, part.trim())));
      const long = text.length > 420;
      if (long) words.classList.add("cut");
      return h("li", {className: `by-${who.toLowerCase()}`}, h("b", {}, who), words, long && h("button", {type: "button", className: "more", onclick: event => { words.classList.remove("cut"); event.target.remove(); }}, "Show all"));
    };
    const did = chat => h("p", {className: "small"}, h("span", {}, `What the agents did: ${chat.calls.map(call => call.tool.replace("website_", "").replaceAll("_", " ")).join(", then ") || "nothing"}.`), " ", h("span", {}, `Repairs circled at the end: ${chat.circled.length}.`));
    const talk = chat => [h("ol", {className: "chat"}, chat.log.map(say1)), did(chat)];
    const [first, ...rest] = chats;
    box.replaceChildren(h("div", {className: "chat-box"}, h("p", {className: "chat-about"}, first.about), talk(first)),
      h("details", {className: "more-chats"}, h("summary", {}, `Read ${rest.length} more real chats`), rest.map(chat => h("details", {}, h("summary", {}, chat.about), talk(chat)))),
      h("p", {className: "small"}, `Recorded ${longDate(ranOn)} on this site, with ${model} as the AI model and a scripted visitor. Nothing here is live, and the city’s records may have changed since.`));
  } catch { box.replaceChildren(h("p", {}, "The recordings could not load.")); }
}

/** A live count for the whole city. Stays hidden when the city's data does not answer. */
let counted = null, ages = null;
async function showNow() {
  const reply = counted ?? await countWaiting(todayInNewYork());
  if (!reply.ok) return;
  counted = reply;
  const n = value => value.toLocaleString("en-US");
  $("#now").replaceChildren(h("b", {}, n(reply.value.waiting)), " ", h("span", {}, "repairs in the city wait on the owner’s word today."), " ", h("span", {}, `${n(reply.value.week)} of them reach day 70 within a week.`));
  $("#now").hidden = false;
}
async function showCliff() {
  ages ??= closedByAge(todayInNewYork());
  const reply = await ages;
  if (!reply.ok) return; // The page reads well without it.
  $("#cliff").replaceChildren(...cliff(reply.value, h));
  $("#cliff").hidden = false;
}

/** Every fixed piece of text on the page, with its English, so the language can change both ways. */
function fixedText() {
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {acceptNode: node => !node.data.trim() || node.parentElement.closest("script, noscript, #agent-app, #now, #cliff, #case, #pack, #saved, #recorded div, #assistant-status, [translate=no]") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
  const found = [];
  while (walk.nextNode()) found.push({node: walk.currentNode, english: walk.currentNode.data});
  return found;
}
/** Change the language. Marks, notes and photos stay as they are. */
function speak(spanish, fixed) {
  if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
  setSpanish(spanish);
  document.documentElement.lang = spanish ? "es" : "en";
  for (const {node, english} of fixed) node.data = say(english);
  const status = $("#assistant-status"), button = $("#language");
  status.dataset.english ??= status.textContent;
  status.textContent = say(status.dataset.english);
  Object.assign(button, {textContent: spanish ? "English" : "Español", lang: spanish ? "en" : "es"});
  $("#made-by-ai").hidden = !spanish;
  $("#find-message").textContent = ""; $("#choices").replaceChildren();
  if (state.list) { renderCase(); renderPack(); }
  renderKept(); showRecorded(); showNow(); showCliff();
  const url = new URL(location.href);
  spanish ? url.searchParams.set("lang", "es") : url.searchParams.delete("lang");
  history.replaceState(null, "", url);
}

function start() {
  const fixed = fixedText();
  $("#language").addEventListener("click", () => speak(!inSpanish(), fixed));
  addEventListener("beforeunload", event => { if (state.marks.size && !state.practice) event.preventDefault(); });
  const message = $("#find-message"), choices = $("#choices"), form = $("#find"), button = form.querySelector("button");
  const finish = (result, unit, practice) => {
    choices.replaceChildren(); button.disabled = false; $("#address").removeAttribute("aria-invalid");
    if (result.ok) { message.textContent = ""; $("#case-title").focus({preventScroll: true}); $("#case").scrollIntoView(); return; }
    message.textContent = say(result.reason);
    if (result.field === "address") $("#address").setAttribute("aria-invalid", "true");
    if (result.choices) choices.append(h("ul", {className: "choices"}, result.choices.map(place => h("li", {}, h("button", {type: "button", translate: "no", onclick: async () => { $("#address").value = place.label; busy(); finish(await openPlace(place, unit, {practice}), unit, practice); }}, place.label)))));
    if (["offline", "timeout", "http", "shape"].includes(result.why)) choices.append(h("button", {type: "button", onclick: openSavedCopy}, "Try the example with a saved copy"));
  };
  const busy = () => { button.disabled = true; choices.replaceChildren(); message.textContent = say("Reading the city’s records…"); };
  const run = async (address, apartment, practice = false) => { busy(); let result; try { result = await openBuilding({address, apartment}, {practice}); } catch (error) { console.error(error); result = {ok: false, reason: "Something went wrong. Try again."}; } finish(result, apartment, practice); };
  form.addEventListener("submit", event => { event.preventDefault(); const own = form.elements; run(own.address.value, own.unit.value); });
  for (const sample of document.querySelectorAll("[data-sample]")) sample.addEventListener("click", () => { const {address, unit} = SAMPLES[sample.dataset.sample]; $("#address").value = address; $("#unit").value = unit; run(address, unit, true); });
  async function openSavedCopy() {
    const saved = await (await fetch(new URL("./example.json", import.meta.url))).json();
    show(saved.building.place, saved.building, saved.readAt, saved.unit, {practice: true, savedCopy: {on: saved.readAt.slice(0, 10), rows: saved.building.open}});
    $("#address").value = SAMPLES[0].address; $("#unit").value = saved.unit;
    finish({ok: true});
  }
  speak(new URLSearchParams(location.search).get("lang") === "es", fixed);
  if (new URLSearchParams(location.search).get("example") === "1") document.querySelector("[data-sample]").click();
}
if (inBrowser) start();

// A link to the assistant opens it, because it is folded until someone asks for it.
const openLive = () => { if (location.hash === "#live") { $("#live").open = true; $("#live").scrollIntoView(); } };
if (inBrowser) { addEventListener("hashchange", openLive); openLive(); }
