// The picture for each kind of problem. All were made with AI. They show the kind of thing, not a real home.
const BY_TOPIC = {
  plaster: "plaster", paint: "plaster", lead: "plaster", roaches: "roach", pests: "bedbug", bedbugs: "bedbug", mice: "mouse", rats: "mouse",
  door: "door", doorgap: "door", doorfit: "door", co: "detector", smoke: "detector", leak: "ceiling", roof: "ceiling", mold: "mold",
  hotwater: "shower", coldwater: "faucet", heat: "radiator", boiler: "radiator", sensor: "thermometer", nuisance: "trash", trash: "trash",
  faucet: "faucet", plumbing: "toilet", stairs: "stairs", egress: "fireescape", fireescape: "fireescape", guards: "window", window: "window",
  electric: "outlet", light: "bulb", gas: "stove", lock: "lock", notice: "notice",
};
const BY_PART = [[/window|sash|glass/, "window"], [/outlet|switch|gfci/, "outlet"], [/light/, "bulb"], [/floor|saddle/, "floor"], [/lock|latch|knob/, "lock"], [/door|hinge/, "door"], [/faucet/, "faucet"], [/toilet|water closet/, "toilet"], [/radiator|steam/, "radiator"], [/stair|rail/, "stairs"], [/tile|grout|caulk/, "mold"]];
/** The file name of the picture for a topic. Anything without its own picture gets the tools. */
export const pictureOf = topic => `./img/${(topic.key === "repair" && BY_PART.find(([look]) => look.test(topic.name.toLowerCase()))?.[1]) || BY_TOPIC[topic.key] || "tools"}.webp`;
