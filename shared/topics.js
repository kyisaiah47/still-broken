// Turns a city order number into everyday words, a way to check, and what to write down.
// The city's own words are always shown too. An order number we do not know stays unknown.

const T = (name, look, see, shoot) => ({name, look, see, shoot});
export const TOPICS = {
  plaster: T("Broken plaster or paint", "Look at the exact wall, ceiling or frame the city names.", ["Still broken or peeling", "Painted over, damage is back", "Only part was fixed"], "One photo of the whole wall and one close up."),
  repair: T("Broken part", "Find the exact part the city names and try to use it.", ["Still broken", "Still missing", "Fixed, then broke again", "Only part was fixed"], "One photo that shows where it is and one close up."),
  paint: T("Needs painting", "Look at the surface the city names.", ["Not painted", "Paint is peeling", "Only part was painted"], "One photo of the whole surface in daylight."),
  roaches: T("Roaches", "Check the kitchen and bathroom at night, behind and under things.", ["I still see roaches", "I see droppings or egg cases", "Someone sprayed once, they came back"], "Photos of roaches, droppings or traps, with the date."),
  pests: T("Pests", "Look where the city names, at night too.", ["Still there", "Came back after treatment"], "A photo of what you see and where."),
  mice: T("Mice", "Look for droppings, gnaw marks and open holes near pipes.", ["I still see mice", "I see fresh droppings", "Holes are still open"], "Photos of droppings, holes or traps, with the date."),
  rats: T("Rats", "Look for burrows, droppings and open holes. Do not touch them.", ["I still see rats", "I see fresh droppings or burrows", "Holes are still open"], "Photos of holes, burrows or droppings, with the date."),
  bedbugs: T("Bedbugs", "Check mattress seams, bed frames and nearby walls.", ["I still see bedbugs", "New bites or stains", "Treated once, they came back"], "Photos of bugs, stains or shed skins, with the date."),
  door: T("Door that does not close by itself", "Open the door, let go, and see if it shuts and latches by itself. Try it three times.", ["Does not close by itself", "Closes but does not latch", "Closer or hinge is missing"], "A short video of the door, or a photo of it standing open."),
  doorgap: T("Door with gaps", "Close the door and look for gaps at the top and sides.", ["Gaps are still there", "Door still does not fit"], "A photo of each gap with the door closed."),
  co: T("Carbon monoxide detector", "Find the detector and press its test button.", ["No detector", "Does not sound when tested", "Not near the bedrooms"], "A photo of the place where it should be."),
  smoke: T("Smoke detector", "Find the detector and press its test button.", ["No detector", "Does not sound when tested"], "A photo of the place where it should be."),
  leak: T("Water leak", "Look and feel for damp at the exact place. Check again after rain or when a neighbour runs water.", ["Still leaking", "Still damp or stained", "Patched, but the leak is back"], "A photo of the wet spot, and one with something to show its size."),
  roof: T("Roof leak", "Check the ceiling the city names during and after rain.", ["Still leaks when it rains", "Ceiling is still wet or stained"], "Photos during rain, with the date."),
  mold: T("Mold", "Look at the exact wall or ceiling. Check if the damp that caused it is gone.", ["Mold is still there", "Cleaned, then came back", "The damp is still there"], "A photo with something beside it to show its size."),
  hotwater: T("Hot water", "Run the hot tap for a few minutes, morning and evening. If you have a thermometer, note the number.", ["No hot water", "Only lukewarm", "Hot water comes and goes"], "A photo of a thermometer in the water, and a list of dates and times."),
  heat: T("Heat", "Note the room temperature, the outside temperature and the time.", ["No heat", "Too little heat", "Heat comes and goes"], "Photos of a room thermometer, and a list of dates and times."),
  boiler: T("Access to the heating system", "See if the notice says who has the key and where, and if that person can be reached.", ["No notice with the key holder", "The boiler room is locked and nobody answers"], "A photo of the locked door or of where the notice should be."),
  nuisance: T("Unsafe or unclean condition", "Go to the exact place the city names and see if it is still there.", ["Still there", "Removed, then came back", "Only part was removed"], "One photo that shows where it is and one close up."),
  faucet: T("Leaking or broken faucet", "Turn the faucet on, then off, and wait a minute.", ["Still drips or leaks", "Still does not work"], "A short video, or a photo of the drip."),
  plumbing: T("Sink, tub or toilet problem", "Use it once and watch it drain, flush or fill.", ["Still blocked or slow", "Still leaks", "Still does not flush well", "Still broken or loose"], "A short video, or a photo of the problem."),
  coldwater: T("Cold water", "Turn on each cold tap and note how much comes out.", ["No cold water", "Very weak flow"], "A short video of the tap."),
  stairs: T("Stairs or railing", "Look at the exact step, post or rail. Do not lean on it.", ["Still loose", "Still missing", "Still broken"], "One photo of the whole stair and one close up."),
  egress: T("Blocked way out", "See if the hall, stairs or fire escape is clear.", ["Still blocked", "Cleared, then blocked again"], "A photo that shows the blocked way."),
  fireescape: T("Fire escape", "Look from a window or the street. Do not climb on it.", ["Still broken or missing", "Still rusted or loose"], "A photo from a safe place."),
  guards: T("Window guards", "Look at each window the city names.", ["No guard", "Guard is loose or broken", "Only some windows have guards"], "A photo of each window without a safe guard."),
  electric: T("Electricity or wiring", "Try the outlet or light. Do not touch bare wires.", ["No power", "Wires are still exposed", "Light or outlet still does not work"], "A photo from a safe distance."),
  light: T("Lighting in shared areas", "Look at the light after dark.", ["No light", "Too dark", "Bulb or fixture is missing"], "A photo after dark."),
  gas: T("Cooking gas", "Try each burner. If you smell gas, leave and call 911.", ["No gas", "Some burners do not work"], "A photo of the stove and any notice from the gas company."),
  trash: T("Garbage or dirty shared area", "Go to the place the city names.", ["Garbage is still there", "Still dirty", "Cleaned, then piled up again"], "One photo that shows where it is."),
  doorfit: T("Door that does not fit or shut", "Open and close the door the city names.", ["Does not shut", "Sticks or scrapes", "Off its hinges"], "A photo or short video of the door."),
  window: T("Window that does not fit or work", "Open, close and lock the window. Feel for air.", ["Does not open or close", "Drafty", "Does not lock"], "A photo or short video of the window."),
  lock: T("Illegal lock or fastening", "Look at the door or gate the city names.", ["The lock is still there", "It can still trap people inside"], "A photo of the lock."),
  lead: T("Lead paint", "Look for peeling paint or dust where the city names. Keep children away. Do not scrape it.", ["Paint is still peeling", "Work left dust behind", "No work was done"], "A photo without touching the paint."),
  notice: T("Missing sign or notice", "Look near the entrance and mailboxes.", ["No sign", "Sign is blank or out of date"], "A photo of the wall where it should be."),
  sensor: T("Temperature device", "See if the device is in a living room and switched on.", ["No device", "Wrong place", "Does not work"], "A photo of the room or device."),
  other: T("Repair the city ordered", "Read the city's words below and look at that exact place.", ["Still not done", "Only part was done", "Done, then broke again"], "One photo that shows where it is and one close up."),
};

const CODES = {
  plaster: "508 808 824", repair: "501 502 504 505 801 802 804 805 596", paint: "554 556 561 854 856 861",
  roaches: "568 868", mice: "569 869", rats: "567 867", bedbugs: "566 570", door: "530 693 536 830", doorgap: "542",
  co: "1502 1503", smoke: "702 703 704", leak: "583 578 883", roof: "507 807", mold: "550 850", hotwater: "577 670 877 970",
  heat: "664 665 666 964 966", boiler: "672 671 972", nuisance: "510 810", faucet: "579 879", plumbing: "591 593 594 595 598 592 649 893 949",
  coldwater: "576 876", stairs: "506 509 809 806", egress: "538 539 521 522 524 525 527 838", fireescape: "106 512 513 515", guards: "790 791",
  electric: "688 689 988", light: "683 684 686", gas: "742", trash: "551 552 553 571 852", doorfit: "529 829", lock: "526 546",
  lead: "610 611 612 613 614 616 617 618 619 620 621 622 623 624 625 626 627 628", notice: "484 485 500 573 700 708 722 778 1501 1506 1520", sensor: "497 498",
};
const BY_CODE = new Map(Object.entries(CODES).flatMap(([key, list]) => list.split(" ").map(code => [code, key])));

/** Find the everyday topic for a city record. The words of the order can correct the code. */
export function topicOf(row) {
  const code = String(Number(row.ordernumber) || row.ordernumber || "");
  const text = String(row.novdescription ?? "").toUpperCase();
  let key = BY_CODE.get(code) ?? "other";
  // Order 806 and 506 cover any "replace with new". Only call it stairs when it is.
  if (key === "stairs" && (/ESCUTCHEON/.test(text) || !/STAIR|TREAD|(?<!STEAM |HEAT |WATER |GAS )RISER(?! PIPE)|BALUST|RAIL|STEP|STOOP|NEWEL/.test(text.replace(/HALL STAIRS?/g, "")))) key = /BULB|LIGHT/.test(text) && !partOf(text) ? "light" : "repair";
  if (key === "repair" && /BALUST|TREAD|HANDRAIL|HAND RAIL/.test(text)) key = "stairs";
  if (key === "nuisance") key = /\bMOLD\b/.test(text) ? "mold" : /\bLEAK/.test(text) ? "leak" : /CYLINDER|PADLOCK/.test(text) ? "lock" : key;
  // Orders 529 and 829 are nearly always a door. Order 566 is any "vermin", so read which one.
  if (key === "doorfit" && /WINDOW|SASH/.test(text) && !/DOOR/.test(text)) key = "window";
  if (key === "bedbugs" && !/BED ?BUG/.test(text)) key = /ROACH/.test(text) ? "roaches" : /\bRATS?\b/.test(text) ? "rats" : /MICE|MOUSE|RODENT/.test(text) ? "mice" : "pests";
  if (key === "other") {
    if (/LEAD-BASED|LEAD BASED/.test(text)) key = "lead";
    else if (/\bPOST\b.*(NOTICE|SIGN)/.test(text)) key = "notice";
    else if (/SELF-CLOSING/.test(text)) key = "door";
  }
  const topic = {key, ...TOPICS[key]}, part = key === "repair" ? partOf(text) : null;
  return part ? {...topic, name: part} : topic;
}

/** The part an order names, such as "Broken wood floor" or "Loose wash basin". Null when it is not a short, clear name. */
function partOf(text) {
  const end = "(?=[ ,.]*(?:\\b(?:AT|IN|ON|OF|TO|FOR|LOCATED|THROUGHOUT|LEADING|FROM|BY|AROUND|BETWEEN|ABOVE|BELOW|NEAR|NORTH|SOUTH|EAST|WEST|AND ITS)\\b|,|\\.|$|\\d))";
  for (const [state, start] of [["Broken", "BROKEN (?:OR|AND|\\/) DEFECTIVE"], ["Missing", "REPLACE WITH NEW THE MISSING"], ["Loose", "SECURE THE LOOSE"]]) {
    const part = new RegExp(`${start} (?:INOPERABLE |AT |MISSING |LOOSE |THE |CRACKED |WARP+ED )*([A-Z][A-Z \\/-]*?)${end}`).exec(text)?.[1].trim();
    if (!part || part.length > 34 || part.split(" ").length > 4 || /^(CEILING|WALL|RE-|REPLACE|IN THE|CRACKED|HOLE)|\b(NORTH|SOUTH|EAST|WEST|STY|APT)\b/.test(part)) continue;
    return `${state} ${part.toLowerCase()}`;
  }
  return null;
}

/** The city's order without the legal reference in front, in sentence case. */
export function plainOrder(row) {
  // The city links only to nyc.gov, so any other email or link in a record did not come from the city.
  const text = String(row.novdescription ?? "").replace(/\u001a/g, "’").replace(/\s+/g, " ")
    .replace(/\S+@\S+\.\S+|(?:https?:\/\/|www\.)\S+/gi, found => /^(?:https?:\/\/)?(?:[a-z0-9-]+\.)*nyc\.gov(?:\/\S*|\.)?$/i.test(found) ? found : "[contact removed]").trim();
  if (!text) return "The city's record has no description.";
  const verb = /\b(PROPERLY|REPAIR|REPLACE|PROVIDE|ABATE|TRACE|PAINT|REMOVE|INSTALL|POST|CLEANSE|REFIT|ADJUST|SECURE|CORRECT|CERTIFY|RESET|SCRAPE|FIRE E|FILE|MAINTAIN|DISCONTINUE|RESTORE)/.exec(text.toUpperCase());
  const body = (verb && verb.index < 220 ? text.slice(verb.index) : text)
    .replace(/\s*,?\s*SECTION\s*(AT\s*)?''[^']*''/gi, "").replace(/\s+,/g, ",").replace(/[,\s]+$/, "");
  const lower = body.toLowerCase()
    .replace(/\bapt\.? (?:apt\.? ?)?([0-9a-z-]+)/g, (all, unit) => `apt ${unit.toUpperCase()}`);
  return `${lower[0].toUpperCase()}${lower.slice(1)}.`.replace(/\.\.$/, ".");
}

const ROOMS = /\b(BATHROOM|KITCHEN|BEDROOM|LIVING ROOM|FOYER|PRIVATE HALLWAY|PUBLIC HALL STAIRS|PUBLIC HALL|VESTIBULE|LOBBY|CELLAR|BASEMENT|BOILER ROOM|ROOF|YARD|COURT|STOOP|FIRE ESCAPE|ENTIRE APARTMENT|\d+(?:ST|ND|RD|TH) ROOM)\b/;
/** The room or area named in the order, if the order names one. */
export function roomOf(row) {
  const hit = ROOMS.exec(String(row.novdescription ?? "").toUpperCase());
  return hit ? hit[1].toLowerCase().replace(/public hall stairs/, "shared stairs").replace(/public hall/, "shared hallway").replace(/private hallway/, "hallway inside the apartment") : null;
}
