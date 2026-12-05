"use strict";

// =====================================================================
// SITE CONTENT
// Tourist spots, events and history entries live in data/spots.json,
// data/events.json and data/history.json, so they can be updated without
// touching this code. data/README.md explains every field.
//
// The placeholders below are the fallback: they show only when a data
// file is missing or broken and no earlier copy is saved on the phone.
// Contacts, office hours and "last updated" are still set here.
// Do not publish unverified information.
//
// Logo: the Municipality's official seal is icons/malinao-logo.webp. If
// the file is missing, an "M" monogram shows in its place.
// =====================================================================
const siteData = {
  attractions: [
    {
      name: "Attraction 1 - replace with real name",
      description: "Description 1 - replace with real description.",
      photos: [],
      howToGetThere: "How to get there 1 - replace with real directions.",
      coordinates: null
    },
    {
      name: "Attraction 2 - replace with real name",
      description: "Description 2 - replace with real description.",
      photos: [],
      howToGetThere: "How to get there 2 - replace with real directions.",
      coordinates: null
    },
    {
      name: "Attraction 3 - replace with real name",
      description: "Description 3 - replace with real description.",
      photos: [],
      howToGetThere: "How to get there 3 - replace with real directions.",
      coordinates: null
    }
  ],
  events: [
    {
      date: "",
      endDate: "",
      startTime: "",
      endTime: "",
      name: "Event 1 - replace with real name",
      venue: "Venue 1 - replace with real venue"
    },
    {
      date: "",
      name: "Event 2 - replace with real name",
      venue: "Venue 2 - replace with real venue"
    },
    {
      date: "",
      name: "Event 3 - replace with real name",
      venue: "Venue 3 - replace with real venue"
    }
  ],
  research: [
    {
      id: "entry-1",
      year: "Year 1 - replace",
      title: "History entry 1 - replace with real title",
      summary: "Summary 1 - replace with a one or two sentence summary.",
      body: ["Entry text 1 - replace with the full entry, one paragraph per item."],
      photo: null,
      sources: [
        {
          author: "Surname, Given names - replace",
          year: "Year - replace",
          title: "Source title - replace",
          publisher: "Publisher or archive - replace",
          url: "",
          accessed: ""
        }
      ]
    },
    {
      id: "entry-2",
      year: "Year 2 - replace",
      title: "History entry 2 - replace with real title",
      summary: "Summary 2 - replace with a one or two sentence summary.",
      body: ["Entry text 2 - replace with the full entry, one paragraph per item."],
      photo: null,
      sources: [
        {
          author: "Surname, Given names - replace",
          year: "Year - replace",
          title: "Source title - replace",
          publisher: "Publisher or archive - replace",
          url: "",
          accessed: ""
        }
      ]
    },
    {
      id: "entry-3",
      year: "Year 3 - replace",
      title: "History entry 3 - replace with real title",
      summary: "Summary 3 - replace with a one or two sentence summary.",
      body: ["Entry text 3 - replace with the full entry, one paragraph per item."],
      photo: null,
      sources: [
        {
          author: "Surname, Given names - replace",
          year: "Year - replace",
          title: "Source title - replace",
          publisher: "Publisher or archive - replace",
          url: "",
          accessed: ""
        }
      ]
    }
  ],
  practicalInfo: {
    contactNumbers: [
      {
        label: "Label 1 - replace with real office name",
        number: "Contact number 1 - replace with real number"
      },
      {
        label: "Label 2 - replace with real office name",
        number: "Contact number 2 - replace with real number"
      }
    ],
    hallAddress: "Municipal hall address - replace with real address",
    officeHours: "Office hours - replace with real hours"
  },
  lastUpdated: "Last updated date - replace with real date"
};

// ---- Loading the data files. Each file is a list; items that lack what
// the page needs are skipped with a warning in the console, so one bad
// entry does not hide the rest. A missing, unreadable or wholly invalid
// file leaves that section on its placeholders.

const DATA_FILES = [
  { key: "attractions", url: "data/spots.json", check: validSpot },
  { key: "events", url: "data/events.json", check: validEvent },
  { key: "research", url: "data/history.json", check: validHistoryEntry }
];

// Long enough for a slow phone connection; the service worker usually
// answers at once.
const DATA_TIMEOUT_MS = 6000;

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

const textOf = (value) => (typeof value === "string" ? value.trim() : "");

// The spot fields that are plain text. Anything else in their place
// (a number, a list) is treated as empty.
const SPOT_TEXT_FIELDS = [
  "description", "howToGetThere", "barangay", "category", "entranceFee",
  "openingHours", "bestTimeToVisit", "difficulty", "accessibility"
];

function validSpot(item) {
  if (!isObject(item) || !isText(item.name)) return null;
  const spot = { ...item };
  SPOT_TEXT_FIELDS.forEach((key) => { spot[key] = textOf(item[key]); });
  const contact = isObject(item.contact) ? item.contact : {};
  spot.contact = { name: textOf(contact.name), phone: textOf(contact.phone), email: textOf(contact.email) };
  spot.sources = Array.isArray(item.sources)
    ? item.sources.filter((source) => isObject(source) && isText(source.title))
    : [];
  spot.photos = Array.isArray(item.photos) ? item.photos.filter((photo) => isObject(photo) && isText(photo.src)) : [];
  return spot;
}

function validEvent(item) {
  if (!isObject(item) || !isText(item.name)) return null;
  return { ...item, venue: typeof item.venue === "string" ? item.venue : "" };
}

function validHistoryEntry(item) {
  if (!isObject(item) || !isText(item.title) || typeof item.id !== "string" || !/^[A-Za-z0-9-]+$/.test(item.id)) {
    return null;
  }
  return {
    ...item,
    summary: typeof item.summary === "string" ? item.summary : "",
    body: Array.isArray(item.body) ? item.body.filter((paragraph) => typeof paragraph === "string") : [],
    sources: Array.isArray(item.sources) ? item.sources.filter(isObject) : []
  };
}

async function loadDataFile({ key, url, check }) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), DATA_TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: controller.signal, cache: "no-cache" });
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
    const list = await response.json();
    if (!Array.isArray(list)) throw new Error("the file must be a list in square brackets");

    const items = [];
    const seen = new Set();
    list.forEach((raw, index) => {
      const item = check(raw);
      if (!item) {
        console.warn(`${url}: item ${index + 1} is missing a required field and was skipped.`);
      } else if (key === "research" && seen.has(item.id)) {
        console.warn(`${url}: item ${index + 1} repeats the id "${item.id}" and was skipped.`);
      } else {
        if (key === "research") seen.add(item.id);
        items.push(item);
      }
    });
    if (list.length && !items.length) throw new Error("no usable items");
    siteData[key] = items;
  } catch (error) {
    console.warn(`${url} could not be used (${error.message}); showing the placeholders.`, error);
  } finally {
    window.clearTimeout(timer);
  }
}

// All three files load side by side; each falls back on its own.
const loadSiteData = () => Promise.all(DATA_FILES.map(loadDataFile));

// =====================================================================
// HELPERS
// =====================================================================

// A real phone number (digits, spaces, +, -, parentheses) becomes a
// tappable link. Placeholder text stays plain text.
const PHONE_PATTERN = /^\+?[\d\s()-]{7,}$/;

const ICONS = {
  chevron: '<path d="m9 6 6 6-6 6"/>',
  back: '<path d="m15 6-6 6 6 6"/>',
  pin: '<path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.3"/>',
  locate: '<circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="7.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22"/>',
  route:
    '<circle cx="5" cy="18" r="2.2"/><circle cx="19" cy="6" r="2.2"/>' +
    '<path class="route-path" d="M6.8 16.6C9 14 9.5 12 12 12s3-2 5.2-4.6"/>',
  photo:
    '<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/>' +
    '<path d="m4 17 5-4.5 4 3.5 2.5-2 4.5 3.5"/>',
  calendarAdd:
    '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M12 12.5v5M9.5 15h5"/>',
  quote: '<path d="M6 7h4v4c0 3-1.3 5-4 6M14 7h4v4c0 3-1.3 5-4 6"/>',
  external: '<path d="M14 5h5v5M19 5l-8 8M17 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h4"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 5.5V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v9.5a1 1 0 0 0 1 1h.5"/>',
  offline:
    '<path d="M8 18h9a4 4 0 0 0 1.2-7.8A6 6 0 0 0 7.1 8.6 4.7 4.7 0 0 0 8 18z"/><path d="m4 4 16 16"/>'
};

const $ = (id) => document.getElementById(id);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function icon(name, className) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  if (className) svg.setAttribute("class", className);
  svg.innerHTML = ICONS[name];
  return svg;
}

function link(href, className, text) {
  const node = el("a", className, text);
  node.href = href;
  return node;
}

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Ignores case and accents, so "pina" finds "piña".
const fold = (text) =>
  String(text || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const slugify = (text) => fold(text).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "event";

// ---- Dates. Event dates are calendar days in the Philippines, handled as
// UTC midnights so a visitor's own time zone never shifts them.

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]?\d|2[0-3]):([0-5]\d)$/;

function parseIso(iso) {
  if (!ISO_DATE.test(iso || "")) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCMonth() === m - 1 ? date : null;
}

const isoOf = (date) => date.toISOString().slice(0, 10);

function addDays(iso, days) {
  const date = parseIso(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return isoOf(date);
}

// Today in Malinao (UTC+8), whatever the visitor's clock says.
function todayIso() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type).value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function formatDay(iso, options) {
  return new Intl.DateTimeFormat("en-PH", { ...options, timeZone: "UTC" }).format(parseIso(iso));
}

const LONG_DAY = { weekday: "long", month: "long", day: "numeric", year: "numeric" };

function formatTime(time) {
  const match = TIME.exec(time || "");
  if (!match) return "";
  const date = new Date(Date.UTC(2000, 0, 1, Number(match[1]), Number(match[2])));
  return new Intl.DateTimeFormat("en-PH", { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(date);
}

// =====================================================================
// TOURIST SPOTS
// =====================================================================

function photoPlaceholder() {
  const box = el("div", "photo-placeholder");
  box.appendChild(icon("photo"));
  box.appendChild(el("span", "", "Photo placeholder"));
  return box;
}

// A spot's photos, in order. Entries with no "src" are skipped, and the
// older single "photo" field still works.
function spotPhotos(item) {
  const list = Array.isArray(item.photos) ? item.photos : [];
  const photos = list
    .map((photo) => (typeof photo === "string" ? { src: photo } : photo))
    .filter((photo) => photo && photo.src);
  if (!photos.length && item.photo) photos.push({ src: item.photo, alt: item.photoAlt });
  return photos;
}

// Below this width the gallery is a one-photo-at-a-time swipe; matches the
// 45em breakpoint in style.css.
const PHONE_SCREEN = "(max-width: 44.99em)";

// How wide a photo shows on wider screens: the first photo, and an
// unpaired last one, run the full width; the rest sit in pairs.
function photoWidthOnPage(index, count) {
  const fullWidth = index === 0 || (index === count - 1 && index % 2 === 1);
  return fullWidth ? "min(56rem, 100vw)" : "min(28rem, 50vw)";
}

// A photo with an 800 px copy ("small") and a 1600 px one ("src").
// Phones always get the small copy, whatever their screen density;
// wider screens pick the one that fits the space the photo fills.
function buildPicture(photo, sizes) {
  const picture = el("picture");
  const img = el("img");
  const small = textOf(photo.small);
  if (small) {
    const phone = el("source");
    phone.media = PHONE_SCREEN;
    phone.srcset = small;
    phone.type = "image/webp";
    picture.appendChild(phone);
    img.srcset = `${small} 800w, ${photo.src} 1600w`;
    img.sizes = sizes;
  }
  img.src = photo.src;
  picture.appendChild(img);
  return picture;
}

// Phones: swipe sideways through the photos, with dots to jump between
// them. Wider screens: CSS lays the same list out as a grid. Each photo's
// credit sits under it.
function buildGallery(item, { eager = false } = {}) {
  const photos = spotPhotos(item);
  const figure = el("figure", "spot-gallery");

  if (!photos.length) {
    figure.classList.add("is-empty");
    figure.appendChild(photoPlaceholder());
    return figure;
  }

  const track = el("ul", "gallery-track");
  track.setAttribute("aria-label", `Photos of ${item.name}`);

  photos.forEach((photo, index) => {
    const slide = el("li", "gallery-slide");
    const frame = el("div", "gallery-frame");
    const picture = buildPicture(photo, photoWidthOnPage(index, photos.length));
    const img = picture.querySelector("img");
    img.alt = photo.alt || `${item.name}, photo ${index + 1}`;
    img.loading = eager && index === 0 ? "eager" : "lazy";
    img.decoding = "async";
    img.addEventListener("error", () => picture.replaceWith(photoPlaceholder()), { once: true });
    frame.appendChild(picture);
    slide.appendChild(frame);
    const credit = textOf(photo.credit);
    if (credit) {
      slide.appendChild(el("p", "photo-credit", credit));
    } else {
      console.warn(`${item.name}, photo ${index + 1} has no credit. Add one in data/spots.json and images/CREDITS.md.`);
    }
    track.appendChild(slide);
  });
  figure.appendChild(track);

  if (photos.length > 1) {
    figure.classList.add("has-many");
    track.tabIndex = 0;

    const dots = el("div", "gallery-dots");
    const buttons = photos.map((_, index) => {
      const dot = el("button", "gallery-dot");
      dot.type = "button";
      dot.setAttribute("aria-label", `Show photo ${index + 1} of ${photos.length}`);
      dot.addEventListener("click", () => {
        track.scrollTo({
          left: track.children[index].offsetLeft,
          behavior: prefersReducedMotion() ? "auto" : "smooth"
        });
      });
      dots.appendChild(dot);
      return dot;
    });
    figure.appendChild(dots);

    // Mark the dot for the photo that is showing.
    let ticking = false;
    const markCurrent = () => {
      ticking = false;
      const slides = Array.from(track.children);
      let current = 0;
      slides.forEach((slide, index) => {
        if (Math.abs(slide.offsetLeft - track.scrollLeft) <
            Math.abs(slides[current].offsetLeft - track.scrollLeft)) {
          current = index;
        }
      });
      const scrolls = track.scrollWidth > track.clientWidth + 2;
      if (scrolls && track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) {
        current = slides.length - 1;
      }
      buttons.forEach((dot, index) => dot.setAttribute("aria-current", String(index === current)));
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(markCurrent);
      }
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    // The gallery is not on the page yet: mark the first photo now and
    // re-check once it has been laid out.
    buttons.forEach((dot, index) => dot.setAttribute("aria-current", String(index === 0)));
    onScroll();
  }

  return figure;
}

function buildDirections(item, open) {
  const directions = el("details", "directions");
  directions.open = Boolean(open);
  const summary = el("summary");
  summary.appendChild(icon("route", "route-icon"));
  summary.appendChild(el("span", "", "How to get there"));
  summary.appendChild(icon("chevron", "chevron-icon"));
  directions.appendChild(summary);
  directions.appendChild(el("p", "directions-body", item.howToGetThere));
  const place = spotLocation(item);
  if (place) directions.appendChild(buildMapTools(item, place));
  return directions;
}

// A spot's map location, or null when it has none or the numbers are not
// a real latitude and longitude.
function spotLocation(item) {
  // "location" is the field's earlier name and still works.
  const place = item.coordinates || item.location;
  if (!place) return null;
  const lat = Number(place.lat);
  const lng = Number(place.lng);
  const valid = Number.isFinite(lat) && Number.isFinite(lng) &&
    Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && !(lat === 0 && lng === 0);
  return valid ? { lat, lng } : null;
}

// Google Maps starts the route from the visitor's own position: the
// link carries only the spot's location, never the visitor's.
function mapsDirectionsUrl(place) {
  const params = new URLSearchParams({ api: "1", destination: `${place.lat},${place.lng}` });
  return `https://www.google.com/maps/dir/?${params}`;
}

const EARTH_RADIUS_KM = 6371;
const toRadians = (degrees) => (degrees * Math.PI) / 180;

// Straight-line distance in kilometres between two points.
function distanceKm(from, to) {
  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
}

const COMPASS = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];

// Which way the spot lies from the visitor, as one of eight compass points.
function compassDirection(from, to) {
  const y = Math.sin(toRadians(to.lng - from.lng)) * Math.cos(toRadians(to.lat));
  const x = Math.cos(toRadians(from.lat)) * Math.sin(toRadians(to.lat)) -
    Math.sin(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.cos(toRadians(to.lng - from.lng));
  const bearing = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  return COMPASS[Math.round(bearing / 45) % 8];
}

function distanceText(km) {
  if (km < 1) return `about ${Math.round(km * 1000 / 10) * 10} m`;
  return `about ${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
}

const LOCATE_ERRORS = {
  1: "Location is off for this site. Allow it in your browser's settings, or use Google Maps.",
  2: "Your phone couldn't find where you are. Try again outside, or use Google Maps.",
  3: "Finding you took too long. Try again, or use Google Maps."
};

// "Open in Google Maps" and "How far is it from me?". The visitor's
// position is used once, on this phone, and is not stored or sent.
function buildMapTools(item, place) {
  const tools = el("div", "map-tools");

  const maps = link(mapsDirectionsUrl(place), "pill-button map-open");
  maps.target = "_blank";
  maps.rel = "noopener noreferrer";
  maps.appendChild(icon("pin"));
  maps.appendChild(el("span", "", "Open in Google Maps"));
  maps.appendChild(el("span", "visually-hidden", ` for directions to ${item.name} (opens in a new tab)`));
  tools.appendChild(maps);

  const status = el("p", "map-distance");
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");

  if ("geolocation" in navigator) {
    const locate = el("button", "pill-button pill-quiet map-locate");
    locate.type = "button";
    locate.appendChild(icon("locate"));
    locate.appendChild(el("span", "", "How far is it from me?"));
    locate.addEventListener("click", () => {
      locate.disabled = true;
      status.textContent = "Finding where you are…";
      navigator.geolocation.getCurrentPosition(
        (position) => {
          locate.disabled = false;
          const here = { lat: position.coords.latitude, lng: position.coords.longitude };
          const km = distanceKm(here, place);
          status.textContent = km < 0.05
            ? "You're there."
            : `${item.name} is ${distanceText(km)} ${compassDirection(here, place)} of you, in a straight line. The road is longer.`;
        },
        (error) => {
          locate.disabled = false;
          status.textContent = LOCATE_ERRORS[error.code] || LOCATE_ERRORS[2];
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
      );
    });
    tools.appendChild(locate);
  }

  tools.appendChild(status);
  return tools;
}

const spotHref = (index) => `#spot/${index + 1}`;

// Each spot is a stop on the river: name first, then photos, description
// and directions. The name opens the spot's own page; so does a tap on a
// photo.
function buildSpot(item, index) {
  const spot = el("article", "spot stop");
  spot.dataset.index = String(index);

  const name = el("h3", "spot-name");
  name.appendChild(link(spotHref(index), "spot-link", item.name));
  spot.appendChild(name);

  const gallery = buildGallery(item);
  gallery.classList.add("is-link");
  gallery.addEventListener("click", (event) => {
    if (event.target.closest(".gallery-dot")) return;
    window.location.hash = spotHref(index);
  });
  spot.appendChild(gallery);

  spot.appendChild(el("p", "spot-desc", item.description));
  spot.appendChild(buildDirections(item, false));
  return spot;
}

function renderAttractions(query = "") {
  const list = $("attractions-list");
  const status = $("attractions-status");
  if (!list) return;

  const term = query.trim();
  const needle = fold(term);
  const matches = siteData.attractions
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => !needle ||
      fold(`${item.name} ${item.description} ${item.barangay || ""} ${item.category || ""}`).includes(needle));

  list.replaceChildren(...matches.map(({ item, index }) => buildSpot(item, index)));

  if (status) {
    if (!term) {
      status.textContent = "";
    } else if (matches.length === 0) {
      status.textContent = `No spots match “${term}”. Try another name or clear the search.`;
    } else {
      const total = siteData.attractions.length;
      status.textContent = `Showing ${matches.length} of ${total} spots for “${term}”.`;
    }
  }
}

// =====================================================================
// MAP OF THE SPOTS: Leaflet with OpenStreetMap, or, with no connection,
// the spots listed by barangay
// =====================================================================

// Leaflet loads from unpkg only when the map scrolls into view. The
// integrity hashes make the browser refuse any copy that has been altered.
const LEAFLET = {
  css: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css",
  cssHash: "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=",
  js: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
  jsHash: "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo="
};
const LEAFLET_TIMEOUT_MS = 10000;

const PIN_SVG =
  '<svg viewBox="0 0 32 40" aria-hidden="true" focusable="false">' +
  '<path class="spot-pin-body" d="M16 38S3 24.6 3 14.5a13 13 0 0 1 26 0C29 24.6 16 38 16 38z"/>' +
  '<circle class="spot-pin-dot" cx="16" cy="14.5" r="5"/></svg>';

let leafletLoading = null;

function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (leafletLoading) return leafletLoading;

  leafletLoading = new Promise((resolve, reject) => {
    if (!document.querySelector("link[data-leaflet]")) {
      const css = el("link");
      css.rel = "stylesheet";
      css.href = LEAFLET.css;
      css.integrity = LEAFLET.cssHash;
      css.crossOrigin = "anonymous";
      css.dataset.leaflet = "";
      // Before style.css, so the site's own map styles win.
      document.head.insertBefore(css, document.querySelector('link[rel="stylesheet"]'));
    }
    const script = el("script");
    const fail = (reason) => {
      window.clearTimeout(timer);
      script.remove();
      leafletLoading = null;
      reject(new Error(reason));
    };
    const timer = window.setTimeout(() => fail("Leaflet took too long to load"), LEAFLET_TIMEOUT_MS);
    script.src = LEAFLET.js;
    script.integrity = LEAFLET.jsHash;
    script.crossOrigin = "anonymous";
    script.onload = () => {
      window.clearTimeout(timer);
      if (window.L) resolve(window.L);
      else fail("Leaflet loaded but did not start");
    };
    script.onerror = () => fail("Leaflet could not be downloaded");
    document.head.appendChild(script);
  });
  return leafletLoading;
}

// Spots that have map coordinates, with their place in the list.
const pinnedSpots = () => siteData.attractions
  .map((item, index) => ({ item, index, place: spotLocation(item) }))
  .filter(({ place }) => place);

const NO_BARANGAY = "Barangay not listed";

// Every spot, grouped by barangay in alphabetical order, spots without a
// barangay last.
function spotsByBarangay() {
  const groups = new Map();
  siteData.attractions.forEach((item, index) => {
    const barangay = textOf(item.barangay) || NO_BARANGAY;
    if (!groups.has(barangay)) groups.set(barangay, []);
    groups.get(barangay).push({ item, index });
  });
  const byName = (a, b) => a.localeCompare(b, "en", { sensitivity: "base" });
  return Array.from(groups.entries())
    .sort(([a], [b]) => (a === NO_BARANGAY) - (b === NO_BARANGAY) || byName(a, b))
    .map(([barangay, spots]) => ({ barangay, spots: spots.sort((a, b) => byName(a.item.name, b.item.name)) }));
}

function buildBarangayList(message) {
  const wrap = el("div", "map-fallback");
  wrap.appendChild(el("p", "map-note", message));
  spotsByBarangay().forEach(({ barangay, spots }) => {
    const group = el("div", "barangay-group");
    group.appendChild(el("h4", "barangay-name", barangay));
    const list = el("ul", "barangay-spots");
    spots.forEach(({ item, index }) => {
      const entry = el("li");
      entry.appendChild(link(spotHref(index), "", item.name));
      const category = textOf(item.category);
      if (category) entry.appendChild(el("span", "barangay-spot-category", category));
      list.appendChild(entry);
    });
    group.appendChild(list);
    wrap.appendChild(group);
  });
  return wrap;
}

const spotMap = { area: null, map: null, observer: null, resize: null };

function clearSpotMap() {
  if (spotMap.observer) spotMap.observer.disconnect();
  if (spotMap.resize) spotMap.resize.disconnect();
  if (spotMap.map) spotMap.map.remove();
  spotMap.observer = spotMap.resize = spotMap.map = null;
}

function showSpotList(message) {
  clearSpotMap();
  spotMap.area.replaceChildren(buildBarangayList(message));
}

// Pins in the Spots colour; tapping one, or pressing Enter on it, opens
// the spot's page. The first view fits every pin.
function drawSpotMap(L, box, pins) {
  const reduce = prefersReducedMotion();
  const map = L.map(box, {
    scrollWheelZoom: false,
    zoomAnimation: !reduce,
    fadeAnimation: !reduce,
    markerZoomAnimation: !reduce
  });
  spotMap.map = map;
  map.attributionControl.setPrefix(false);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
  }).addTo(map);

  // The view comes first: Leaflet only puts markers on a map that has one.
  if (pins.length === 1) {
    map.setView([pins[0].place.lat, pins[0].place.lng], 15);
  } else {
    map.fitBounds(L.latLngBounds(pins.map(({ place }) => [place.lat, place.lng])), { padding: [36, 36], maxZoom: 16 });
  }

  const icon = L.divIcon({ className: "spot-pin", html: PIN_SVG, iconSize: [32, 40], iconAnchor: [16, 38] });
  pins.forEach(({ item, index, place }) => {
    const marker = L.marker([place.lat, place.lng], { icon, title: item.name, keyboard: true, riseOnHover: true });
    marker.on("click", () => { window.location.hash = spotHref(index); });
    marker.addTo(map);
    const pin = marker.getElement();
    if (pin) {
      pin.setAttribute("role", "link");
      pin.setAttribute("aria-label", `${item.name}: open the spot's page`);
      // Leaflet lets a pin take focus but does nothing on Enter.
      pin.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          window.location.hash = spotHref(index);
        }
      });
    }
  });

  spotMap.resize = new ResizeObserver(() => map.invalidateSize());
  spotMap.resize.observe(box);
}

function renderSpotMap() {
  if (!spotMap.area) return;
  clearSpotMap();

  if (!navigator.onLine) {
    showSpotList("You're offline, so the map can't load. Here are the spots by barangay.");
    return;
  }
  const pins = pinnedSpots();
  if (!pins.length) {
    spotMap.area.replaceChildren(el("p", "map-note", "The map will show the spots once their map coordinates are added."));
    return;
  }

  const box = el("div", "spot-map");
  box.setAttribute("role", "region");
  box.setAttribute("aria-label", "Map of the tourist spots. Each pin opens a spot's page.");
  const loading = el("p", "map-loading", "Loading the map…");
  box.appendChild(loading);
  spotMap.area.replaceChildren(box);

  // Load Leaflet and the map tiles only once the map is about to be seen,
  // and only then measure it, so the pins fit the real size.
  spotMap.observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    spotMap.observer.disconnect();
    spotMap.observer = null;
    loadLeaflet()
      .then((L) => {
        if (!box.isConnected) return;
        loading.remove();
        drawSpotMap(L, box, pins);
      })
      .catch((error) => {
        console.warn(`The spot map could not load (${error.message}); showing the list instead.`);
        if (box.isConnected) showSpotList("The map couldn't load. Here are the spots by barangay.");
      });
  }, { rootMargin: "300px 0px" });
  spotMap.observer.observe(box);
}

function setupSpotMap() {
  spotMap.area = $("spot-map-area");
  if (!spotMap.area) return;
  renderSpotMap();
  window.addEventListener("online", renderSpotMap);
  window.addEventListener("offline", renderSpotMap);
}

// =====================================================================
// EVENTS: calendar, list and "Add to calendar"
// =====================================================================

// Events with their first and last day worked out, dated ones first in
// date order, undated ones after in the order they are listed.
function allEvents() {
  return siteData.events
    .map((item, index) => {
      const start = parseIso(item.date) ? item.date : null;
      let end = start && parseIso(item.endDate) ? item.endDate : start;
      if (end && end < start) end = start;
      return { ...item, index, start, end };
    })
    .sort((a, b) => {
      if (a.start && b.start) return a.start < b.start ? -1 : a.start > b.start ? 1 : a.index - b.index;
      if (a.start) return -1;
      if (b.start) return 1;
      return a.index - b.index;
    });
}

// The next event that has not ended yet.
function nextEvent() {
  const today = todayIso();
  return allEvents().find((item) => item.start && item.end >= today) || null;
}

function eventDateText(item) {
  if (!item.start) return "Date to be announced";
  let text;
  if (item.end === item.start) {
    text = formatDay(item.start, LONG_DAY);
  } else {
    const sameYear = item.start.slice(0, 4) === item.end.slice(0, 4);
    const from = formatDay(item.start, sameYear
      ? { weekday: "long", month: "long", day: "numeric" }
      : LONG_DAY);
    text = `${from} to ${formatDay(item.end, LONG_DAY)}`;
  }
  const start = formatTime(item.startTime);
  const end = formatTime(item.endTime);
  if (start && end) text += `, ${start} to ${end}`;
  else if (start) text += `, ${start}`;
  return text;
}

const calendar = { year: 0, month: 0, selected: null };

function eventsOn(iso) {
  return allEvents().filter((item) => item.start && item.start <= iso && iso <= item.end);
}

function showCalendarMonth(iso) {
  calendar.year = Number(iso.slice(0, 4));
  calendar.month = Number(iso.slice(5, 7)) - 1;
}

function setupCalendar() {
  const root = $("events-calendar");
  if (!root) return;

  const next = nextEvent();
  showCalendarMonth(next ? next.start : todayIso());

  const head = el("div", "cal-head");
  const prev = el("button", "icon-button cal-prev");
  prev.type = "button";
  prev.setAttribute("aria-label", "Previous month");
  prev.appendChild(icon("back"));
  const title = el("h3", "cal-title");
  title.id = "cal-title";
  title.setAttribute("aria-live", "polite");
  const nextButton = el("button", "icon-button cal-next");
  nextButton.type = "button";
  nextButton.setAttribute("aria-label", "Next month");
  nextButton.appendChild(icon("chevron"));
  head.append(prev, title, nextButton);

  const table = el("table", "cal-grid");
  table.setAttribute("aria-labelledby", "cal-title");
  const headRow = el("tr");
  ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].forEach((day) => {
    const th = el("th");
    th.scope = "col";
    const abbr = el("abbr", "", day.slice(0, 1));
    abbr.title = day;
    th.appendChild(abbr);
    headRow.appendChild(th);
  });
  const thead = el("thead");
  thead.appendChild(headRow);
  table.append(thead, el("tbody"));

  const note = el("p", "cal-note");
  note.id = "cal-note";

  root.replaceChildren(head, table, note);

  const move = (step) => {
    const date = new Date(Date.UTC(calendar.year, calendar.month + step, 1));
    calendar.year = date.getUTCFullYear();
    calendar.month = date.getUTCMonth();
    renderCalendar();
  };
  prev.addEventListener("click", () => move(-1));
  nextButton.addEventListener("click", () => move(1));

  table.addEventListener("click", (event) => {
    const day = event.target.closest(".cal-day[data-date]");
    if (day) selectEventDay(calendar.selected === day.dataset.date ? null : day.dataset.date, true);
  });

  const showAll = $("events-show-all");
  if (showAll) {
    showAll.addEventListener("click", () => {
      const focusDay = calendar.selected;
      selectEventDay(null, true);
      const day = root.querySelector(`.cal-day[data-date="${focusDay}"]`);
      if (day) day.focus();
    });
  }

  renderCalendar();
}

function renderCalendar() {
  const root = $("events-calendar");
  if (!root || !root.firstChild) return;
  const { year, month } = calendar;
  const first = new Date(Date.UTC(year, month, 1));
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const today = todayIso();
  const focused = document.activeElement && document.activeElement.dataset
    ? document.activeElement.dataset.date
    : null;

  root.querySelector(".cal-title").textContent =
    new Intl.DateTimeFormat("en-PH", { month: "long", year: "numeric", timeZone: "UTC" }).format(first);

  const tbody = root.querySelector("tbody");
  const rows = [];
  let row = el("tr");
  for (let blank = 0; blank < first.getUTCDay(); blank += 1) row.appendChild(el("td"));

  let eventDays = 0;
  for (let day = 1; day <= daysInMonth; day += 1) {
    const iso = isoOf(new Date(Date.UTC(year, month, day)));
    const events = eventsOn(iso);
    const cell = el("td");
    let mark;
    if (events.length) {
      eventDays += 1;
      mark = el("button", "cal-day has-event", String(day));
      mark.type = "button";
      mark.dataset.date = iso;
      const count = events.length === 1 ? "1 event" : `${events.length} events`;
      mark.setAttribute("aria-label", `${formatDay(iso, { weekday: "long", month: "long", day: "numeric" })}, ${count}`);
      mark.setAttribute("aria-pressed", String(calendar.selected === iso));
    } else {
      mark = el("span", "cal-day", String(day));
    }
    if (iso === today) {
      mark.classList.add("is-today");
      mark.setAttribute("aria-current", "date");
    }
    cell.appendChild(mark);
    row.appendChild(cell);
    if (row.children.length === 7) {
      rows.push(row);
      row = el("tr");
    }
  }
  if (row.children.length) {
    while (row.children.length < 7) row.appendChild(el("td"));
    rows.push(row);
  }
  tbody.replaceChildren(...rows);

  root.querySelector(".cal-note").textContent = eventDays
    ? "Days with events are marked. Tap one to see its events."
    : "No events dated this month.";

  if (focused) {
    const again = root.querySelector(`.cal-day[data-date="${focused}"]`);
    if (again) again.focus();
  }
}

// Picks a day on the calendar (or none) and filters the list to match.
function selectEventDay(iso, announce) {
  calendar.selected = iso;
  if (iso) showCalendarMonth(iso);
  renderCalendar();
  renderEvents();

  const status = $("events-status");
  if (announce && status) {
    if (!iso) {
      status.textContent = "Showing all events.";
    } else {
      const count = eventsOn(iso).length;
      status.textContent = `${count === 1 ? "1 event" : `${count} events`} on ${formatDay(iso, LONG_DAY)}.`;
    }
  }
}

function renderEvents() {
  const list = $("events-list");
  if (!list) return;

  const selected = calendar.selected;
  const events = selected ? eventsOn(selected) : allEvents();

  const filter = $("events-filter");
  if (filter) {
    filter.hidden = !selected;
    if (selected) $("events-filter-text").textContent = `Events on ${formatDay(selected, LONG_DAY)}`;
  }

  if (!events.length) {
    list.replaceChildren(el("li", "event-empty", "No events listed yet."));
    return;
  }

  list.replaceChildren(
    ...events.map((item) => {
      const row = el("li", "event stop");
      row.appendChild(el("p", "event-date", eventDateText(item)));
      row.appendChild(el("h3", "event-name", item.name));

      const venue = el("p", "event-venue");
      venue.appendChild(el("span", "field-label", "Venue: "));
      venue.appendChild(document.createTextNode(item.venue));
      row.appendChild(venue);

      if (item.start) {
        const add = el("button", "pill-button add-to-calendar");
        add.type = "button";
        add.appendChild(icon("calendarAdd"));
        add.appendChild(el("span", "", "Add to calendar"));
        add.setAttribute("aria-label", `Add ${item.name} to your calendar`);
        add.addEventListener("click", () => downloadIcs(item));
        row.appendChild(add);
      }
      return row;
    })
  );
}

// ---- .ics file (RFC 5545), opened by phone and desktop calendar apps.

function icsText(value) {
  return String(value || "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

// Lines longer than 75 bytes continue on the next line after a space.
function icsFold(line) {
  const encoder = new TextEncoder();
  const parts = [];
  let current = "";
  let bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (bytes + size > (parts.length ? 74 : 75)) {
      parts.push(current);
      current = "";
      bytes = 0;
    }
    current += char;
    bytes += size;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

const icsDate = (iso) => iso.replace(/-/g, "");

// Philippine time is UTC+8 all year round.
function icsUtc(iso, time) {
  const [, h, m] = TIME.exec(time);
  const [y, mo, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, mo - 1, d, Number(h) - 8, Number(m)))
    .toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function buildIcs(item) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Municipality of Malinao Aklan//Tourism site//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${item.start}-${slugify(item.name)}@malinao-tourism`,
    `DTSTAMP:${stamp}`
  ];

  if (TIME.test(item.startTime || "")) {
    lines.push(`DTSTART:${icsUtc(item.start, item.startTime)}`);
    if (TIME.test(item.endTime || "")) lines.push(`DTEND:${icsUtc(item.end, item.endTime)}`);
  } else {
    lines.push(`DTSTART;VALUE=DATE:${icsDate(item.start)}`);
    lines.push(`DTEND;VALUE=DATE:${icsDate(addDays(item.end, 1))}`);
  }

  lines.push(`SUMMARY:${icsText(item.name)}`);
  if (item.venue) lines.push(`LOCATION:${icsText(`${item.venue}, Malinao, Aklan`)}`);
  lines.push(`DESCRIPTION:${icsText(`${item.name}, Malinao, Aklan. Details: malinao-aklan.gov.ph`)}`);
  lines.push("END:VEVENT", "END:VCALENDAR");
  return `${lines.map(icsFold).join("\r\n")}\r\n`;
}

function downloadIcs(item) {
  const blob = new Blob([buildIcs(item)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = el("a");
  anchor.href = url;
  anchor.download = `${slugify(item.name)}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// =====================================================================
// HISTORY AND RESEARCH
// =====================================================================

const researchEntries = () => (Array.isArray(siteData.research) ? siteData.research : []);
const researchHref = (entry) => `#research/${entry.id}`;

// The timeline: each entry is a stop on the river, oldest first as listed.
function renderResearch() {
  const list = $("research-timeline");
  if (!list) return;

  const entries = researchEntries();
  if (!entries.length) {
    list.replaceChildren(el("li", "event-empty", "History entries will appear here."));
    return;
  }

  list.replaceChildren(
    ...entries.map((entry) => {
      const item = el("li", "timeline-entry stop");
      item.appendChild(el("p", "timeline-year", entry.year));
      const body = el("div", "timeline-body");
      const title = el("h3", "timeline-title");
      title.appendChild(link(researchHref(entry), "timeline-link", entry.title));
      body.appendChild(title);
      body.appendChild(el("p", "timeline-summary", entry.summary));
      const count = (entry.sources || []).length;
      body.appendChild(el("p", "timeline-meta", count === 1 ? "1 source" : `${count} sources`));
      item.appendChild(body);
      return item;
    })
  );
}

// ---- Citations. Each is a list of pieces so the title can be set in
// italics on screen and when pasted into a word processor.

function initials(given) {
  return given
    .trim()
    .split(/\s+/)
    .filter((name) => /^\p{L}/u.test(name))
    .map((name) => name.split("-").filter(Boolean).map((part) => `${part.charAt(0).toUpperCase()}.`).join("-"))
    .join(" ");
}

const withStop = (text) => (/[.?!]$/.test(text) ? text : `${text}.`);

// "Surname, Given names" -> APA "Surname, G. N."; organisations stay as written.
function apaAuthor(author) {
  const [surname, given] = author.split(/,(.+)/);
  return given ? `${surname.trim()}, ${initials(given)}` : author.trim();
}

const MLA_MONTHS = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];

function mlaDate(iso) {
  const date = parseIso(iso);
  return date ? `${date.getUTCDate()} ${MLA_MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}` : "";
}

// The title in italics; the full stop after it is not.
function titleParts(title) {
  const text = (title || "Untitled").trim();
  return /[.?!]$/.test(text) ? [{ text, italic: true }] : [{ text, italic: true }, { text: "." }];
}

function apaCitation(source) {
  const parts = [];
  if (source.author) parts.push({ text: `${withStop(apaAuthor(source.author))} ` });
  parts.push({ text: `(${source.year || "n.d."}). ` });
  parts.push(...titleParts(source.title));
  if (source.publisher) parts.push({ text: ` ${withStop(source.publisher)}` });
  if (source.url) parts.push({ text: ` ${source.url}` });
  return parts;
}

function mlaCitation(source) {
  const parts = [];
  if (source.author) parts.push({ text: `${withStop(source.author.trim())} ` });
  parts.push(...titleParts(source.title));
  const tail = [source.publisher, source.year, source.url && source.url.replace(/^https?:\/\//, "")]
    .filter(Boolean)
    .join(", ");
  if (tail) parts.push({ text: ` ${withStop(tail)}` });
  const accessed = mlaDate(source.accessed);
  if (accessed && source.url) parts.push({ text: ` Accessed ${accessed}.` });
  return parts;
}

const citationText = (parts) => parts.map((part) => part.text).join("");

function citationHtml(parts) {
  const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return parts.map((part) => (part.italic ? `<i>${escape(part.text)}</i>` : escape(part.text))).join("");
}

function citationNode(parts, className) {
  const node = el("p", className);
  parts.forEach((part) => node.appendChild(part.italic ? el("i", "", part.text) : document.createTextNode(part.text)));
  return node;
}

async function copyCitation(parts) {
  const text = citationText(parts);
  try {
    if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/plain": new Blob([text], { type: "text/plain" }),
          "text/html": new Blob([citationHtml(parts)], { type: "text/html" })
        })
      ]);
      return true;
    }
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    return false;
  }
}

// The "Cite this source" sheet: APA and MLA, each with a copy button.
function openCiteSheet(source, opener) {
  const dialog = $("cite-dialog");
  const body = $("cite-body");
  const status = $("cite-status");
  if (!dialog || !body) return;

  const styles = [
    { name: "APA", edition: "APA, 7th edition", parts: apaCitation(source) },
    { name: "MLA", edition: "MLA, 9th edition", parts: mlaCitation(source) }
  ];

  body.replaceChildren(
    el("p", "sheet-source", source.title || "Untitled"),
    ...styles.map((style) => {
      const block = el("section", "citation");
      block.setAttribute("aria-label", style.edition);
      block.appendChild(el("h3", "citation-style", style.edition));
      block.appendChild(citationNode(style.parts, "citation-text"));
      const copy = el("button", "pill-button citation-copy");
      copy.type = "button";
      copy.appendChild(icon("copy"));
      const label = el("span", "", `Copy ${style.name}`);
      copy.appendChild(label);
      copy.addEventListener("click", async () => {
        const done = await copyCitation(style.parts);
        label.textContent = done ? "Copied" : "Copy failed";
        status.textContent = done
          ? `${style.name} citation copied.`
          : `Could not copy. Select the ${style.name} citation and copy it yourself.`;
        window.setTimeout(() => { label.textContent = `Copy ${style.name}`; }, 2000);
      });
      block.appendChild(copy);
      return block;
    })
  );
  status.textContent = "";

  dialog.returnFocus = opener || null;
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}

function setupCiteDialog() {
  const dialog = $("cite-dialog");
  if (!dialog) return;
  const close = () => {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  };
  dialog.querySelector(".sheet-close").addEventListener("click", close);
  // A tap on the dimmed page around the sheet closes it.
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) close();
  });
  dialog.addEventListener("close", () => {
    if (dialog.returnFocus && dialog.returnFocus.isConnected) dialog.returnFocus.focus();
  });
}

// =====================================================================
// DETAIL PAGES: a spot's own page and history entries
// =====================================================================

function backLink(href, text) {
  const back = link(href, "back-link");
  back.appendChild(icon("back"));
  back.appendChild(el("span", "", text));
  back.addEventListener("click", (event) => {
    // Came here from the list: go back, so the list returns to where it was.
    if (router.cameFromPage) {
      event.preventDefault();
      window.history.back();
    }
  });
  return back;
}

// The facts listed on a spot's page, in this order. A fact with nothing
// in it is left off.
const SPOT_FACTS = [
  { key: "barangay", label: "Barangay" },
  { key: "category", label: "Category" },
  { key: "coordinates", label: "Coordinates", value: coordinatesText },
  { key: "entranceFee", label: "Entrance fee" },
  { key: "openingHours", label: "Opening hours" },
  { key: "bestTimeToVisit", label: "Best time to visit" },
  { key: "difficulty", label: "How hard to reach" },
  { key: "accessibility", label: "Accessibility" },
  { key: "contact", label: "Contact", value: contactNode }
];

function coordinatesText(item) {
  const place = spotLocation(item);
  if (!place) return null;
  const part = (value, positive, negative) => `${Math.abs(value)}° ${value >= 0 ? positive : negative}`;
  return `${part(place.lat, "N", "S")}, ${part(place.lng, "E", "W")}`;
}

// Name, phone and email, each on its own line; the phone and email can be
// tapped.
function contactNode(item) {
  const contact = isObject(item.contact) ? item.contact : {};
  const name = textOf(contact.name);
  const phone = textOf(contact.phone);
  const email = textOf(contact.email);
  if (!name && !phone && !email) return null;

  const lines = el("span", "spot-contact");
  if (name) lines.appendChild(el("span", "", name));
  if (phone) {
    lines.appendChild(PHONE_PATTERN.test(phone)
      ? link(`tel:${phone.replace(/[^\d+]/g, "")}`, "", phone)
      : el("span", "", phone));
  }
  if (email) {
    lines.appendChild(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? link(`mailto:${email}`, "", email) : el("span", "", email));
  }
  return lines;
}

// A titled part of a spot's page.
function detailSection(id, title, content) {
  const section = el("section", "detail-section");
  section.setAttribute("aria-labelledby", id);
  const heading = el("h2", "detail-section-title", title);
  heading.id = id;
  section.append(heading, content);
  return section;
}

function buildSpotFacts(item) {
  const list = el("dl", "spot-facts");
  SPOT_FACTS.forEach(({ key, label, value }) => {
    const content = value ? value(item) : textOf(item[key]);
    if (!content) return;
    const row = el("div", "spot-fact");
    row.appendChild(el("dt", "", label));
    const answer = el("dd");
    answer.append(content);
    row.appendChild(answer);
    list.appendChild(row);
  });
  return list.children.length ? detailSection("spot-facts-title", "Details", list) : null;
}

// Where the spot's details come from, each with the date it was checked.
function buildSpotSources(item) {
  const sources = (Array.isArray(item.sources) ? item.sources : [])
    .filter((source) => isObject(source) && isText(source.title));
  if (!sources.length) return null;

  const list = el("ol", "source-list");
  sources.forEach((source) => {
    const entry = el("li", "source");
    const title = el("p", "source-text");
    const url = textOf(source.url);
    if (/^https?:\/\//.test(url)) {
      const open = link(url, "", source.title.trim());
      open.target = "_blank";
      open.rel = "noopener noreferrer";
      open.appendChild(el("span", "visually-hidden", " (opens in a new tab)"));
      title.appendChild(open);
    } else {
      title.textContent = source.title.trim();
    }
    entry.appendChild(title);
    const checked = textOf(source.checked);
    if (parseIso(checked)) {
      entry.appendChild(el("p", "source-checked", `Checked ${formatDay(checked, { day: "numeric", month: "long", year: "numeric" })}`));
    }
    list.appendChild(entry);
  });
  return detailSection("spot-sources-title", "Sources", list);
}

function buildSpotPage(item, index) {
  const nodes = [backLink("#attractions", "All tourist spots")];
  const title = el("h1", "detail-title", item.name);
  title.tabIndex = -1;
  nodes.push(title);
  const gallery = buildGallery(item, { eager: true });
  gallery.classList.add("detail-gallery");
  nodes.push(gallery);
  const text = el("div", "detail-text");
  text.appendChild(el("p", "detail-lede", item.description));
  text.appendChild(buildDirections(item, true));
  nodes.push(text);
  [buildSpotFacts(item), buildSpotSources(item)]
    .filter(Boolean)
    .forEach((section) => nodes.push(section));

  const others = siteData.attractions.length;
  if (others > 1) {
    const nextIndex = (index + 1) % others;
    const next = link(spotHref(nextIndex), "next-link");
    next.appendChild(el("span", "next-label", "Next spot"));
    next.appendChild(el("span", "next-name", siteData.attractions[nextIndex].name));
    nodes.push(next);
  }
  return { nodes, title };
}

function buildResearchPage(entry) {
  const nodes = [backLink("#research", "History timeline")];
  nodes.push(el("p", "detail-kicker", entry.year));
  const title = el("h1", "detail-title", entry.title);
  title.tabIndex = -1;
  nodes.push(title);

  if (entry.photo && entry.photo.src) {
    const figure = el("figure", "entry-photo");
    const img = el("img");
    img.src = entry.photo.src;
    img.alt = entry.photo.alt || "";
    img.decoding = "async";
    img.addEventListener("error", () => figure.remove(), { once: true });
    figure.appendChild(img);
    if (entry.photo.credit) figure.appendChild(el("figcaption", "", entry.photo.credit));
    nodes.push(figure);
  }

  const text = el("div", "detail-text entry-text");
  text.appendChild(el("p", "detail-lede", entry.summary));
  (Array.isArray(entry.body) ? entry.body : [entry.body]).filter(Boolean)
    .forEach((paragraph) => text.appendChild(el("p", "", paragraph)));
  nodes.push(text);

  const sources = el("section", "sources");
  sources.setAttribute("aria-labelledby", "sources-title");
  const heading = el("h2", "sources-title", "Sources");
  heading.id = "sources-title";
  sources.appendChild(heading);
  const list = el("ol", "source-list");
  (entry.sources || []).forEach((source) => {
    const item = el("li", "source");
    item.appendChild(citationNode(apaCitation(source), "source-text"));
    const actions = el("div", "source-actions");
    const cite = el("button", "pill-button");
    cite.type = "button";
    cite.appendChild(icon("quote"));
    cite.appendChild(el("span", "", "Cite this source"));
    cite.addEventListener("click", () => openCiteSheet(source, cite));
    actions.appendChild(cite);
    if (/^https?:\/\//.test(source.url || "")) {
      const open = link(source.url, "pill-button pill-quiet");
      open.target = "_blank";
      open.rel = "noopener noreferrer";
      open.appendChild(icon("external"));
      open.appendChild(el("span", "", "Open source"));
      open.setAttribute("aria-label", `Open source: ${source.title} (opens in a new tab)`);
      actions.appendChild(open);
    }
    item.appendChild(actions);
    list.appendChild(item);
  });
  sources.appendChild(list);
  nodes.push(sources);
  return { nodes, title };
}

const router = { open: null, returnHash: "", scrollY: 0, cameFromPage: false };
const SITE_TITLE = document.title;

function parseRoute(hash) {
  let match = /^#spot\/(\d+)$/.exec(hash);
  if (match) {
    const index = Number(match[1]) - 1;
    if (siteData.attractions[index]) return { kind: "spot", index };
  }
  match = /^#research\/([\w-]+)$/.exec(hash);
  if (match) {
    const entry = researchEntries().find((item) => item.id === match[1]);
    if (entry) return { kind: "research", entry };
  }
  return null;
}

// The photo that grows into the spot page, or shrinks back into its card.
function cardPhoto(index) {
  const card = document.querySelector(`#attractions-list .spot[data-index="${index}"]`);
  return card && card.querySelector(".gallery-frame, .spot-gallery.is-empty");
}

function detailPhoto() {
  return document.querySelector("#detail-view .gallery-frame, #detail-view .spot-gallery.is-empty");
}

function nameFor(node, name) {
  if (node) node.style.viewTransitionName = name;
}

// Runs a page change as a view transition where the browser supports it.
function transition(update) {
  if (!document.startViewTransition || prefersReducedMotion() || document.hidden) {
    update();
    return null;
  }
  return document.startViewTransition(update);
}

function showDetail(route) {
  const view = $("detail-view");
  const built = route.kind === "spot"
    ? buildSpotPage(siteData.attractions[route.index], route.index)
    : buildResearchPage(route.entry);

  document.querySelector(".hero").hidden = true;
  document.querySelector(".river-course").hidden = true;
  view.className = `detail-view ${route.kind === "spot" ? "tone-spots" : "tone-research"}`;
  view.replaceChildren(...built.nodes);
  view.hidden = false;
  document.body.classList.add("has-detail");
  router.open = route;
  document.title = `${built.title.textContent} | Malinao, Aklan`;
  window.scrollTo({ top: 0, behavior: "instant" });
  built.title.focus({ preventScroll: true });
  if (sectionNav) sectionNav.refresh();
}

function hideDetail() {
  const view = $("detail-view");
  view.hidden = true;
  view.replaceChildren();
  document.querySelector(".hero").hidden = false;
  document.querySelector(".river-course").hidden = false;
  document.body.classList.remove("has-detail");
  router.open = null;
  document.title = SITE_TITLE;
}

function routeTo(oldHash) {
  const route = parseRoute(window.location.hash);
  const from = router.open;

  if (route) {
    if (!from) {
      router.returnHash = oldHash;
      router.scrollY = window.scrollY;
    }
    router.cameFromPage = oldHash !== null;
    const source = !from && route.kind === "spot" ? cardPhoto(route.index) : null;
    nameFor(source, "spot-photo");
    const shift = transition(() => {
      nameFor(source, "");
      showDetail(route);
      if (route.kind === "spot") nameFor(detailPhoto(), "spot-photo");
    });
    if (!shift) nameFor(source, "");
    return;
  }

  if (!from) return;

  // Leaving a detail page: back to where the reader was, or to the
  // section they picked.
  const hash = window.location.hash;
  const restore = hash === router.returnHash;
  const target = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
  nameFor(detailPhoto(), from.kind === "spot" ? "spot-photo" : "");
  let back = null;
  const shift = transition(() => {
    nameFor(detailPhoto(), "");
    hideDetail();
    if (from.kind === "spot") {
      back = cardPhoto(from.index);
      nameFor(back, "spot-photo");
    }
    if (restore) window.scrollTo({ top: router.scrollY, behavior: "instant" });
    else if (target) target.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
    const heading = target && target.querySelector("h1, h2");
    if (heading && !restore) heading.focus({ preventScroll: true });
    if (sectionNav) sectionNav.refresh();
  });
  const clear = () => nameFor(back, "");
  if (shift) shift.finished.finally(clear);
  else clear();
}

function setupRouter() {
  window.addEventListener("hashchange", (event) => {
    routeTo(new URL(event.oldURL).hash);
  });
  // Opened straight from a shared link to a spot or entry.
  if (parseRoute(window.location.hash)) routeTo(null);
}

// =====================================================================
// SEARCH: one box in the hero for spots, events, history and offices
// =====================================================================

const SEARCH_GROUPS = [
  { key: "spots", title: "Tourist spots", tone: "tone-spots" },
  { key: "events", title: "Events", tone: "tone-events" },
  { key: "research", title: "History", tone: "tone-research" },
  { key: "info", title: "Offices and contacts", tone: "tone-info" }
];

function searchIndex() {
  const info = siteData.practicalInfo;
  return [
    ...siteData.attractions.map((item, index) => ({
      group: "spots", title: item.name, detail: item.description, href: spotHref(index),
      text: `${item.name} ${item.description} ${item.howToGetThere} ${item.barangay || ""} ${item.category || ""}`
    })),
    ...allEvents().map((item) => ({
      group: "events", title: item.name, detail: `${eventDateText(item)}. ${item.venue}`,
      href: "#events", date: item.start, text: `${item.name} ${item.venue} ${eventDateText(item)}`
    })),
    ...researchEntries().map((entry) => ({
      group: "research", title: entry.title, detail: entry.year, href: researchHref(entry),
      text: `${entry.title} ${entry.year} ${entry.summary} ${[].concat(entry.body || []).join(" ")}`
    })),
    ...info.contactNumbers.map((item) => ({
      group: "info", title: item.label, detail: item.number, href: "#practical-info",
      text: `${item.label} ${item.number} contact phone office`
    })),
    {
      group: "info", title: "Municipal hall address", detail: info.hallAddress,
      href: "#practical-info", text: `municipal hall address town hall ${info.hallAddress}`
    },
    {
      group: "info", title: "Office hours", detail: info.officeHours,
      href: "#practical-info", text: `office hours open town hall ${info.officeHours}`
    }
  ];
}

function renderSiteSearch(query) {
  const results = $("site-search-results");
  const status = $("site-search-status");
  if (!results) return;

  const term = query.trim();
  if (!term) {
    results.hidden = true;
    results.replaceChildren();
    status.textContent = "";
    return;
  }

  const words = fold(term).split(/\s+/).filter(Boolean);
  const matches = searchIndex().filter((entry) => {
    const haystack = fold(`${entry.title} ${entry.text}`);
    return words.every((word) => haystack.includes(word));
  });

  if (!matches.length) {
    results.replaceChildren(
      el("p", "search-empty", `Nothing matches “${term}”. Try the name of a place, festival or office.`)
    );
    status.textContent = `No results for “${term}”.`;
    results.hidden = false;
    return;
  }

  const groups = SEARCH_GROUPS.map((group) => {
    const found = matches.filter((entry) => entry.group === group.key);
    if (!found.length) return null;
    const section = el("section", `result-group ${group.tone}`);
    const heading = el("h2", "result-heading", group.title);
    heading.appendChild(el("span", "result-count", ` ${found.length}`));
    section.appendChild(heading);
    const list = el("ul", "result-list");
    found.slice(0, 5).forEach((entry) => {
      const li = el("li");
      const anchor = link(entry.href, "result-link");
      if (entry.date) anchor.dataset.eventDate = entry.date;
      anchor.appendChild(el("span", "result-title", entry.title));
      if (entry.detail) anchor.appendChild(el("span", "result-detail", entry.detail));
      li.appendChild(anchor);
      list.appendChild(li);
    });
    section.appendChild(list);
    return section;
  }).filter(Boolean);

  results.replaceChildren(...groups);
  results.hidden = false;
  status.textContent = matches.length === 1 ? `1 result for “${term}”.` : `${matches.length} results for “${term}”.`;
}

function setupSiteSearch() {
  const input = $("site-search");
  const results = $("site-search-results");
  if (!input || !results) return;

  input.addEventListener("input", () => renderSiteSearch(input.value));

  const links = () => Array.from(results.querySelectorAll(".result-link"));
  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" && links().length) {
      event.preventDefault();
      links()[0].focus();
    }
  });
  results.addEventListener("keydown", (event) => {
    const all = links();
    const at = all.indexOf(document.activeElement);
    if (event.key === "ArrowDown" && at < all.length - 1) {
      event.preventDefault();
      all[at + 1].focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (at > 0) all[at - 1].focus();
      else input.focus();
    } else if (event.key === "Escape") {
      input.focus();
    }
  });
}

function setupSpotSearch() {
  const input = $("spot-search");
  if (!input) return;
  input.addEventListener("input", () => renderAttractions(input.value));
}

// A link to an event (from search or "Coming up") also picks its day on
// the calendar.
function setupEventLinks() {
  document.addEventListener("click", (event) => {
    const anchor = event.target.closest("a[data-event-date]");
    if (anchor && parseIso(anchor.dataset.eventDate)) selectEventDay(anchor.dataset.eventDate, false);
  });
}

// =====================================================================
// PRACTICAL INFORMATION, GLANCE, FOOTER
// =====================================================================

function infoBlock(title, extraClass) {
  const block = el("div", extraClass ? `info-block stop ${extraClass}` : "info-block stop");
  block.appendChild(el("h3", "", title));
  return block;
}

function renderPracticalInfo() {
  const container = $("practical-info-content");
  if (!container) return;

  const info = siteData.practicalInfo;

  const address = infoBlock("Municipal hall address");
  address.appendChild(el("p", "", info.hallAddress));

  const hours = infoBlock("Office hours");
  hours.appendChild(el("p", "", info.officeHours));

  const contacts = infoBlock("Contact numbers", "contacts");
  const list = el("ul", "contact-list");
  info.contactNumbers.forEach((item) => {
    const li = el("li");
    li.appendChild(el("span", "contact-label", item.label));

    if (PHONE_PATTERN.test(item.number)) {
      const call = el("a", "contact-number", item.number);
      call.href = `tel:${item.number.replace(/[^\d+]/g, "")}`;
      li.appendChild(call);
    } else {
      li.appendChild(el("span", "contact-number", item.number));
    }
    list.appendChild(li);
  });
  contacts.appendChild(list);

  container.replaceChildren(address, hours, contacts);
}

// Hero "at a glance": the next event (or the first listed) and the town
// hall's hours.
function renderGlance() {
  const setText = (id, text) => {
    const node = $(id);
    if (node) node.textContent = text;
  };

  const next = nextEvent() || allEvents()[0];
  setText("glance-event", next ? next.name : "No events listed yet");
  setText("glance-event-date", next ? eventDateText(next) : "");
  const glanceLink = $("glance-event-link");
  if (glanceLink && next && next.start) glanceLink.dataset.eventDate = next.start;
  setText("glance-hours", siteData.practicalInfo.officeHours);
}

function renderLastUpdated() {
  const node = $("last-updated");
  if (node) node.textContent = `Information last updated: ${siteData.lastUpdated}`;
}

// Show the official logo once it loads; keep the monogram if the file is missing.
function setupLogos() {
  document.querySelectorAll(".brand-mark").forEach((mark) => {
    const img = mark.querySelector(".brand-logo");
    if (!img) return;

    const showLogo = () => mark.classList.add("has-logo");
    if (img.complete && img.naturalWidth > 0) {
      showLogo();
    } else {
      img.addEventListener("load", showLogo, { once: true });
    }
  });
}

// =====================================================================
// SECTION NAVIGATION: the tab bar on phones, the river rail on wide screens
// =====================================================================

// Where each rail stop sits along the river path, as a share (0-1) of its
// length. The path's y only ever increases, so a binary search on y works.
function measureStops(path, links) {
  try {
    const total = path.getTotalLength();
    const viewHeight = path.ownerSVGElement.viewBox.baseVal.height;

    return links.map((anchor) => {
      const at = parseFloat(anchor.parentElement.style.getPropertyValue("--at")) / 100;
      const targetY = at * viewHeight;
      let lo = 0;
      let hi = total;
      for (let i = 0; i < 24; i += 1) {
        const mid = (lo + hi) / 2;
        if (path.getPointAtLength(mid).y < targetY) lo = mid;
        else hi = mid;
      }
      return lo / total;
    });
  } catch (error) {
    return null;
  }
}

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

let sectionNav = null;

// Marks the section in view and, on wide screens, draws the rail's river
// as far as the reader has come. Tapping a rail stop makes the river flow
// to it while the page scrolls there.
function setupSectionNav() {
  const nav = document.querySelector(".site-nav");
  if (!nav) return null;

  const pairs = Array.from(nav.querySelectorAll("a[href^='#']"))
    .map((anchor) => ({ link: anchor, section: document.getElementById(anchor.hash.slice(1)) }))
    .filter((pair) => pair.section);
  if (!pairs.length) return null;

  const rail = nav.querySelector(".rail-river");
  const water = nav.querySelector(".rail-water");
  const current = nav.querySelector(".rail-current");
  let stopShares = null;
  let flow = null;
  let ticking = false;

  const railShown = () => Boolean(rail && current && rail.getBoundingClientRect().height > 0);
  const shares = () => {
    if (!stopShares) stopShares = measureStops(water, pairs.map((pair) => pair.link));
    return stopShares;
  };

  // Which section a scroll position is in, and how far along the river
  // the line should reach there.
  const measure = (scrollY) => {
    const viewH = window.innerHeight;
    const docH = document.documentElement.scrollHeight;
    const line = scrollY + viewH * 0.35;
    const atBottom = viewH + scrollY >= docH - 4;
    const pageY = window.scrollY;
    const tops = pairs.map(({ section }) => section.getBoundingClientRect().top + pageY);

    let index = 0;
    tops.forEach((top, i) => {
      if (top <= line) index = i;
    });
    if (atBottom) index = pairs.length - 1;

    let share = null;
    const stops = railShown() ? shares() : null;
    if (stops) {
      share = 1;
      if (!atBottom) {
        const lastLine = docH - viewH + viewH * 0.35;
        const from = stops[index];
        const to = index + 1 < stops.length ? stops[index + 1] : 1;
        const start = tops[index];
        const end = index + 1 < tops.length ? tops[index + 1] : lastLine;
        const progress = Math.min(1, Math.max(0, (line - start) / Math.max(1, end - start)));
        share = from + (to - from) * progress;
      }
    }
    return { index, share };
  };

  let shownShare = 0;
  const paintShare = (share) => {
    if (share === null || !current) return;
    shownShare = share;
    current.style.strokeDashoffset = String(1 - share);
  };

  const markActive = (index) => {
    pairs.forEach(({ link: anchor }, i) => {
      const active = i === index;
      anchor.classList.toggle("is-active", active);
      if (active) anchor.setAttribute("aria-current", "location");
      else anchor.removeAttribute("aria-current");
    });
  };

  const update = () => {
    ticking = false;
    if (flow) return;

    // A spot page or history entry is open: its section stays marked.
    if (router.open) {
      const hash = router.open.kind === "spot" ? "#attractions" : "#research";
      const index = pairs.findIndex((pair) => pair.link.hash === hash);
      markActive(index);
      const stops = railShown() ? shares() : null;
      if (stops) paintShare(stops[index]);
      return;
    }

    const { index, share } = measure(window.scrollY);
    markActive(index);
    paintShare(share);
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  };

  const stopFlow = () => {
    if (!flow) return;
    window.cancelAnimationFrame(flow.frame);
    flow = null;
    update();
  };

  const flowTo = (pair) => {
    stopFlow();
    const { section } = pair;
    const startY = window.scrollY;
    const maxY = document.documentElement.scrollHeight - window.innerHeight;
    const margin = parseFloat(window.getComputedStyle(section).scrollMarginTop) || 0;
    const targetY = Math.round(Math.min(maxY, Math.max(0, section.getBoundingClientRect().top + startY - margin)));
    const startShare = shownShare;
    const endShare = measure(targetY).share;
    const duration = Math.min(1100, Math.max(500, 420 + Math.abs(targetY - startY) * 0.22));
    const startTime = window.performance.now();

    markActive(pairs.indexOf(pair));

    const finish = () => {
      flow = null;
      if (window.location.hash !== pair.link.hash) window.history.pushState(null, "", pair.link.hash);
      const heading = section.querySelector("h1, h2");
      if (heading) {
        if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
      update();
    };

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = easeInOut(t);
      window.scrollTo({ top: startY + (targetY - startY) * eased, behavior: "instant" });
      if (endShare !== null) paintShare(startShare + (endShare - startShare) * eased);
      if (t < 1) flow.frame = window.requestAnimationFrame(step);
      else finish();
    };
    flow = { frame: window.requestAnimationFrame(step) };
  };

  nav.addEventListener("click", (event) => {
    const anchor = event.target.closest("a[href^='#']");
    const pair = anchor && pairs.find((item) => item.link === anchor);
    if (!pair || router.open || !railShown() || prefersReducedMotion()) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    flowTo(pair);
  });

  // The reader takes over: stop the flow where it is.
  ["wheel", "touchstart", "keydown", "mousedown"].forEach((type) => {
    window.addEventListener(type, (event) => {
      if (flow && !(type === "mousedown" && nav.contains(event.target))) stopFlow();
    }, { passive: true });
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    stopShares = null;
    onScroll();
  });
  // Late-loading fonts and photos move the sections.
  window.addEventListener("load", onScroll);
  // First measurement on the next frame, so start-up never forces a layout.
  onScroll();

  return { refresh: update };
}

// =====================================================================
// SMALL MOTIONS
// =====================================================================

// "How to get there" opens and closes smoothly instead of jumping. The
// panel's height is animated here; the CSS draws the route line. With
// reduced motion on, the panel just opens and closes.
function setupDirections() {
  const running = new WeakMap();

  document.addEventListener("click", (event) => {
    const summary = event.target.closest(".directions summary");
    if (!summary || prefersReducedMotion()) return;
    const panel = summary.parentElement;
    event.preventDefault();

    const previous = running.get(panel);
    const startHeight = panel.getBoundingClientRect().height;
    if (previous) previous.cancel();

    const closing = panel.open && !panel.classList.contains("is-closing");
    let endHeight;
    if (closing) {
      panel.classList.add("is-closing");
      endHeight = summary.getBoundingClientRect().height;
    } else {
      panel.classList.remove("is-closing");
      panel.open = true;
      endHeight = panel.getBoundingClientRect().height;
    }

    panel.style.overflow = "hidden";
    const animation = panel.animate(
      { height: [`${startHeight}px`, `${endHeight}px`] },
      { duration: closing ? 260 : 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );
    running.set(panel, animation);

    animation.onfinish = () => {
      running.delete(panel);
      panel.style.overflow = "";
      if (closing) {
        panel.open = false;
        panel.classList.remove("is-closing");
      }
    };
  });
}

// Phones: pulse a section's dot once, the first time its heading scrolls
// into view. Nothing happens with reduced motion on or on wider screens,
// where the dots live in the rail instead.
function setupArrivalPulse() {
  if (!("IntersectionObserver" in window)) return;
  const phone = window.matchMedia("(max-width: 44.99em)");
  const headings = document.querySelectorAll(".river-course .section-title");

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      if (phone.matches && !prefersReducedMotion()) entry.target.classList.add("is-arrived");
    });
  }, { rootMargin: "0px 0px -20% 0px" });

  headings.forEach((heading) => observer.observe(heading));
}

// The hero river's shimmer is a CSS animation of transform only, so it
// runs on the compositor. It pauses while the river is off screen.
function setupShimmer() {
  const shimmer = document.querySelector(".hero-shimmer");
  if (!shimmer || !("IntersectionObserver" in window)) return;
  new IntersectionObserver((entries) => {
    entries.forEach((entry) => shimmer.classList.toggle("is-paused", !entry.isIntersecting));
  }).observe(shimmer);
}

// =====================================================================
// OFFLINE BANNER
// =====================================================================

const SAVED_AT = "malinao-saved-at";

function setupOfflineBanner() {
  const banner = $("offline-banner");
  if (!banner) return;

  const remember = () => {
    try {
      window.localStorage.setItem(SAVED_AT, new Date().toISOString());
    } catch (error) {
      // Storage blocked: the banner just leaves out the date.
    }
  };

  const show = () => {
    let saved = null;
    try {
      saved = window.localStorage.getItem(SAVED_AT);
    } catch (error) {
      saved = null;
    }
    const date = saved && !Number.isNaN(Date.parse(saved))
      ? new Intl.DateTimeFormat("en-PH", { month: "long", day: "numeric", year: "numeric", timeZone: "Asia/Manila" })
        .format(new Date(saved))
      : "";
    banner.replaceChildren(
      icon("offline", "offline-icon"),
      el("span", "", date ? `You're offline. Showing saved info from ${date}.` : "You're offline. Showing saved info.")
    );
    banner.hidden = false;
    document.body.classList.add("is-offline");
  };

  const hide = () => {
    banner.hidden = true;
    document.body.classList.remove("is-offline");
  };

  window.addEventListener("offline", show);
  window.addEventListener("online", () => {
    hide();
    remember();
  });

  if (navigator.onLine) {
    // This visit loaded fresh: the service worker has saved this copy.
    window.addEventListener("load", remember);
  } else {
    show();
  }
}

// =====================================================================
// SPLASH (installed app only): the woven nigo, Malinao's winnowing basket
// =====================================================================

const NIGO = {
  size: 240,
  radius: 104,
  strand: 12,
  bamboo: "#e2cc97",
  bambooDeep: "#d2b47a",
  shadow: "#7a6337",
  rim: "#c9ae73",
  // A few dyed strands in the section colours.
  dyedRows: { 7: "#1e6b52", 12: "#a84a22" },
  dyedCols: { 6: "#3b5b8c", 13: "#6a4c93" }
};

function nigoSvg() {
  const ns = "http://www.w3.org/2000/svg";
  const { size, radius, strand, shadow } = NIGO;
  const centre = size / 2;
  const cells = size / strand;
  const gap = 0.8;

  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
  svg.setAttribute("class", "splash-nigo");
  svg.setAttribute("aria-hidden", "true");

  const make = (tag, attrs) => {
    const node = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
  };

  const defs = make("defs", {});
  const clip = make("clipPath", { id: "nigo-clip" });
  clip.appendChild(make("circle", { cx: centre, cy: centre, r: radius }));
  defs.appendChild(clip);
  svg.appendChild(defs);

  svg.appendChild(make("circle", { cx: centre, cy: centre, r: radius, fill: shadow }));

  const woven = make("g", { "clip-path": "url(#nigo-clip)" });
  const horizontal = make("g", { class: "weave-h" });
  const vertical = make("g", { class: "weave-v" });

  // 2/2 twill: each strand passes over two, then under two.
  for (let row = 0; row < cells; row += 1) {
    for (let col = 0; col < cells; col += 1) {
      const x = col * strand;
      const y = row * strand;
      const horizontalOver = (((col - row) % 4) + 4) % 4 < 2;
      if (horizontalOver) {
        horizontal.appendChild(make("rect", {
          x, y: y + gap, width: strand, height: strand - 2 * gap,
          fill: NIGO.dyedRows[row] || NIGO.bamboo
        }));
      } else {
        vertical.appendChild(make("rect", {
          x: x + gap, y, width: strand - 2 * gap, height: strand,
          fill: NIGO.dyedCols[col] || NIGO.bambooDeep
        }));
      }
    }
  }

  woven.appendChild(horizontal);
  woven.appendChild(vertical);
  svg.appendChild(woven);

  svg.appendChild(make("circle", {
    cx: centre, cy: centre, r: radius + 3, fill: "none", stroke: shadow, "stroke-width": 9
  }));
  svg.appendChild(make("circle", {
    cx: centre, cy: centre, r: radius - 2, fill: "none", stroke: NIGO.rim, "stroke-width": 2
  }));

  return svg;
}

function showSplash() {
  const splash = el("div", "splash");
  splash.setAttribute("aria-hidden", "true");
  splash.appendChild(nigoSvg());
  splash.appendChild(el("p", "splash-title", "Malinao"));
  splash.appendChild(el("p", "splash-sub", "Aklan"));
  document.body.appendChild(splash);

  window.setTimeout(() => {
    splash.classList.add("is-leaving");
    window.setTimeout(() => splash.remove(), 400);
  }, 1100);
}

function maybeShowSplash() {
  const installed =
    window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (!installed || prefersReducedMotion()) return;

  try {
    if (window.sessionStorage.getItem("splash-shown")) return;
    window.sessionStorage.setItem("splash-shown", "1");
  } catch (error) {
    // Storage blocked: show the splash anyway.
  }
  showSplash();
}

// =====================================================================
// START
// =====================================================================

// Register the service worker for offline use (requires HTTPS or localhost).
// It does not wait for the content: a first visit with a missing data file
// should still work offline next time.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch((error) => {
      console.error("Service worker registration failed:", error);
    });
  });
}

// Ask the service worker to save every spot and history photo so they
// work offline too. Skipped when the visitor has turned on data saver.
function cachePhotos() {
  if (!("serviceWorker" in navigator)) return;
  const saveData = navigator.connection && navigator.connection.saveData;
  if (saveData) return;
  // Save the size this screen shows (the small copy on phones); keep
  // every size that is still listed, in case the screen is turned or
  // resized and the other one was loaded.
  const onPhone = window.matchMedia(PHONE_SCREEN).matches;
  const spotFiles = siteData.attractions.flatMap(spotPhotos);
  const historyFiles = researchEntries().map((entry) => entry.photo && entry.photo.src).filter(Boolean);
  const absolute = (src) => new URL(src, window.location.href).href;
  const urls = [
    ...spotFiles.map((photo) => (onPhone && textOf(photo.small)) || photo.src),
    ...historyFiles
  ].map(absolute);
  const keep = [
    ...spotFiles.flatMap((photo) => [photo.src, textOf(photo.small)]).filter(Boolean),
    ...historyFiles
  ].map(absolute);

  navigator.serviceWorker.ready.then((registration) => {
    if (registration.active) registration.active.postMessage({ type: "cache-photos", urls, keep });
  });
}

async function start() {
  maybeShowSplash();
  // The splash covers the wait on a first visit; afterwards the service
  // worker answers from the phone straight away.
  await loadSiteData();
  renderAttractions();
  setupSpotMap();
  setupCalendar();
  renderEvents();
  renderResearch();
  renderPracticalInfo();
  renderGlance();
  renderLastUpdated();
  setupLogos();
  setupSpotSearch();
  setupSiteSearch();
  setupEventLinks();
  sectionNav = setupSectionNav();
  setupArrivalPulse();
  setupDirections();
  setupShimmer();
  setupCiteDialog();
  setupRouter();
  setupOfflineBanner();
  cachePhotos();
}

start();
