// The chart on the home page and the judge page: what share of owner claims the city has closed, by age.
/** `make` is the page's own element maker, so the words follow the page's language. */
export function cliff(ages, make) {
  const at = from => ages.find(group => group.from === from).share;
  return [
    make("figcaption", {}, `${at(65)}% of claims 65 to 69 days old are closed. At 75 to 79 days it is ${at(75)}%.`),
    make("div", {class: "bars", role: "img", "aria-label": ages.map(group => `Days ${group.from} to ${group.to}: ${group.share}% closed`).join(". ")},
      ages.map(group => make("div", {style: `height:${group.share * .86}%`, class: group.from >= 70 ? "after" : undefined}, make("b", {}, `${group.share}%`)))),
    make("div", {class: "axis", "aria-hidden": "true"}, ages.map(group => make("span", {}, `${group.from}–${group.to}`))),
    make("p", {class: "small"}, "Days since the owner said it was fixed, and the share the city has closed."),
  ];
}
