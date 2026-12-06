# 907stay.com

The Stay Alaska website, rebuilt from the old WordPress site. It runs on Netlify.

- `src/build.mjs` holds every page's wording and the shared header and footer. Phone, email, booking link and guest app link are at the top under **Settings**.
- `src/site.css` is the look: navy, gold and cream, Sora and DM Sans, like the old site.
- `img/` is for photos. Any photo you drop in here with the same file name as on the old site replaces the copy that still loads from the old WordPress site. Put the originals here before 907stay.com is moved off the old host.
- Netlify runs `node src/build.mjs` and publishes `dist/`.

Pages: Home, Cabins (`/rooms/`), Reviews, Pay in Four (`/fourpay/`), Nearby (`/local-attractions/`), Contact (`/contact-us/`), Guests (guest app), Policies (house rules, terms, privacy). The old addresses stay the same, so search results and saved links keep working.
