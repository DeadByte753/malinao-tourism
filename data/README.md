# Updating the tourism guide's content

The tourist spots, events and history entries live in three files in this folder. Edit them in any text editor; no code needs to change. Publish only verified information from the Municipality.

| File | What it holds |
|---|---|
| `spots.json` | Tourist spots |
| `events.json` | Events and festivals |
| `history.json` | History and research entries |

`spot-inventory.md` is a research list, not part of the site.

## Rules for editing

- Each file is a list in square brackets `[ ]`. Each item sits inside curly brackets `{ }`, and items are separated by commas.
- Put text in "double quotes". To use a double quote inside text, write `\"`.
- No comma after the last item in a list or the last field in an item.
- Check a file before publishing by pasting it into a JSON checker, such as https://jsonlint.com.

If a file has a mistake, the site keeps showing the last copy that worked, and phones that have visited before keep theirs. A brand-new visitor sees the placeholder text until the file is fixed.

## Spots (`spots.json`)

The values below show the format only; they are not checked facts about Kipot Falls.

```json
{
  "name": "Kipot Falls",
  "barangay": "Kinalangay Viejo",
  "category": "Waterfall",
  "description": "One or two sentences about the spot.",
  "coordinates": { "lat": 11.6427, "lng": 122.3087 },
  "entranceFee": "₱20 for adults, free for children under 7",
  "openingHours": "Daily, 7:00 AM to 5:00 PM",
  "bestTimeToVisit": "December to May, in the morning",
  "difficulty": "Moderate: a 30-minute walk on a muddy trail",
  "accessibility": "Not suitable for wheelchairs; steep steps near the pool",
  "contact": { "name": "Barangay Kinalangay Viejo", "phone": "0912 345 6789", "email": "" },
  "howToGetThere": "Written directions, for example from the town hall.",
  "sources": [
    { "title": "Experience Malinao flyer, Municipality of Malinao", "url": "https://...", "checked": "2026-12-05" }
  ],
  "photos": [
    {
      "src": "images/spots/web/kipot-falls-1-1600.webp",
      "small": "images/spots/web/kipot-falls-1-800.webp",
      "alt": "Water falling into a green pool",
      "credit": "Photo: Juan Dela Cruz"
    }
  ]
}
```

On the spot's page the details show in this order: barangay, category, coordinates, entrance fee, opening hours, best time to visit, how hard it is to reach, accessibility, contact, then the sources. Each photo's credit shows under the photo. **Any field left empty (`""`, `null` or `[]`) is hidden**, so fill in only what has been checked.

- **name** is required. Everything else can be left empty.
- **barangay**, **category**, **entranceFee**, **openingHours**, **bestTimeToVisit**, **difficulty** and **accessibility** are plain text, written as a visitor should read them. Use the same category words for similar spots (for example "Waterfall", "Church", "Heritage site", "Park", "River", "Resort"), so visitors can search by them.
- **coordinates**: the latitude and longitude of the spot itself (the trailhead for falls and hills). In Google Maps, press and hold the exact spot; the two numbers show at the top. Take them from the Tourism Office or a visit, never a guess: they send visitors there. With coordinates, "How to get there" offers Google Maps directions from where the visitor is, and the distance from their phone's GPS. Without them, write `null`. (Files that still say `"location"` keep working.)
- **contact**: who visitors can ask about the spot. Fill in any of name, phone and email; a phone number and an email address can be tapped on the page.
- **sources**: where the details came from. Each has a **title**, a **url** (leave `""` for a printed source) and **checked**, the date you last confirmed it, written as YYYY-MM-DD.
- **photos**: listed first photo first. **Only use a photo the Municipality or the photographer has allowed us to use**, and record that permission in [`images/CREDITS.md`](../images/CREDITS.md) first; that file explains how to add a photo, and `tools/make-spot-photos.mjs` makes the web copies for you.
  - **src** is the 1600 px wide copy and **small** the 800 px one. Phones always load the small one; wider screens pick the one that fits.
  - **alt** is a short description of what the photo shows, for people using screen readers.
  - **credit** is printed under the photo, for example "Photo: Juan Dela Cruz". Use the same words as the "Credit shown" column in `images/CREDITS.md`.
  - The photos are saved on visitors' phones for offline use, so keep the copies the script makes rather than full-size originals. With no photos, use `[]` and the spot shows a placeholder box.

## Events (`events.json`)

```json
{
  "date": "2027-01-16",
  "endDate": "2027-01-17",
  "startTime": "08:00",
  "endTime": "17:30",
  "name": "Malinao Sto. Niño Ati-Atihan Festival",
  "venue": "Malinao Plaza"
}
```

- **name** is required.
- **date**: write it as YYYY-MM-DD. An event without a date (`""`) shows "Date to be announced" and is left off the calendar.
- **endDate** is for events over several days. **startTime** and **endTime** are optional, written as 24-hour Philippine time.

## History (`history.json`)

```json
{
  "id": "candido-iban",
  "year": "1897",
  "title": "Candido Iban and the uprising of the 82 of Lilo-an",
  "summary": "One or two sentences.",
  "body": ["First paragraph.", "Second paragraph."],
  "photo": { "src": "images/iban-marker.jpg", "alt": "The historical marker", "credit": "Photo: name" },
  "sources": [
    {
      "author": "Surname, Given names",
      "year": "2020",
      "title": "Title of the source",
      "publisher": "Publisher or archive",
      "url": "https://...",
      "accessed": "2026-12-05"
    }
  ]
}
```

- **id**, **title** and at least one source are required. The id uses only letters, numbers and dashes; it becomes the entry's web address, so don't change it once shared.
- Write a person's name as "Surname, Given names" so citations come out right; an organisation is written as it is.
- **accessed** is the date you last checked an online source. **photo** is optional; write `null` for none.
