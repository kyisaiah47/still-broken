import {page} from "./app.js";
const text = (max, description, min = 1) => ({type: "string", minLength: min, maxLength: max, description});
export function registerActions(actions) {
  actions.register({
    name: "get_case",
    description: "Read the building open on this page: its violations, which ones the owner certified as fixed, the day the city can close each one, what the visitor marked, today's date and the 70-day rule. Call it again in each turn that needs it: the visitor can also change the page.",
    effect: "read", inputSchema: {type: "object", properties: {}, additionalProperties: false}, execute: () => page.getState(),
  });
  actions.register({
    name: "open_building",
    description: "Open a New York City building on this page and read its city records. Clears any marks on the page, so call it only when the visitor gives an address. Returns the same as get_case, or ok false with a reason and possible addresses.",
    effect: "write",
    inputSchema: {type: "object", additionalProperties: false, required: ["address"], properties: {address: text(120, "Building number, street and borough.", 4), apartment: text(12, "Apartment number, only if the visitor gave it.")}},
    execute: async input => { const {choices, why, ...result} = await page.openBuilding(input); return result; },
  });
  actions.register({
    name: "mark_repairs",
    description: "Mark repairs the visitor says are not fixed, with what they see and the day they last looked. Call it only when the visitor asks and has said all three. The browser asks the visitor to confirm. Marks the page only and sends nothing. Returns ok false with a reason when a mark does not fit the city's record.",
    effect: "irreversible",
    inputSchema: {type: "object", additionalProperties: false, required: ["repairs"], properties: {repairs: {type: "array", minItems: 1, maxItems: 20, description: "One entry for each repair.", items: {type: "object", additionalProperties: false, required: ["violation", "seen", "last_looked"], properties: {
      violation: text(12, "A violation number from get_case."), seen: text(240, "What the visitor sees now, in plain English, without adding anything they did not say."), last_looked: {type: "string", format: "date", description: "The day the visitor last looked, YYYY-MM-DD."},
    }}}}},
    execute: input => page.markRepairs(input),
  });
}
