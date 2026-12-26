// Draws one form for each read this site shares, and shows the same answer its agent gets.
import {ACTIONS} from "./lib/service-actions.js";
const {site, network} = document.body.dataset;
const TITLES = {find_building: "Find a building’s city number", list_claims: "List the open repair claims", check_track_record: "See how earlier claims turned out", look_up_rule: "Read a rule", closing_date: "Find day 70", borough_office: "Find the borough office", draft_challenge: "Draft a challenge"};
const EXAMPLES = {address: "1772 2 Avenue, Manhattan", building_number: "1067", violation_numbers: "19403275, 19403277", claimed_on: "2026-12-02"};
// Another page can link here with a building number already filled in.
const asked = new URLSearchParams(location.search).get("building");
if (/^\d{1,12}$/.test(asked ?? "")) EXAMPLES.building_number = asked;
const words = name => { const text = name.replaceAll("_", " "); return text[0].toUpperCase() + text.slice(1); };
const make = (tag, props = {}, ...kids) => { const node = Object.assign(document.createElement(tag), props); node.append(...kids); return node; };
const draw = value => {
  if (Array.isArray(value)) return value.length ? make("ul", {}, ...value.map(item => make("li", {}, draw(item)))) : "None";
  if (value && typeof value === "object") return make("dl", {}, ...Object.entries(value).filter(([key, item]) => key !== "ok" && item !== null).map(([key, item]) => make("div", {}, make("dt", {textContent: words(key)}), make("dd", {}, draw(item)))));
  if (/^https:\/\//.test(value)) return make("a", {href: value, textContent: value});
  return String(value);
};
for (const action of ACTIONS[site]) {
  const form = make("form", {noValidate: true}), answer = make("div", {className: "answer"}), button = make("button", {className: "main", textContent: "Show me"});
  answer.setAttribute("role", "status"); answer.textContent = "The answer shows here.";
  for (const [name, schema] of Object.entries(action.inputSchema.properties)) {
    const field = schema.enum ? make("select", {name}, ...schema.enum.map(item => make("option", {value: item, textContent: words(item)}))) : make("input", {name, type: schema.format === "date" ? "date" : "text", value: EXAMPLES[name] ?? "", autocomplete: "off"});
    form.append(make("label", {}, make("span", {textContent: words(name)}), field));
  }
  form.append(button);
  form.addEventListener("submit", async event => {
    event.preventDefault(); button.disabled = true; answer.textContent = "Looking…";
    const input = Object.fromEntries(Object.entries(action.inputSchema.properties).map(([name, schema]) => { const value = form.elements[name].value.trim(); return [name, schema.type === "array" ? value.split(/[\s,]+/).filter(Boolean) : value]; }));
    let result; try { result = await action.run(input); } catch (error) { console.error(error); result = {ok: false, reason: "Something went wrong. Try again."}; }
    answer.replaceChildren(result.ok ? draw(result) : make("strong", {textContent: result.reason})); button.disabled = false;
  });
  document.querySelector("#tools").append(make("section", {className: "tool"}, make("div", {}, make("h2", {textContent: TITLES[action.name]}), form), answer));
  form.requestSubmit(); // Show a real answer at once.
}
document.querySelector("#network").textContent = new URL(network, location.href).href;
document.querySelector("#origin").textContent = location.origin;
