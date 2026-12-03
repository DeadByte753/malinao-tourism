"use strict";

// =====================================================================
// SITE CONTENT
// All content lives here. Replace each placeholder with real, verified
// details from the Municipality. Do not publish unverified information.
//
// Photos: put image files in an images/ folder and set "photo" to the
// path, e.g. "images/attraction-1.jpg". Leave it as "" to show the
// placeholder box.
//
// Logo: save the official logo as icons/malinao-logo.png. It replaces
// the "M" monogram in the header and footer automatically.
// =====================================================================
const siteData = {
  attractions: [
    {
      name: "Attraction 1 - replace with real name",
      description: "Description 1 - replace with real description.",
      photo: "",
      photoAlt: "Photo 1 - replace with real photo description",
      howToGetThere: "How to get there 1 - replace with real directions."
    },
    {
      name: "Attraction 2 - replace with real name",
      description: "Description 2 - replace with real description.",
      photo: "",
      photoAlt: "Photo 2 - replace with real photo description",
      howToGetThere: "How to get there 2 - replace with real directions."
    },
    {
      name: "Attraction 3 - replace with real name",
      description: "Description 3 - replace with real description.",
      photo: "",
      photoAlt: "Photo 3 - replace with real photo description",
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
  photo: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4.5 4 3.5 2.5-2 4.5 3.5"/>'
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.innerHTML = ICONS[name];
  return svg;
}

function photoPlaceholder() {
  const box = el("div", "photo-placeholder");
  box.appendChild(icon("photo"));
  box.appendChild(el("span", "", "Photo placeholder"));
  return box;
}

function buildSpot(item) {
  const spot = el("article", "spot");

  const figure = el("figure", "spot-photo");
  if (item.photo) {
    const img = el("img");
    img.src = item.photo;
    img.alt = item.photoAlt || item.name;
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("error", () => img.replaceWith(photoPlaceholder()), { once: true });
    figure.appendChild(img);
  } else {
    figure.appendChild(photoPlaceholder());
  }
  spot.appendChild(figure);

  const body = el("div", "spot-body");
  body.appendChild(el("h3", "spot-name", item.name));
  body.appendChild(el("p", "spot-desc", item.description));

  const directions = el("details", "directions");
  const summary = el("summary");
  summary.appendChild(icon("chevron"));
  summary.appendChild(el("span", "", "How to get there"));
  directions.appendChild(summary);
  directions.appendChild(el("p", "directions-body", item.howToGetThere));
  body.appendChild(directions);

  spot.appendChild(body);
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
      const row = el("li", "event");
      row.appendChild(el("p", "event-date", item.date));

      const details = el("div", "event-details");
      details.appendChild(el("h3", "event-name", item.name));

      const venue = el("p", "event-venue");
      venue.appendChild(el("span", "field-label", "Venue: "));
      venue.appendChild(document.createTextNode(item.venue));
      details.appendChild(venue);

      row.appendChild(details);
      return row;
    })
  );
}

function infoBlock(title, extraClass) {
  const block = el("div", extraClass ? `info-block ${extraClass}` : "info-block");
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

function renderCounts() {
  const counts = {
    attractions: siteData.attractions.length,
    events: siteData.events.length
  };
  const nouns = {
    attractions: ["spot", "spots"],
    events: ["event", "events"]
  };

  document.querySelectorAll("[data-count]").forEach((node) => {
    const key = node.dataset.count;
    const n = counts[key];
    if (n === undefined) return;
    node.textContent = `${n} ${n === 1 ? nouns[key][0] : nouns[key][1]} listed`;
  });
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

// Highlight the nav item for the section currently in view.
function setupActiveNav() {
  const links = Array.from(document.querySelectorAll(".site-nav a[href^='#']"));
  const sections = links
    .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
    .filter(Boolean);
  if (!sections.length) return;

  let ticking = false;

  const update = () => {
    ticking = false;
    const line = window.innerHeight * 0.35;
    let current = sections[0];

    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= line) current = section;
    });

    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) current = sections[sections.length - 1];

    links.forEach((link) => {
      const active = link.getAttribute("href") === `#${current.id}`;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
}

// =====================================================================
// START
// =====================================================================

renderAttractions();
renderEvents();
renderPracticalInfo();
renderCounts();
renderLastUpdated();
setupLogos();
setupSearch();
setupActiveNav();

// Register the service worker for offline use (requires HTTPS or localhost).
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch((error) => {
      console.error("Service worker registration failed:", error);
    });
  });
}
