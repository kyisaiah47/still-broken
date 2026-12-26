// Draws one form for each read this site shares, and shows the same answer its agent gets.
import {ACTIONS} from "./lib/service-actions.js";
import {WINDOW_DAYS, daysBetween, longDate} from "./lib/rules.js";
const {site, network} = document.body.dataset;
const TITLES = {find_building: "Find a building", list_claims: "Repairs the owner says are done", check_track_record: "How earlier claims turned out", look_up_rule: "Read a rule", closing_date: "Find day 70", borough_office: "Find the borough office", draft_challenge: "Draft a challenge"};
const BUTTONS = {find_building: "Find it", list_claims: "List the claims", check_track_record: "Count them", look_up_rule: "Read it", closing_date: "Count the days", borough_office: "Show the office", draft_challenge: "Write the draft"};
const EXAMPLES = {address: "1772 2 Avenue, Manhattan", building_number: "1067", violation_numbers: "19403275, 19403277", claimed_on: "2026-12-02"};
// Another page can link here with a building number already filled in.
const asked = new URLSearchParams(location.search).get("building");
if (/^\d{1,12}$/.test(asked ?? "")) EXAMPLES.building_number = asked;
const words = name => { const text = name.replaceAll("_", " "); return text[0].toUpperCase() + text.slice(1); };
const make = (tag, props = {}, ...kids) => { const node = document.createElement(tag); for (const [key, value] of Object.entries(props)) key in node ? node[key] = value : node.setAttribute(key, value); node.append(...kids.flat(Infinity).filter(kid => kid !== null && kid !== undefined && kid !== false)); return node; };
const text = (tag, value, className = "") => make(tag, {className, textContent: value});
const count = (n, one, many = `${one}s`) => `${Number(n).toLocaleString("en-US")} ${n === 1 ? one : many}`;
const short = date => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {month: "short", day: "numeric", timeZone: "UTC"});
const facts = (...pairs) => make("dl", {className: "facts"}, pairs.filter(Boolean).map(([name, ...value]) => make("div", {}, text("dt", name), make("dd", {}, value))));
/** How much of the 70 days is used. The words next to it say the same. */
const track = left => { const used = Math.min(100, Math.max(0, Math.round((WINDOW_DAYS - left) / WINDOW_DAYS * 100))); return make("div", {className: "track", "aria-hidden": "true"}, make("span", {style: `width:${used}%`})); };
const remaining = left => left < 0 ? "Past day 70" : left === 0 ? "Day 70 is today" : `${count(left, "day")} left`;

const VIEWS = {
  find_building: result => [text("h3", result.address), result.building_number ? facts(["City building number", text("strong", result.building_number, "number")], ["Open violations", String(result.open_violations)], ["Borough", result.borough]) : text("p", result.note)],
  list_claims: result => [
    text("h3", result.claims_waiting ? `${count(result.claims_waiting, "claim")} waiting in building ${result.building_number}` : `No claims waiting in building ${result.building_number}`),
    text("p", `${count(result.open_violations, "violation")} open in all. ${result.claims_the_city_rejected ? `${count(result.claims_the_city_rejected, "other")} already marked not fixed by the city.` : ""}`),
    make("ul", {className: "claims"}, result.claims.map(claim => make("li", {}, make("div", {}, text("strong", claim.problem), text("span", `${words(claim.area)}, class ${claim.class}`), text("span", claim.violation, "number")),
      make("div", {}, claim.owner_claimed_fixed_on && text("span", `Owner certified it ${short(claim.owner_claimed_fixed_on)}`), claim.city_can_close_on_or_about ? [text("strong", remaining(claim.days_left)), track(claim.days_left), text("span", `Can close about ${short(claim.city_can_close_on_or_about)}`)] : text("span", claim.note))))),
    result.not_shown ? text("p", `${count(result.not_shown, "more claim")} not shown.`) : null],
  check_track_record: result => {
    const bar = (name, n) => make("li", {}, text("span", name), make("div", {className: "track", "aria-hidden": "true"}, make("span", {style: `width:${result.repairs_certified ? n / result.repairs_certified * 100 : 0}%`})), text("strong", n.toLocaleString("en-US")));
    return [text("h3", result.summary), make("ul", {className: "tally"}, bar("Certified as done", result.repairs_certified), bar("Closed by the city since", result.closed_since), bar("Found not fixed later", result.found_not_fixed_after_the_claim)),
      text("p", `From ${longDate(result.from)} to ${longDate(result.to)}. ${result.how_we_counted.replace(/^Counts/, "“Found not fixed later” counts")}`), make("p", {}, `${result.watchlist} `, make("a", {href: result.watchlist_source, textContent: "Read the watchlist"}))];
  },
  look_up_rule: result => [text("blockquote", result.text), text("p", result.cite, "cite")],
  closing_date: result => [text("h3", result.closes_on ? longDate(result.closes_on) : "No day 70"), text("p", result.text), result.closes_on ? make("div", {className: "days"}, track(result.days_left), text("span", `Certified ${short(result.claimed_on)}`), text("span", result.days_left >= 0 ? `Day ${daysBetween(result.claimed_on, result.today)} today` : "Past day 70"), text("span", `Day 70, ${short(result.closes_on)}`)) : null, text("p", result.cite, "cite")],
  borough_office: result => [text("h3", result.borough), facts(["To challenge a repair", make("a", {href: `tel:${result.challenge_phone}`, textContent: result.challenge_phone})], ["Borough office", make("a", {href: `tel:${result.office_phone}`, textContent: result.office_phone})], ["Address", result.offices.map(line => text("div", line))], ["Email", result.challenge_email ? make("div", {}, result.challenge_email) : null, text("div", result.email_note)])],
  draft_challenge: result => {
    const copy = make("button", {type: "button", className: "quiet", textContent: "Copy the draft"});
    copy.addEventListener("click", async () => { try { await navigator.clipboard.writeText(result.draft); copy.textContent = "Copied"; } catch { copy.textContent = "Select the text to copy it"; } });
    return [make("div", {className: "draft"}, result.draft.split("\n").map(line => text("p", line))), copy, text("p", result.before_sending), text("p", `Send it to the ${result.office.borough} office, or call ${result.office.challenge_phone}. ${result.office.email_note}`)];
  },
};
/** Where the answer came from, and the exact reply another website gets. */
const proof = (result, name, input) => {
  const when = result.read_at ? `Read from the city at ${new Date(result.read_at).toLocaleTimeString("en-US", {hour: "numeric", minute: "2-digit"})} today.` : `We read the source on ${longDate(result.read_on)}.`;
  return make("div", {className: "proof"}, make("p", {}, `${when} `, make("a", {href: result.source, textContent: "Open the source"})), make("details", {}, text("summary", "What another website gets"), text("pre", `${name}(${JSON.stringify(input)})\n\n${JSON.stringify(result, null, 2)}`)));
};

const fill = {};
for (const action of ACTIONS[site]) {
  const form = make("form", {noValidate: true}), answer = make("div", {className: "answer", role: "status"}, "The answer shows here."), button = make("button", {className: "main", textContent: BUTTONS[action.name]});
  for (const [name, schema] of Object.entries(action.inputSchema.properties)) {
    const field = schema.enum ? make("select", {name}, ...schema.enum.map(item => make("option", {value: item, textContent: words(item)}))) : make("input", {name, type: schema.format === "date" ? "date" : "text", value: EXAMPLES[name] ?? "", autocomplete: "off"});
    if (schema.enum) field.addEventListener("change", () => form.requestSubmit());
    form.append(make("label", {}, make("span", {textContent: name === "claimed_on" ? "Day the owner certified it" : words(name)}), field));
  }
  form.append(button);
  let turn = 0;
  const run = async byPerson => {
    const mine = ++turn; button.disabled = true; answer.textContent = "Looking…";
    const input = Object.fromEntries(Object.entries(action.inputSchema.properties).map(([name, schema]) => { const value = form.elements[name].value.trim(); return [name, schema.type === "array" ? value.split(/[\s,]+/).filter(Boolean) : value]; }));
    let result; try { result = await action.run(input); } catch (error) { console.error(error); result = {ok: false, reason: "Something went wrong. Try again."}; }
    if (mine !== turn) return; // A newer question is on its way.
    answer.replaceChildren(...(result.ok ? [...VIEWS[action.name](result).filter(Boolean), proof(result, action.name, input)] : [text("strong", result.reason)])); button.disabled = false;
    // A found building fills in the two questions below it.
    if (byPerson && action.name === "find_building" && result.building_number) for (const next of ["list_claims", "check_track_record"]) fill[next](String(result.building_number));
  };
  fill[action.name] = number => { form.elements.building_number.value = number; run(false); };
  form.addEventListener("submit", event => { event.preventDefault(); run(true); });
  document.querySelector("#tools").append(make("section", {className: "tool"}, make("div", {}, make("h2", {textContent: TITLES[action.name]}), form), answer));
  if (!(asked && action.name === "find_building")) run(false); // Show a real answer at once.
}
document.querySelector("#network").textContent = new URL(network, location.href).href;
document.querySelector("#origin").textContent = location.origin;
