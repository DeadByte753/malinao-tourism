// All site content lives here. Replace each placeholder with real, verified details.
// Leave "photo" as an empty string until a real image file is added to icons/ or an images/ folder.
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
  }
};

function createElement(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function renderAttractions() {
  const list = document.getElementById("attractions-list");
  if (!list) return;

  siteData.attractions.forEach((item) => {
    const card = createElement("article", "card");

    if (item.photo) {
      const img = createElement("img", "card-photo");
      img.src = item.photo;
      img.alt = item.photoAlt || item.name;
      card.appendChild(img);
    } else {
      card.appendChild(createElement("div", "card-photo card-photo-placeholder", "Photo placeholder"));
    }

    card.appendChild(createElement("h3", "card-title", item.name));
    card.appendChild(createElement("p", "card-text", item.description));

    const directions = createElement("p", "card-text");
    directions.appendChild(createElement("strong", "", "How to get there: "));
    directions.appendChild(document.createTextNode(item.howToGetThere));
    card.appendChild(directions);

    list.appendChild(card);
  });
}

function renderEvents() {
  const list = document.getElementById("events-list");
  if (!list) return;

  siteData.events.forEach((item) => {
    const card = createElement("article", "card");

    card.appendChild(createElement("p", "card-date", item.date));
    card.appendChild(createElement("h3", "card-title", item.name));

    const venue = createElement("p", "card-text");
    venue.appendChild(createElement("strong", "", "Venue: "));
    venue.appendChild(document.createTextNode(item.venue));
    card.appendChild(venue);

    list.appendChild(card);
  });
}

function renderPracticalInfo() {
  const container = document.getElementById("practical-info-content");
  if (!container) return;

  const info = siteData.practicalInfo;

  const contactHeading = createElement("h3", "card-title", "Contact Numbers");
  const contactList = createElement("ul", "info-list");
  info.contactNumbers.forEach((item) => {
    const li = createElement("li");
    li.appendChild(createElement("strong", "", item.label + ": "));
    li.appendChild(document.createTextNode(item.number));
    contactList.appendChild(li);
  });

  const addressHeading = createElement("h3", "card-title", "Municipal Hall Address");
  const address = createElement("p", "card-text", info.hallAddress);

  const hoursHeading = createElement("h3", "card-title", "Office Hours");
  const hours = createElement("p", "card-text", info.officeHours);

  container.appendChild(contactHeading);
  container.appendChild(contactList);
  container.appendChild(addressHeading);
  container.appendChild(address);
  container.appendChild(hoursHeading);
  container.appendChild(hours);
}

renderAttractions();
renderEvents();
renderPracticalInfo();

// Register the service worker for offline use (requires HTTPS or localhost).
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch((error) => {
      console.error("Service worker registration failed:", error);
    });
  });
}
