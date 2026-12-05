# Photo credits and permissions

Every photo on the site is listed here: where it came from, who allowed us to use it, and when. **A photo goes on the site only if the Municipality of Malinao or the photographer has allowed it.** A photo found online, even on the Municipality's own website or Facebook page, still needs that permission confirmed: ask, and keep the reply (an email, a letter or a message).

`tools/make-spot-photos.mjs` reads this table. It converts only photos whose **Allowed by** and **Date allowed** are filled in, so a photo without a recorded permission never reaches the site.

## How to add a photo

1. Put the original photo in `images/spots/`, named after the spot, for example `kipot-falls-1.jpg`.
2. Add a row to the table below. Fill in every column. **Credit shown** is the text printed under the photo, for example "Photo: Juan Dela Cruz" or "Photo: Municipality of Malinao".
3. Run `npm run photos` (the first time on a computer, run `npm install` first). It makes a 1600 px and an 800 px WebP in `images/spots/web/` and prints the lines to paste into the spot's `photos` list in `data/spots.json`.
4. Write the **alt** text in `data/spots.json`: a short description of what the photo shows, for people using screen readers.

If permission is withdrawn, delete the photo's files and its entry in `data/spots.json`, and write "Withdrawn" and the date in the row's **Date allowed** column, for example "Withdrawn 2027-03-01". The script then skips it.

## Photos

| Original file | Spot | Credit shown | Where it came from | Allowed by | How it was allowed | Date allowed |
|---|---|---|---|---|---|---|
