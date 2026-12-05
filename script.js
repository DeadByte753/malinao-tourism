"use strict";

// =====================================================================
// SITE CONTENT
// All content lives here. Replace each placeholder with real, verified
// details from the Municipality. Do not publish unverified information.
//
// Photos: put image files in the images/ folder and list them in each
// spot's "photos", first photo first. Each needs a short description
// ("alt") for people using screen readers, for example:
//   photos: [
//     { src: "images/spot-1-falls.jpg", alt: "Water falling into a pool" },
//     { src: "images/spot-1-trail.jpg", alt: "Trail through the rice fields" }
//   ],
// Keep photos under about 300 KB each (1600 px wide is plenty): they are
// saved on visitors' phones for offline use. With no photos, the spot
// shows a placeholder box.
//
// Logo: save the official logo as icons/malinao-logo.png. It replaces
// the "M" monogram in the header and footer automatically.
// =====================================================================
const siteData = {
  attractions: [
    {
      name: "Attraction 1 - replace with real name",
      description: "Description 1 - replace with real description.",
      photos: [],
      howToGetThere: "How to get there 1 - replace with real directions."
    },
    {
      name: "Attraction 2 - replace with real name",
      description: "Description 2 - replace with real description.",
      photos: [],
      howToGetThere: "How to get there 2 - replace with real directions."
    },
    {
      name: "Attraction 3 - replace with real name",
      description: "Description 3 - replace with real description.",
      photos: [],
      howToGetThere: "How to get there 3 - replace with real directions."
    }
  ],
  events: [
    {
      date: "Date 1 - replace with real date",
      name: "Event 1 - replace with real name",
      venue: "Venue 1 - replace with real venue"
    },
    {
      date: "Date 2 - replace with real date",
      name: "Event 2 - replace with real name",
      venue: "Venue 2 - replace with real venue"
    },
    {
      date: "Date 3 - replace with real date",
      name: "Event 3 - replace with real name",
      venue: "Venue 3 - replace with real venue"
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

// =====================================================================
// RENDERING
// =====================================================================

// A real phone number (digits, spaces, +, -, parentheses) becomes a
// tappable link. Placeholder text stays plain text.
const PHONE_PATTERN = /^\+?[\d\s()-]{7,}$/;

const ICONS = {
  chevron: '<path d="m9 6 6 6-6 6"/>',
  route:
    '<circle cx="5" cy="18" r="2.2"/><circle cx="19" cy="6" r="2.2"/>' +
    '<path class="route-path" d="M6.8 16.6C9 14 9.5 12 12 12s3-2 5.2-4.6"/>',
  photo:
    '<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/>' +
    '<path d="m4 17 5-4.5 4 3.5 2.5-2 4.5 3.5"/>'
};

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

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Phones: swipe sideways through the photos, with dots to jump between
// them. Wider screens: CSS lays the same list out as a grid.
function buildGallery(item) {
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
    const img = el("img");
    img.src = photo.src;
    img.alt = photo.alt || `${item.name}, photo ${index + 1}`;
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("error", () => img.replaceWith(photoPlaceholder()), { once: true });
    slide.appendChild(img);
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

// Each spot is a stop on the river: name first, then photos, description
// and directions.
function buildSpot(item) {
  const spot = el("article", "spot stop");
  spot.appendChild(el("h3", "spot-name", item.name));
  spot.appendChild(buildGallery(item));

  spot.appendChild(el("p", "spot-desc", item.description));

  const directions = el("details", "directions");
  const summary = el("summary");
  summary.appendChild(icon("route", "route-icon"));
  summary.appendChild(el("span", "", "How to get there"));
  summary.appendChild(icon("chevron", "chevron-icon"));
  directions.appendChild(summary);
  directions.appendChild(el("p", "directions-body", item.howToGetThere));
  spot.appendChild(directions);

  return spot;
}

function renderAttractions(query = "") {
  const list = document.getElementById("attractions-list");
  const status = document.getElementById("attractions-status");
  if (!list) return;

  const term = query.trim();
  const needle = term.toLowerCase();
  const matches = siteData.attractions.filter((item) =>
    !needle || `${item.name} ${item.description}`.toLowerCase().includes(needle)
  );

  list.replaceChildren(...matches.map(buildSpot));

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

function renderEvents() {
  const list = document.getElementById("events-list");
  if (!list) return;

  list.replaceChildren(
    ...siteData.events.map((item) => {
      const row = el("li", "event stop");
      row.appendChild(el("p", "event-date", item.date));
      row.appendChild(el("h3", "event-name", item.name));

      const venue = el("p", "event-venue");
      venue.appendChild(el("span", "field-label", "Venue: "));
      venue.appendChild(document.createTextNode(item.venue));
      row.appendChild(venue);

      return row;
    })
  );
}

function infoBlock(title, extraClass) {
  const block = el("div", extraClass ? `info-block stop ${extraClass}` : "info-block stop");
  block.appendChild(el("h3", "", title));
  return block;
}

function renderPracticalInfo() {
  const container = document.getElementById("practical-info-content");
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
      const link = el("a", "contact-number", item.number);
      link.href = `tel:${item.number.replace(/[^\d+]/g, "")}`;
      li.appendChild(link);
    } else {
      li.appendChild(el("span", "contact-number", item.number));
    }
    list.appendChild(li);
  });
  contacts.appendChild(list);

  container.replaceChildren(address, hours, contacts);
}

// Hero "at a glance": the first listed event and the town hall's hours.
function renderGlance() {
  const setText = (id, text) => {
    const node = document.getElementById(id);
    if (node) node.textContent = text;
  };

  const next = siteData.events[0];
  setText("glance-event", next ? next.name : "No events listed yet");
  setText("glance-event-date", next ? next.date : "");
  setText("glance-hours", siteData.practicalInfo.officeHours);
}

function renderLastUpdated() {
  const node = document.getElementById("last-updated");
  if (node) node.textContent = `Information last updated: ${siteData.lastUpdated}`;
}

// =====================================================================
// BEHAVIOUR
// =====================================================================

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

function setupSearch() {
  const input = document.getElementById("spot-search");
  if (!input) return;
  input.addEventListener("input", () => renderAttractions(input.value));
}

// Where each rail stop sits along the river path, as a share (0-1) of its
// length. The path's y only ever increases, so a binary search on y works.
function measureStops(path, links) {
  try {
    const total = path.getTotalLength();
    const viewHeight = path.ownerSVGElement.viewBox.baseVal.height;

    return links.map((link) => {
      const at = parseFloat(link.parentElement.style.getPropertyValue("--at")) / 100;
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

// Marks the section in view in the tab bar and the rail, and on wide
// screens draws the rail's river as far as the reader has come.
function setupSectionNav() {
  const nav = document.querySelector(".site-nav");
  if (!nav) return;

  const pairs = Array.from(nav.querySelectorAll("a[href^='#']"))
    .map((link) => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter((pair) => pair.section);
  if (!pairs.length) return;

  const rail = nav.querySelector(".rail-river");
  const water = nav.querySelector(".rail-water");
  const current = nav.querySelector(".rail-current");
  let stopShares = null;

  let ticking = false;

  const update = () => {
    ticking = false;
    const scrollY = window.scrollY;
    const viewH = window.innerHeight;
    const docH = document.documentElement.scrollHeight;
    const line = scrollY + viewH * 0.35;
    const atBottom = viewH + scrollY >= docH - 4;
    const tops = pairs.map(({ section }) => section.getBoundingClientRect().top + scrollY);

    let index = 0;
    tops.forEach((top, i) => {
      if (top <= line) index = i;
    });
    if (atBottom) index = pairs.length - 1;

    pairs.forEach(({ link }, i) => {
      const active = i === index;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    // The rail only shows on wide screens.
    if (!rail || !current || rail.getBoundingClientRect().height === 0) return;
    if (!stopShares) stopShares = measureStops(water, pairs.map((pair) => pair.link));
    if (!stopShares) return;

    let share = 1;
    if (!atBottom) {
      const lastLine = docH - viewH + viewH * 0.35;
      const from = stopShares[index];
      const to = index + 1 < stopShares.length ? stopShares[index + 1] : 1;
      const start = tops[index];
      const end = index + 1 < tops.length ? tops[index + 1] : lastLine;
      const progress = Math.min(1, Math.max(0, (line - start) / Math.max(1, end - start)));
      share = from + (to - from) * progress;
    }
    current.style.strokeDashoffset = String(1 - share);
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  // Late-loading fonts and photos move the sections.
  window.addEventListener("load", onScroll);
  update();
}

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
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!installed || reducedMotion) return;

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

maybeShowSplash();
renderAttractions();
renderEvents();
renderPracticalInfo();
renderGlance();
renderLastUpdated();
setupLogos();
setupSearch();
setupSectionNav();
setupArrivalPulse();
setupDirections();

// Register the service worker for offline use (requires HTTPS or localhost),
// then ask it to save every spot photo so the gallery works offline too.
// Skipped when the visitor has turned on data saver.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch((error) => {
      console.error("Service worker registration failed:", error);
    });

    const saveData = navigator.connection && navigator.connection.saveData;
    const urls = siteData.attractions
      .flatMap(spotPhotos)
      .map((photo) => new URL(photo.src, window.location.href).href);
    if (saveData) return;

    navigator.serviceWorker.ready.then((registration) => {
      if (registration.active) registration.active.postMessage({ type: "cache-photos", urls });
    });
  });
}
