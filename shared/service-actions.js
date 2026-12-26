// Registers a partner site's reads, once for its own page and once for its bridge.
import {RULE_NAMES, code, forms, records} from "./services.js";
const object = (properties, required) => ({type: "object", additionalProperties: false, properties, required});
const id = description => ({type: "string", minLength: 1, maxLength: 12, description});
export const ACTIONS = {
  records: [
    {name: "find_building", description: "Find a New York City address in the city's housing records. Returns the city's building number and how many violations are open.", inputSchema: object({address: {type: "string", minLength: 4, maxLength: 120, description: "Building number, street and borough. No apartment."}}, ["address"]), run: records.find_building},
    {name: "list_claims", description: "List the repairs an owner has certified as done in one building that the city still has open, with the day the city can close each one. Needs the city's building number.", inputSchema: object({building_number: id("The city's building number, digits only.")}, ["building_number"]), run: records.list_claims},
    {name: "check_track_record", description: "Count how one building's owner's repair claims turned out in the last 12 months: how many were certified, how many an inspector later found not fixed, and whether the building is on the city's Certification Watchlist. Needs the city's building number.", inputSchema: object({building_number: id("The city's building number, digits only.")}, ["building_number"]), run: records.check_track_record},
  ],
  code: [
    {name: "look_up_rule", description: "Read one housing rule about certified repairs, with its citation, link and the day it was checked.", inputSchema: object({rule: {type: "string", enum: [...Object.keys(RULE_NAMES), "time_to_fix"], description: "how_a_claim_closes: what happens on day 70, also when nobody inspects. planned_or_missed_visit: whether an inspector's visit stops the 70 days. sale_or_new_mortgage: the shorter 30-day limit. certification_watchlist: buildings with many false claims. if_the_city_does_not_inspect: what a tenant can do about that in Housing Court. mailed_notice: the letter the city sends. reply_within: how fast to answer it. time_to_fix: how long an owner has."}}, ["rule"]), run: code.look_up_rule},
    {name: "closing_date", description: "Work out day 70 from the date an owner certified a repair, the day the city can close the violation. Lead paint and mold have no such day.", inputSchema: object({claimed_on: {type: "string", format: "date", description: "The certification date, YYYY-MM-DD."}, problem: {type: "string", enum: ["other", "lead", "mold"], description: "Use lead or mold for those problems."}}, ["claimed_on"]), run: code.closing_date},
  ],
  forms: [
    {name: "borough_office", description: "Give the city office, phone number and, where printed on the city's form, the email for a tenant challenge in one borough.", inputSchema: object({borough: {type: "string", enum: ["Manhattan", "Bronx", "Brooklyn", "Queens", "Staten Island"], description: "The borough."}}, ["borough"]), run: forms.borough_office},
    {name: "draft_challenge", description: "Write the text of a tenant challenge for violations with an open repair claim. Reads each one from the city first and refuses any that cannot be challenged. Leaves blanks for the tenant. Sends nothing.", inputSchema: object({violation_numbers: {type: "array", minItems: 1, maxItems: 20, items: id("A violation number."), description: "Violation numbers in one building."}}, ["violation_numbers"]), run: forms.draft_challenge},
  ],
};
export function register(site, actions, shared) {
  for (const {run, ...action} of ACTIONS[site]) actions.register({...action, effect: "read", ...(shared ? {availability: "bridge", callerOrigins: ["*"]} : {}), execute: input => run(input ?? {})});
}
