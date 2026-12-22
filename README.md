# 907stay.com

The Stay Alaska website, rebuilt from the old WordPress site. It runs on Netlify.

- `src/build.mjs` holds every page's wording and the shared header and footer. Phone, email, booking link and guest app link are at the top under **Settings**.
- `src/site.css` is the look: navy, gold and cream, Sora and DM Sans, like the old site.
- `img/` holds the photos, in the same dated folders as WordPress (`img/2026/08/Moose.png`). A GitHub Action copied them from the old site; to add one, put its WordPress path in `img/SOURCES.txt` (the Action copies it) or upload it to the same folder. `python3 tools/optimize_images.py` makes the web-sized `.webp` copies the site actually serves.
- Old note: `img/` is for photos. Any photo you drop in here with the same file name as on the old site replaces the copy that still loads from the old WordPress site. Put the originals here before 907stay.com is moved off the old host.
- Netlify runs `node src/build.mjs` and publishes `dist/`.

Pages: Home, Cabins (`/rooms/`), Reviews, Pay in Four (`/fourpay/`), Nearby (`/local-attractions/`), Contact (`/contact-us/`), Guests (guest app), Policies (house rules, terms, privacy), and the two-day staycation ad page (`/alaskan-staycation-special/`, not in the menu, with the live NOAA aurora forecast).

The look copies the WordPress site's own code: navy pages, Playfair Display headings, Lato text, DM Serif Text links and buttons, a photo banner with a Sora title and the booking bar at the top of every page. The old addresses stay the same, so search results and saved links keep working.
