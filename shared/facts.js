// Every rule, address and phone number the pages show, with where it came from.
// The AI never supplies any of these. All pages were read on the date in CHECKED.

export const CHECKED = "2026-12-26";

export const SOURCES = {
  law: {title: "NYC Administrative Code § 27-2115", url: "https://codelibrary.amlegal.com/codes/newyorkcity/latest/NYCadmin/0-0-0-61267"},
  report: {title: "HPD, Certification of Corrections, 2025 report", url: "https://www.nyc.gov/assets/hpd/downloads/pdfs/services/certification-of-corrections-cy25.pdf"},
  watchlist: {title: "HPD, Certification Watchlist", url: "https://www.nyc.gov/site/hpd/services-and-information/certification-watchlist.page"},
  hpd: {title: "HPD, Report a maintenance issue", url: "https://www.nyc.gov/site/hpd/services-and-information/report-a-maintenance-issue.page"},
  heat: {title: "HPD, Heat and hot water", url: "https://www.nyc.gov/site/hpd/services-and-information/heat-and-hot-water-information.page"},
  court: {title: "NYC Housing Court, starting an HP case", url: "https://www.nycourts.gov/new-york-city-housing-court/appearing-hp-case-tenant-initiated-action"},
  courtHelp: {title: "HPD, Housing court", url: "https://www.nyc.gov/site/hpd/services-and-information/housing-court.page"},
  data: {title: "NYC Open Data, Housing Maintenance Code Violations", url: "https://data.cityofnewyork.us/Housing-Development/Housing-Maintenance-Code-Violations/wvxf-dwi5"},
};

/** What the law and the city say, one checkable line each. */
export const RULES = {
  seventy: {
    text: "Once the city receives the owner's certification, the violation counts as corrected after 70 days, unless a city reinspection in that time finds it is not.",
    cite: "§ 27-2115(f)(3)(i)", source: "law",
  },
  visit: {
    text: "A planned visit, or one where the inspector could not get in, does not stop the 70 days. Only a reinspection that finds the repair was not made does.",
    cite: "§ 27-2115(f)(3)(i)", source: "law",
  },
  sale: {
    text: "One exception: when a sale or a new mortgage is due within 100 days and the owner files proof, the violation counts as corrected after 30 days instead of 70. In those cases the city must reinspect.",
    cite: "§ 27-2115(f)(6)", source: "law",
  },
  watchlist: {
    text: "For the rest of the year, class B and C violations in a building on the Certification Watchlist do not close on the owner's word alone. The city must first try to reinspect at least twice. Some kinds, such as pests, are left out.",
    cite: "§ 27-2115(f)(3)(iv)", source: "law",
  },
  challenge: {
    text: "If a tenant challenges the certification and a reinspection finds the problem, the violation stays open.",
    cite: "HPD guidance", source: "hpd",
  },
  notice: {
    text: "The city must mail a copy of the certification to anyone who complained, within 12 calendar days of receiving it.",
    cite: "§ 27-2115(f)(2)", source: "law",
  },
  fiveDays: {
    text: "The city's mailed form asks you to send it back within 5 days.",
    cite: "Form CIV-14, shown on page 9", source: "report",
  },
  court: {
    text: "If the person who complained tells the city a violation is not corrected and the city does not inspect, any tenant affected by the false certification can ask Housing Court to decide.",
    cite: "§ 27-2115(f)(4)", source: "law",
  },
  penalties: {
    text: "Penalties for a false certification are $50 to $250 for class A, $250 to $500 for class B and $500 to $1,000 for class C, for each violation.",
    cite: "2025 report", source: "report",
  },
  lead: {
    text: "Lead paint violations do not close just because time passes. The city needs the owner's proof.",
    cite: "2025 report", source: "report",
  },
  mold: {
    text: "Class B and C mold violations do not close just because time passes. The city needs to inspect.",
    cite: "2025 report", source: "report",
  },
  doors: {
    text: "For self-closing doors, the city tries to inspect before it closes the violation.",
    cite: "2025 report", source: "report",
  },
};

export const NUMBERS = {
  falseShare: {value: "32%", text: "of finished reinspections of class C repairs, the most serious kind, found the repair was not done in 2025", source: "report"},
  challenged: {value: "1%", text: "of certified class B and class C violations were challenged by a tenant in 2025", source: "report"},
};

export const CITY_PHONE = {number: "212-863-7250", what: "Code Enforcement Borough Office line printed on the city's form", source: "report"};
export const HOTLINE = {number: "311", tty: "212-504-4115", source: "hpd"};
export const COURT_HELP = {name: "Housing Court Answers", number: "212-962-4795", source: "courtHelp"};

/**
 * HPD borough offices. Only the Bronx challenge email appears on a city form we could
 * read, so only the Bronx has one here. Elsewhere, people use the email on their notice.
 */
export const OFFICES = {
  1: {borough: "Manhattan", phone: "212-863-5030", email: null, places: [["94 Old Broadway, 7th Floor", "New York, NY 10027"]]},
  2: {borough: "Bronx", phone: "212-863-7050", email: "BXtenantchallenge@hpd.nyc.gov", places: [["1932 Arthur Avenue, 3rd Floor", "Bronx, NY 10457"]]},
  3: {borough: "Brooklyn", phone: "212-863-8060", email: null, places: [["345 Adams Street", "Brooklyn, NY 11201"], ["701 Euclid Avenue", "Brooklyn, NY 11208", "phone 212-863-6620"]]},
  4: {borough: "Queens", phone: "212-863-5990", email: null, places: [["120-55 Queens Boulevard", "Kew Gardens, NY 11424"]]},
  5: {borough: "Staten Island", phone: "212-863-8100", email: null, places: [["10 Richmond Terrace", "Staten Island, NY 10301"]]},
};

export const sourceOf = key => SOURCES[key];
