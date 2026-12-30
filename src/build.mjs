// Builds 907stay.com into dist/. Run: node src/build.mjs
// Same pages, wording and look as the WordPress site (navy, gold, cream; Playfair Display, Lato,
// DM Serif Text links; a photo banner with a big title and the booking bar on every page).
// Every page shares one header and footer from here, so a phone number or a link changes in one place.
import { mkdirSync, writeFileSync, existsSync, readFileSync, cpSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'dist');
// The style file's name changes whenever its content does, so browsers never keep an old copy.
const CSS = readFileSync(join(ROOT, 'src', 'site.css'), 'utf8');
const CSS_NAME = `site.${createHash('sha256').update(CSS).digest('hex').slice(0, 10)}.css`;
const AURORA_JS = readFileSync(join(ROOT, 'src', 'aurora.js'), 'utf8');
const AURORA_JS_NAME = `aurora.${createHash('sha256').update(AURORA_JS).digest('hex').slice(0, 10)}.js`;

// ---- Settings you may change -------------------------------------------------
const SITE = {
  url: 'https://907stay.com',
  book: 'https://stayalaskapms.netlify.app/book/',      // the new booking page
  pms: 'https://stayalaskapms.netlify.app',             // photo library (Admin → Photos)
  guestApp: 'https://stayalaska.netlify.app/',          // the guest app
  phone: '(855) 507-7829', phoneHref: '+18555077829',   // toll-free; calls ring through to the owner
  ga4: 'G-WKTEQ8341S',          // Google Analytics (same property as before)
  clarity: 'zbqjq9s97f',        // Microsoft Clarity project
  email: 'info@907stay.com',
  street: '11245 S Nystrom Way', city: 'Palmer, AK 99645',
  maps: 'https://www.google.com/maps/place/11245+S+Nystrom+Wy,+Palmer,+AK+99645/',
  mapEmbed: 'https://maps.google.com/maps?q=61.44816502712911,-148.8182240597168&z=13&output=embed',
  facebook: 'https://www.facebook.com/profile.php?id=61575965132763',
  instagram: 'https://www.instagram.com/stay_alaska_palmer_ak/',
  videoAurora: 'https://youtu.be/XWAGxWyDa6Q', videoCabins: 'https://youtu.be/QQNq-cefs54',
};

// Photos: the copies in img/ (same dated folders as WordPress, e.g. img/2026/08/Moose.png) are used
// when they are there; otherwise a picture still loads from the old WordPress site.
// A GitHub Action (.github/workflows/fetch-photos.yml) copies them in from img/SOURCES.txt.
let localHits = 0;
const img = (wpPath) => {
  // a web-sized copy (made by tools/optimize_images.py) wins over the full-size original
  if (existsSync(join(ROOT, 'img', wpPath + '.webp'))) { localHits++; return `/img/${wpPath}.webp`; }
  if (existsSync(join(ROOT, 'img', wpPath))) { localHits++; return `/img/${wpPath}`; }
  return `https://907stay.com/wp-content/uploads/${wpPath}`;
};
const P = {
  logo: img('2026/01/Logo.png'),
  bannerHome: img('2026/02/make_the_mountains_have_more_r_Nano_Banana_Pro_81822.jpg'),
  bannerRooms: img('2026/02/626818590_1389455306294378_7508160063040583791_n.jpg'),
  bannerReviews: img('2026/08/Moose.png'),
  bannerP4: img('2026/08/3-Bedroom-Full-Deck.png'),
  slides: [img('2026/02/Photo-161-scaled.jpg'), img('2026/02/Photo-11.jpg'), img('2026/02/2T6A3521-scaled.jpg')],
  heroHome: img('2026/08/aurora-front.jpg.avif'),
  payBanner: img('2026/08/stay-alaska-pay-in-four-banner-1920.jpg'),
  auroraFront: img('2026/08/aurora-front.jpg.avif'),
  auroraDeck: img('2026/08/3-Bedroom-Full-Deck.png'),
  auroraDeck2: img('2026/08/3-BD-Deck.png'),
  aurora1: img('2026/08/IMG_3936-scaled.jpg'),
  aurora2: img('2026/08/IMG_3909-scaled.jpg'),
  cabinLiving: img('2026/05/Living-Room-and-Kitchen-scaled.jpg'),
  cabinBed: img('2026/05/Bedroom-scaled.jpg'),
  cabinDeck: img('2026/05/Deck.png'),
  cabinLiving2: img('2026/05/living-room-2.png'),
  cabinShower: img('2026/05/Shower.png'),
  cabin1: img('2026/05/IMG_3858-scaled.jpg'),
  cabin2: img('2026/05/IMG_3865-scaled.jpg'),
  cabinBath: img('2026/05/Bathroom.png'),
  cabinFb: img('2026/02/626818590_1389455306294378_7508160063040583791_n.jpg'),
  knik: img('2026/01/4f_5_11zon.jpg'),
  knik2: img('2026/01/4f_5_11zon-1.jpg'),
  pioneer: img('2026/08/pionner-peak.webp'),
  heli: img('2026/02/Photo-161-scaled.jpg'),
  indmine: img('2026/12/independence-mine.jpg'), // Chris's own photo
  goldbuckle: img('2026/12/goldbuckle-utv-water.jpg'), // from akgoldbuckletours.com, used with their permission
  reindeer: img('2026/04/Reindeer-farm.jpg'),
  eklutna: img('2026/04/eklutna.jpg'),
  bannerStay: img('2026/04/3-Bedroom-Full-Deck.png'),
};

const NAV = [['/', 'Home'], ['/rooms/', 'Cabins'], ['/reviews/', 'Reviews'], ['/fourpay/', 'Pay in Four'], ['/local-attractions/', 'Nearby'], ['/contact-us/', 'Contact'], ['/guests/', 'Guests']];
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ext = (href, label, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${href}" target="_blank" rel="noopener">${label}</a>`;
const btnBook = (label = 'Check availability') => `<a class="btn btn-primary" href="${SITE.book}">${label}</a>`;

// Photo banner with the page title, as on the old site. `slides` gives a slow crossfade; `map` shows the map instead.
function banner({ title, photo, slides, map }) {
  if (map) return `<iframe class="sa-banner-map" src="${SITE.mapEmbed}" title="Map: Stay Alaska, ${SITE.street}, Palmer" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
  const bg = slides ? slides.map(s => `<div class="sa-slide" style="background-image:url('${s}')"></div>`).join('') : '';
  return `<section class="sa-banner"${photo ? ` style="background-image:url('${photo}')"` : ''}>${bg}${title ? `<p class="sa-banner-title">${title}</p>` : ''}</section>`;
}

// The booking bar under every banner. It opens the booking page with the dates already searched.
const bookbar = `<div class="sa-bookwrap"><form class="sa-bookbar" action="${SITE.book}" method="get">
  <div><label for="bci">Check In</label><input type="date" id="bci" name="checkIn" required></div>
  <div><label for="bco">Check Out</label><input type="date" id="bco" name="checkOut" required></div>
  <div><label for="bad">Adults</label><select id="bad" name="adults">${[1, 2, 3, 4, 5, 6, 7].map(n => `<option${n === 2 ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
  <div><label for="bch">Children</label><select id="bch" name="children">${[0, 1, 2, 3, 4, 5].map(n => `<option>${n}</option>`).join('')}</select></div>
  <div><label for="bpr">Promo Code</label><input id="bpr" name="promo"></div>
  <div class="sa-go"><button type="submit">Check Availability</button></div>
  <input type="hidden" name="src" value="907stay.com">
</form></div>`;

// Northern lights box: filled by assets/aurora.js from the PMS forecast. The small one stays hidden
// in summer (and if the forecast can't load); the full one is the forecast page's centerpiece.
const AURORA_PAGE = '/palmer-northern-lights-forecast/';
const nlForm = `<form class="nl-form">
<label class="nl-form-h">Get an email when the northern lights look likely over Palmer</label>
<div class="nl-row"><input type="email" name="email" required autocomplete="email" placeholder="you@example.com" aria-label="Email address"><button type="submit">Email me</button></div>
<input type="text" name="website" class="nl-hp" tabindex="-1" autocomplete="off" aria-hidden="true">
<p class="nl-msg" role="status"></p>
<p class="nl-fine">Only on evenings with a strong forecast and a clear enough sky. Unsubscribe anytime.</p>
</form>`;
const auroraBox = (full = false) => `<section class="nl${full ? ' nl-full' : ''}" data-nl="${full ? 'full' : 'box'}" aria-label="Northern lights forecast"${full ? '' : ' hidden'}><div class="wrap nl-wrap">
<div class="nl-now">
<p class="nl-eyebrow">Northern lights forecast · Palmer, Alaska</p>
<p class="nl-when" data-f="when"></p>
<p class="nl-verdict" data-f="verdict">${full ? 'Checking tonight’s forecast…' : ''}</p>
<p class="nl-detail" data-f="detail"></p>
<ul class="nl-nights" data-f="nights"></ul>
<p class="nl-live" data-f="live"></p>
${full ? '<div class="nl-hours" data-f="hours"></div><p class="nl-src"><span data-f="updated"></span> Aurora strength (Kp) from the NOAA Space Weather Prediction Center; cloud cover from Open-Meteo, for the Knik River valley east of Palmer.</p>' : `<a class="nl-more" href="${AURORA_PAGE}">Full forecast and viewing tips →</a>`}
</div>
${nlForm}
</div></section>`;
const abs = (u) => /^https?:/.test(u) ? u : SITE.url + u;
// Structured data for Google: the business, where it is, what it offers, and its social profiles
const LD = { '@context': 'https://schema.org', '@type': 'LodgingBusiness', '@id': SITE.url + '/#business', name: 'Stay Alaska', url: SITE.url + '/',
  description: 'Four modern cabins with private hot tubs near Palmer, Alaska, about an hour from Anchorage.',
  telephone: '+1-855-507-7829', email: SITE.email, image: [abs(P.auroraFront)], logo: abs(P.logo), priceRange: '$$',
  address: { '@type': 'PostalAddress', streetAddress: SITE.street, addressLocality: 'Palmer', addressRegion: 'AK', postalCode: '99645', addressCountry: 'US' },
  geo: { '@type': 'GeoCoordinates', latitude: 61.448165, longitude: -148.818224 },
  hasMap: 'https://www.google.com/maps/place/?q=place_id:ChIJAc0zG4X_yFYRcyP0vcvWl5I',
  checkinTime: '16:00', checkoutTime: '11:00', numberOfRooms: 4, petsAllowed: false,
  amenityFeature: ['Private hot tub', 'Free Wi-Fi (Starlink)', 'Kitchen', 'Grill', 'Air conditioning', 'Self check-in', 'Free parking'].map(name => ({ '@type': 'LocationFeatureSpecification', name, value: true })),
  sameAs: [SITE.facebook, SITE.instagram] };
function page({ path, title, description, top, cls, body, bookingBar = true, extraHead = '', plain = false, noindex = false, aurora = false }) {
  if (aurora) { const i = body.includes('<div class="hm-cta">') ? body.lastIndexOf('<div class="hm-cta">') : body.lastIndexOf('<section class="pg-cta">'); body = i > -1 ? body.slice(0, i) + auroraBox() + '\n' + body.slice(i) : body + auroraBox(); }
  const nav = NAV.map(([href, label]) => `<a href="${href}"${href === path ? ' class="is-current" aria-current="page"' : ''}>${label}</a>`).join('\n');
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE.url}${path}">`}
<meta property="og:type" content="website"><meta property="og:site_name" content="Stay Alaska"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${abs(P.auroraFront)}"><meta property="og:url" content="${SITE.url}${path}">
<link rel="icon" href="${P.logo}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400&family=DM+Serif+Text&family=Lato:wght@300;400;700&family=Playfair+Display:wght@300;500;600&family=Sora:wght@900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/${CSS_NAME}">
<script async src="https://www.googletagmanager.com/gtag/js?id=${SITE.ga4}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${SITE.ga4}',{linker:{domains:['907stay.com','907stay.netlify.app','stayalaskapms.netlify.app']}});</script>
<script>(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${SITE.clarity}");</script>
<!-- Our own analytics (Stay Alaska back office → Reports → Website traffic) -->
<script>window.sa=window.sa||function(){(window.sa.q=window.sa.q||[]).push(arguments)};</script>
<script src="${new URL(SITE.book).origin}/assets/sa.js" data-site="www" async></script>
<script src="${new URL(SITE.book).origin}/assets/chat.js" data-site="www" async></script>
<script type="application/ld+json">${JSON.stringify(LD)}</script>
${extraHead}</head><body>
<header class="sa-hdr" id="saHdr"><div class="sa-hdr-inner">
<a class="sa-logo" href="/"><img src="${P.logo}" alt="Stay Alaska" width="1536" height="1024"></a>
<nav class="sa-nav" id="saNav" aria-label="Main">
${nav}
<a class="sa-book" href="${SITE.book}">Reserve</a>
</nav>
<a class="sa-book" href="${SITE.book}">Reserve</a>
<button class="sa-burger" id="saBurger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="saNav"><span></span><span></span><span></span></button>
</div></header>
<div class="sa-hdr-spacer"></div>
${banner(top)}
${bookingBar ? bookbar : ''}
<main class="${plain ? cls : `pg ${cls}`}">
${body}
</main>
<footer class="sa-ftr">
<div class="sa-ftr-wrap sa-ftr-top">
<div class="sa-ftr-brand">
<span class="sa-ftr-name">Stay Alaska</span>
<p>Four modern cabins with private hot tubs in the Mat-Su Valley, five minutes from Knik Glacier.</p>
<a class="sa-ftr-book" href="${SITE.book}">Check availability</a>
</div>
<div>
<h3>Explore</h3>
<ul>${NAV.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}</ul>
</div>
<div>
<h3>Follow</h3>
<div class="sa-ftr-social">${ext(SITE.facebook, 'Facebook')}${ext(SITE.instagram, 'Instagram')}</div>
<h3 class="sa-ftr-h3b">Plan your stay</h3>
<ul>${GUIDES.map(g => `<li><a href="${g.path}">${g.nav}</a></li>`).join('')}<li><a href="${AURORA_PAGE}">Northern lights forecast</a></li></ul>
</div>
<div>
<h3>Get in touch</h3>
<ul class="sa-ftr-contact">
<li><span class="sa-ftr-label">Call or text</span><a href="tel:${SITE.phoneHref}">${SITE.phone}</a></li>
<li><span class="sa-ftr-label">Email</span><a href="mailto:${SITE.email}">${SITE.email}</a></li>
<li><span class="sa-ftr-label">Address</span>${ext(SITE.maps, `${SITE.street}<br>${SITE.city}`)}</li>
</ul>
</div>
</div>
<div class="sa-ftr-wrap sa-ftr-bottom">
<span>© ${new Date().getFullYear()} Stay Alaska. All rights reserved.</span>
<span><a href="/contact-us/">Contact</a> · <a href="${SITE.book}">Reservations</a> · <a href="/partners/">Partner program</a> · <a href="/policies/">Policies</a></span>
</div>
</footer>
${body.includes('data-nl=') ? `<script src="/assets/${AURORA_JS_NAME}" data-api="${SITE.pms}" defer></script>` : ''}
<script>
(function(){
  var hdr=document.getElementById('saHdr'),btn=document.getElementById('saBurger');
  btn.addEventListener('click',function(){var open=hdr.classList.toggle('is-open');btn.setAttribute('aria-expanded',open?'true':'false');});
  document.addEventListener('click',function(e){if(hdr.classList.contains('is-open')&&!hdr.contains(e.target)){hdr.classList.remove('is-open');btn.setAttribute('aria-expanded','false');}});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){hdr.classList.remove('is-open');btn.setAttribute('aria-expanded','false');}});
  document.addEventListener('click',function(e){var l=e.target.closest&&e.target.closest('a');if(!l||!window.gtag)return;var h=l.getAttribute('href')||'';
    if(h.indexOf('/book/')>-1)gtag('event','book_click',{link_text:(l.textContent||'').trim().slice(0,40),page:location.pathname});
    else if(h.indexOf('tel:')===0)gtag('event','phone_click',{page:location.pathname});
    else if(h.indexOf('sms:')===0)gtag('event','text_click',{page:location.pathname});
    else if(h.indexOf('mailto:')===0)gtag('event','email_click',{page:location.pathname});});
  var f=document.querySelector('.sa-bookbar');if(f)f.addEventListener('submit',function(){if(window.gtag)gtag('event','book_click',{link_text:'booking bar',page:location.pathname});});
  var a=document.getElementById('bci'),b=document.getElementById('bco');
  if(a&&b){var iso=function(d){return d.toISOString().slice(0,10)};a.min=iso(new Date());
    a.addEventListener('change',function(){var d=new Date(a.value+'T12:00');d.setDate(d.getDate()+1);b.min=iso(d);if(!b.value||b.value<=a.value)b.value=iso(d);});}
})();
</script>
</body></html>`;
}

// ---------------------------------------------------------------- shared content
const AMENITIES = ['Private outdoor jacuzzi', 'Traeger grill on your deck', 'Starlink high-speed wifi', 'Full kitchen and coffee bar', 'Smart TV with streaming', 'Washer and dryer', 'Mini-split heat and A/C', 'Private entrance, self check-in', 'On-site parking', 'Housekeeping every other day', 'Board games in every stay', 'Garmin inReach to borrow, free'];
const dash = (items, cls = '') => `<ul class="dash ${cls}">${items.map(i => `<li>${i}</li>`).join('')}</ul>`;
const rows = (pairs) => `<ul class="rows">${pairs.map(([k, v]) => `<li><span>${k}</span><span>${v}</span></li>`).join('')}</ul>`;
const cta = (h, p, buttons, fine = '') => `<section class="pg-cta"><div class="wrap"><h2>${h}</h2><p>${p}</p><div class="btns">${buttons}</div>${fine ? `<p class="pg-fine">${fine}</p>` : ''}</div></section>`;
const hero = (eyebrow, h1, lede, buttons = '') => `<section class="pg-hero"><div class="wrap"><p class="eyebrow">${eyebrow}</p><h1>${h1}</h1><p class="lede">${lede}</p>${buttons ? `<div class="btns">${buttons}</div>` : ''}</div></section>`;

// Reviews: words exactly as written on the platforms; names and sources as on the old site.
const LEAD = { quote: 'This was by far the best.', eyebrow: 'Six weeks in Alaska, seven stays', name: 'Michael', src: 'Airbnb', paras: [
  'Wow, what a stay! We are in Alaska for 6 weeks and this was our 7th Airbnb so far, and it was by far the best. The house and property are gorgeous. After many small cabins, this was a modern, luxurious home that still felt just as secluded and tucked away into nature—moose (and moose babies) were a regular sighting, as well as the local owl and bats.',
  'Christian and his family were very kind, gave us recommendations of what to do in the area, and took care of the hot tub every day. The location was also very convenient for our helicopter tour. We would have stayed here longer if we could (and would even live here if we could!). Highly recommend.'] };
const REVIEWS = [
  ['Katherine', 'Hotels.com', '', 'So serene and calming! The views from the living room are absolutely unreal, especially through the gorgeous floor-to-ceiling windows. While drinking coffee this morning, we even got to watch a mama moose and her two babies casually walk by! The bathrooms are beautiful, modern, and brand new, and the entire place was exceptionally clean. The bedding was also incredibly comfortable. We loved our stay so much that we actually rebooked this place for after the rest of our trip! The owner was extremely responsive and accommodating. We truly couldn’t have asked for a better stay. 10/10 would highly recommend!'],
  ['todd', 'Hotels.com', '', 'This is an awesome location and a great unit. If you’re sick of bad Alaskan motels, this is your spot.'],
  ['Andrew', 'Airbnb', 'Knik-Fairview, AK', 'Couldn’t beat the scenery. Nice architecture! Very clean with great big wall of picture windows and shower was amazing.'],
  ['Jessica', 'Airbnb', 'Mission Viejo, CA', 'Christian’s cabin was brand new and the scenery was absolutely stunning ! Very clean inside and had everything we needed, we wish we had more time there but was perfect for our Alaska helicopter tour which was 5 mins away ! Highly recommend!!!! We also saw a bunch of moose near the cabin !'],
  ['Camari', 'Airbnb', '', 'My stay was absolutely exceptional from start to finish! The Airbnb was spotless and extremely clean. Everything was beautifully maintained, cozy, and made me feel right at home. The hot tub was incredibly clean, easy to use, and the perfect way to relax after the long drive. The host was respectful, welcoming, and went above and beyond to make sure I had everything I needed. They were quick to respond to any questions and made the entire experience smooth and stress-free. I couldn’t have asked for a better stay.'],
  ['Andrea', 'Airbnb', 'Anchorage, AK', 'We stayed a night to celebrate my husband’s birthday and we enjoyed every minute. It was peaceful and secluded in a beautiful setting. Very very responsive and kind host. Definitely would recommend if you are looking for a peaceful place with mountain views out of Palmer.'],
  ['Griselda', 'Airbnb', '', 'This place was a little piece of quiet heaven!!! Loved the scenery, the nature around us, and the lay out of the home is perfect for you to enjoy every moment of it!!!! Saw Mama Moose with 2 babies, porcupine and a bear on the road coming in!!! Absolutely stunning and recommended!! Thank you Christian and family for all your hospitality and kindness!!!'],
  ['Ryan', 'Hotels.com', 'Utah', 'Great place to get away! Spent one night here on July 28th, the finale night of an 11 day trip. My wife loved seeing moose on the property both in the evening and the following morning not far from our cabin. The area around the property is beautiful with several activities close by. Would recommend this spot to families and couples — we stayed in the one bedroom unit and it fit our needs perfectly.'],
  ['Maria', 'Airbnb', '', 'This brand new stay near Anchorage was great. i loved the aesthetic and the hot tub, which i was briefly able to use during my short stay. was greeted and helped upon arrival and could imagine myself living in a home like this. the windows were awesome and necessities were provided. overall 10/10.'],
  ['Amanda & Michael', 'Google', 'West Virginia', 'We loved our stay here for our first trip to Alaska! The place was very accommodating and beautiful with a beautiful view! We saw moose and calves every night. One evening a bear came to visit while we were in the hot tub. It was centrally located so that we could fish and sightsee in many spots. We fished in several places and caught some salmon. We drove about 3½ hrs to Denali. We flew into Anchorage and was just a 45 min drive away. Highly recommend them and we will be back! This was an amazing 25th anniversary trip!'],
  ['Mark C.', 'Google', '', 'We had a great experience with Stay Alaska. The unit was perfect for our family. It was clean, sleek/modern, and had very nice furniture, tv, kitchen appliances, and top of the line washer/dryer. The hot tub was amazing and had therapeutic jets. The building is in a quiet and beautiful location. It is also conveniently located to the site of Alaska Helicopter Tours if you are doing a glacier landing or dog sledding. We highly recommend a stay here and will come again if fortunate to come back to Alaska in the future.'],
  ['S.S.', 'Google', '', 'We had a wonderful stay at this place. The cabin is modern, clean, and very comfortable. The location is unique and peaceful, making it a perfect place to relax and enjoy nature. Everything was well maintained, and the space felt fresh and welcoming. We would definitely stay here again and highly recommend it to anyone looking for a special getaway.'],
  ['Wahab A.', 'Google', '', 'Great place to stay. The apartment was exceptionally clean, well-maintained, and exactly as described. The host was professional, highly cooperative, and communication was always fast and straightforward. Everything went smoothly from check-in to check-out. Highly recommended for anyone looking for a reliable host and a clean, comfortable place.'],
  ['Travis', 'Google', '', 'What an absolutely beautiful cabin and location. Manager was extremely helpful and informative. Thank you so much!!'],
  ['Dinesh R.', 'Google', '', 'This place is beautiful and has modern accommodations. I love it and the host is awesome.'],
  ['Joan', 'Hotels.com', '', 'The house is exactly as photos appeared. The modern house was a 180 degree switch from our cabin rentals during our vacation. Everything is clean and new — it was just completed this spring. Hot tub was a nice relaxing spot after a long day of traveling.'],
];

// ---------------------------------------------------------------- pages
const pages = [];

pages.push({ path: '/', aurora: true, title: 'Cabins with Private Hot Tubs near Palmer, Alaska | Stay Alaska', description: 'Four modern cabins with private hot tubs, an hour outside Anchorage near Palmer, Alaska. Book direct and skip the service fee.', cls: 'hm-page', top: { title: 'Stay Alaska', photo: P.bannerHome }, body: `
<section class="hm-hero">
<img class="hm-hero-img" src="${P.heroHome}" alt="Aurora View Stay near Palmer, Alaska" fetchpriority="high">
<div class="hm-hero-scrim"></div>
<div class="hm-hero-inner"><div class="wrap">
<p class="eyebrow">Palmer, Alaska</p>
<h1>Modern cabins with private hot tubs, an hour outside Anchorage.</h1>
<p class="hm-lede">Four stays on a quiet wooded property in the Mat-Su Valley. Every one has its own jacuzzi, its own Traeger, and no shared walls. Moose walk past the windows most mornings.</p>
<div class="btns">${btnBook()}<a class="btn btn-ghost" href="/rooms/">See the cabins</a></div>
</div></div>
</section>

<a class="hm-p4" href="/fourpay/" aria-label="Pay in Four: hold a 2027 summer date with 25% down, then three payments before arrival">
<img class="hm-p4-img" src="${P.payBanner}" alt="Pay in Four at Stay Alaska — reserve now, pay in four installments" width="1920" height="640" loading="lazy">
<span class="hm-p4-cap">Hold a 2027 summer date with 25% down, then three payments before you arrive. <span class="hm-p4-cta">See how it works</span></span>
</a>

<section class="hm-intro">
<div class="wrap hm-intro-grid">
<div><p class="eyebrow">About Stay Alaska</p><h2>A small property, looked after closely.</h2></div>
<div class="hm-intro-body">
<p>Stay Alaska is four cabins on wooded acreage near Palmer — close enough to Knik Glacier and Pioneer Peak to make a real Alaska trip out of it, far enough off the road that the evenings are quiet.</p>
<p>The buildings are new, finished in 2026, with modern kitchens, mini-split heat, Starlink, and full-wall windows facing the mountains. There's no lobby and no front desk. You get the whole building to yourself, a hot tub on your own deck, and a grill.</p>
<p>It's owner-managed rather than run by a rental company, which is why the hot tub is checked daily, messages get answered quickly, and the recommendations you get for the area come from someone who actually drives these roads.</p>
</div>
</div>
</section>

<section class="hm-stays">
<div class="wrap">
<p class="eyebrow">The stays</p>
<h2 class="h2">Two ways to stay with us.</h2>
<div class="hm-stay-grid">
<article class="hm-stay">
<a class="hm-stay-photo" href="/rooms/#aurora"><img src="${P.auroraDeck}" alt="Aurora View Stay, the three-bedroom house, with its deck and hot tub" loading="lazy"></a>
<div class="hm-stay-body">
<h3>Aurora View Stay</h3>
<p class="hm-stay-sub">Three bedrooms · Sleeps 7</p>
<p>A private three-bedroom house for families and small groups. The living room has a 20 × 16 ft picture window looking straight out at the wilderness — it's the reason most people book it.</p>
<div class="hm-stay-meta"><span>1,500 sq ft</span><span>2 full baths</span><span>King, queen + full</span></div>
<div class="hm-stay-actions"><a class="btn btn-primary" href="${SITE.book}">Book now</a>${ext(SITE.videoAurora, 'Watch the video tour', 'hm-tour')}</div>
</div>
</article>
<article class="hm-stay">
<a class="hm-stay-photo" href="/rooms/#cabins"><img src="${P.cabinDeck}" alt="One-bedroom cabin deck with its own hot tub" loading="lazy"></a>
<div class="hm-stay-body">
<h3>Spruce, Birch &amp; Willow</h3>
<p class="hm-stay-sub">One bedroom · Sleeps 4</p>
<p>Three identical cabins set back in the trees, spaced for privacy. Right-sized for a couple, and workable for four with the twin rollaways set up in the living area. Book two if you're travelling together.</p>
<div class="hm-stay-meta"><span>750 sq ft</span><span>1 full bath</span><span>Queen + 2 twin rollaways</span></div>
<div class="hm-stay-actions"><a class="btn btn-primary" href="${SITE.book}">Book now</a>${ext(SITE.videoCabins, 'Watch the video tour', 'hm-tour')}</div>
</div>
</article>
</div>
</div>
</section>

<section class="hm-incl">
<div class="wrap">
<p class="eyebrow">Included with every stay</p>
<h2 class="h2">No add-ons, no resort fee.</h2>
${dash(AMENITIES, 'hm-incl-grid')}
<p class="hm-incl-note">Curated meals can be ordered ahead of your arrival or during your stay.</p>
</div>
</section>

<section class="hm-revs">
<div class="wrap">
<p class="eyebrow">From our first season</p>
<h2 class="h2">What guests actually said.</h2>
<div class="hm-rev-grid">
<div class="hm-rev"><p>We are in Alaska for 6 weeks and this was our 7th Airbnb so far, and it was by far the best. The house and property are gorgeous.</p><span><span class="hm-rev-name">Michael</span><span class="hm-rev-src">Airbnb</span></span></div>
<div class="hm-rev"><p>The views from the living room are absolutely unreal. While drinking coffee this morning, we even got to watch a mama moose and her two babies casually walk by! 10/10 would highly recommend.</p><span><span class="hm-rev-name">Katherine</span><span class="hm-rev-src">Hotels.com</span></span></div>
<div class="hm-rev"><p>This place was a little piece of quiet heaven!!! Saw Mama Moose with 2 babies, porcupine and a bear on the road coming in!!!</p><span><span class="hm-rev-name">Griselda</span><span class="hm-rev-src">Airbnb</span></span></div>
</div>
<div class="hm-revs-more"><a class="btn btn-ghost" href="/reviews/">Read all reviews</a></div>
</div>
</section>

<section class="hm-near">
<div class="wrap">
<p class="eyebrow">Nearby</p>
<h2 class="h2">What you came to Alaska for.</h2>
<div class="hm-near-list">
${[[P.knik, 'Knik Glacier', 'https://www.knikglacier.com/', 'Guided tours or self-guided access to one of the most striking glaciers in the valley.', 'Five minutes away', 'Knik Glacier near Palmer, Alaska'],
   [P.pioneer, 'Pioneer Peak', 'https://www.alltrails.com/trail/us/alaska/pioneer-peak-trail', 'The peak that towers over the Matanuska Valley, eight minutes up the road. A serious climb, and a favourite of experienced hikers.', 'Eight minutes to the trailhead', 'Pioneer Peak above the Matanuska Valley'],
   [P.heli, 'Alaska Glacier Lodge', 'https://www.akglacierlodge.com/alltours', 'Helicopter flightseeing, remote glacier landings, and guided wilderness trips. Guests fly from here regularly.', 'Five minutes away', 'Helicopter glacier tour near Palmer, Alaska']]
  .map(([ph, name, url, text, meta, alt]) => `<article class="hm-near-card"><a class="hm-near-photo" href="${url}" target="_blank" rel="noopener"><img src="${ph}" alt="${alt}" loading="lazy"></a><div class="hm-near-text"><h3>${ext(url, name)}</h3><p>${text}</p><span class="hm-near-meta">${meta}</span></div></article>`).join('\n')}
</div>
<div style="margin-top:34px"><a class="btn btn-ghost" href="/local-attractions/">More things to do nearby</a></div>
</div>
</section>

<section class="hm-loc">
<div class="wrap hm-loc-grid">
<div>
<p class="eyebrow">Where to find us</p>
<h2>${SITE.street}, Palmer</h2>
<ul class="hm-loc-list">
<li><span>Ted Stevens Anchorage International (ANC)</span><span>~1 hr</span></li>
<li><span>Downtown Palmer</span><span>~15 min</span></li>
<li><span>Knik Glacier access</span><span>~5 min</span></li>
<li><span>Matanuska Glacier</span><span>~1 hr 15 min</span></li>
</ul>
<p class="hm-contact"><a href="tel:${SITE.phoneHref}">${SITE.phone}</a> · <a href="mailto:${SITE.email}">${SITE.email}</a><br>Call or text — we answer both.</p>
</div>
<div><iframe class="map" src="${SITE.mapEmbed}" title="Map showing Stay Alaska in Palmer, Alaska" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
</div>
</section>

<div class="hm-cta">${cta('Book direct and skip the service fee.', 'Our peak weeks sold out through July and August last summer. Reserve straight with us — same cabins, no platform markup.', `${btnBook()}<a class="btn btn-ghost" href="/fourpay/">Pay in Four</a>`)}</div>` });

const gallery = (shots, set = '') => `<div class="rm-gallery"${set ? ` data-set="${set}"` : ''}>${shots.map(([src, alt]) => `<button class="rm-shot" type="button" data-full="${src}" aria-label="Enlarge: ${esc(alt)}"><img src="${src}" alt="${esc(alt)}" loading="lazy"></button>`).join('')}</div>`;
// Silent looping clip. It loads only when scrolled near, pauses off screen, and stays a still photo
// (press play to start) for visitors who have motion turned off or are saving data.
const loopVideo = (path, label, title, note) => `<figure class="rm-video"><div class="rm-video-frame"><video muted loop playsinline preload="none" poster="/img/${path}.webp" width="1280" height="720" aria-label="${esc(label)}" data-src="/img/${path}.mp4"></video><button class="rm-video-btn" type="button" aria-label="Play video">Play</button></div><figcaption><b>${title}</b> ${note}</figcaption></figure>
<script>(function(){var f=document.currentScript.previousElementSibling,v=f.querySelector('video'),b=f.querySelector('button'),c=navigator.connection;
var off=matchMedia('(prefers-reduced-motion: reduce)').matches||!!(c&&c.saveData);
function play(){if(!v.src)v.src=v.dataset.src;v.muted=true;var p=v.play();if(p)p.catch(function(){})}
function label(){var t=v.paused?'Play':'Pause';b.textContent=t;b.setAttribute('aria-label',t+' video')}
v.addEventListener('play',label);v.addEventListener('pause',label);
b.addEventListener('click',function(){if(v.paused){off=false;play()}else{off=true;v.pause()}});
if('IntersectionObserver' in window)new IntersectionObserver(function(e){if(!e[e.length-1].isIntersecting)v.pause();else if(!off)play()},{rootMargin:'100px'}).observe(v)})()</script>`;
const specs = (s) => `<div class="rm-specs">${s.map(([n, l]) => `<div class="rm-spec"><span class="rm-spec-num">${n}</span><span class="rm-spec-label">${l}</span></div>`).join('')}</div>`;
pages.push({ path: '/rooms/', aurora: true, title: 'Alaska Cabin Rentals near Palmer — 1 & 3 Bedroom | Stay Alaska', description: 'A three-bedroom house and three one-bedroom cabins near Palmer, Alaska, each with a private jacuzzi and Traeger grill.', cls: 'rm-page', top: { title: 'Stays', photo: P.bannerRooms }, body: `
${hero('The Cabins', 'Four cabins. One quiet property.', 'A three-bedroom house and three one-bedroom cabins, spaced out on a wooded property in the Mat-Su Valley — 45 minutes from the Anchorage airport, 15 from downtown Palmer. You get the whole building to yourself. No shared walls, no lobby, no front desk.')}
<section class="rm-shared"><div class="wrap">
<p class="eyebrow">In every cabin</p>
<div class="rm-shared-grid">${['Private outdoor jacuzzi', 'Traeger grill on the deck', 'Starlink wifi', 'Full kitchen &amp; laundry', 'Self check-in, any hour'].map(t => `<div class="rm-shared-item">${t}</div>`).join('')}</div>
</div></section>

<section class="rm-unit" id="aurora"><div class="wrap">
<div class="rm-unit-head">
<div><p class="eyebrow">Sleeps 7</p><h2>Aurora View Stay</h2><p class="rm-unit-sub">The three-bedroom house</p></div>
<div class="rm-unit-body"><p>The largest place on the property, and the one families book. Floor-to-ceiling windows across the living room look out at the mountains — guests have watched a mama moose and her calves walk past while drinking their coffee. Two couples travelling together fit here without anyone drawing the short straw on beds.</p></div>
</div>
${specs([['3', 'Bedrooms'], ['2', 'Full baths'], ['7', 'Sleeps'], ['1,500', 'Square feet']])}
${dash(['Three separate bedrooms: a king, a queen and a full', 'Two full bathrooms', 'Fully equipped kitchen, washer and dryer', 'Open living and dining area', 'Wraparound private deck', 'Jacuzzi under an open Alaskan sky', 'Traeger grill for cooking outside', 'Quiet, wooded surroundings — wildlife is routine'], 'rm-feats')}
<div class="rm-book-row"><a class="btn btn-primary" href="${SITE.book}">Check dates &amp; rates</a><p class="rm-book-note">Booking direct — no platform service fee.</p></div>
${gallery([[P.auroraFront, 'Aurora View Stay from the front'], [P.auroraDeck, 'The wraparound deck and hot tub'], [P.auroraDeck2, 'Deck with a mountain view'], [P.aurora1, 'Inside Aurora View Stay'], [P.aurora2, 'Inside Aurora View Stay']], '3B1')}
</div></section>

<section class="rm-unit" id="cabins"><div class="wrap">
<div class="rm-unit-head">
<div><p class="eyebrow">Sleeps 4</p><h2>Spruce, Willow &amp; Birch</h2><p class="rm-unit-sub">Three identical one-bedroom cabins</p></div>
<div class="rm-unit-body"><p>Three cabins, built the same and finished the same, tucked into the trees far enough apart that you won't hear your neighbours. Right-sized for a couple, and workable for a family of four with the two rollaways set up in the living room. Same jacuzzi, same grill, same wifi as the big house — just less of everything else.</p></div>
</div>
${specs([['1', 'Bedroom'], ['1', 'Full bath'], ['4', 'Sleeps'], ['750', 'Square feet']])}
${dash(['One queen bedroom, plus two twin rollaways in the living area', 'Full bathroom with a walk-in shower', 'Private deck of its own', 'Jacuzzi just outside the door', 'Set back in the woods for privacy', 'Good for couples, and for families of four'], 'rm-feats')}
<div class="rm-book-row"><a class="btn btn-primary" href="${SITE.book}">Check dates &amp; rates</a><p class="rm-book-note">Three cabins available — booking direct, no platform service fee.</p></div>
${loopVideo('2026/12/cabin-living-room-loop', 'Moving through a one-bedroom cabin living room, past the dining table toward the yellow loveseat and large window', 'Step inside.', 'The living room in a one-bedroom cabin. Video made from a photo of the cabin.')}
${gallery([[P.cabinLiving, 'Living room and kitchen'], [P.cabinBed, 'Queen bedroom'], [P.cabinDeck, 'Private deck and hot tub'], [P.cabinLiving2, 'Living area'], [P.cabinShower, 'Walk-in shower'], [P.cabin1, 'Cabin interior'], [P.cabin2, 'Cabin interior'], [P.cabinBath, 'Bathroom'], [P.cabinFb, 'The cabins in the trees']], '1B1')}
</div></section>

${cta('Book the one you want, early.', 'Our peak weeks sold out through July and August last summer. For stays between May and September 2027, 25% holds the cabin and the rest is split across three later payments.', `${btnBook()}<a class="btn btn-ghost" href="/fourpay/">How Pay in Four works</a>`)}
<div class="rm-lb" id="rmLb" role="dialog" aria-modal="true" aria-label="Photo"><button class="rm-lb-close" type="button" aria-label="Close">×</button><img alt=""></div>
<script>
(function(){var lb=document.getElementById('rmLb'),im=lb.querySelector('img');
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.rm-shot');if(!b)return;im.src=b.dataset.full;im.alt=b.querySelector('img').alt;lb.classList.add('is-open');});
// Photos edited in the reservation system (Admin → Photos) replace the built-in gallery.
var esc=function(t){return String(t||'').replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
fetch('${SITE.pms}/api/public/photos').then(function(r){return r.ok?r.json():{};}).then(function(sets){
document.querySelectorAll('.rm-gallery[data-set]').forEach(function(g){var s=sets&&sets[g.dataset.set];if(!s||!s.edited||!s.photos||!s.photos.length)return;
g.innerHTML=s.photos.map(function(p){return '<button class="rm-shot" type="button" data-full="'+esc(p.src)+'" aria-label="Enlarge: '+esc(p.caption)+'"><img src="'+esc(p.sm)+'" alt="'+esc(p.caption)+'" loading="lazy"></button>';}).join('');});}).catch(function(){});
lb.addEventListener('click',function(e){if(e.target!==im)lb.classList.remove('is-open');});
document.addEventListener('keydown',function(e){if(e.key==='Escape')lb.classList.remove('is-open');});})();
</script>` });

const attrib = (name, src, place) => `<div class="rv-attrib"><span class="rv-name">${esc(name)}</span>${place ? `<span class="rv-place">${esc(place)}</span>` : ''}<span class="rv-src">${src}</span></div>`;
pages.push({ path: '/reviews/', title: 'Guest Reviews — Stay Alaska Cabins, Palmer AK', description: 'Seventeen unedited guest reviews from our first season, from Google, Airbnb and Hotels.com.', cls: 'rv-page', top: { title: 'Reviews', photo: P.bannerReviews }, body: `
${hero('Guest Reviews', 'What it\'s actually like to stay here.', 'Seventeen reviews from our first season, across Google, Airbnb and Hotels.com. Every one was written by a guest on the platform they booked through, and none of it has been edited. Two came from people who live in Alaska already.')}
<div class="wrap rv-verify">
<div class="rv-sources"><span class="rv-source-chip">Google</span><span class="rv-source-chip">Airbnb</span><span class="rv-source-chip">Hotels.com</span></div>
<p class="rv-verify-note">Reviews are collected by the booking platform, not by us — which means we can't add, remove, or reword them. Each one can be verified at its source.</p>
</div>
<section class="rv-lead"><div class="wrap rv-lead-grid">
<div><p class="eyebrow">${LEAD.eyebrow}</p><p class="rv-lead-quote">${LEAD.quote}</p></div>
<div class="rv-lead-body">${LEAD.paras.map(p => `<p>${esc(p)}</p>`).join('')}${attrib(LEAD.name, LEAD.src)}</div>
</div></section>
<section class="rv-more"><div class="wrap">
<div class="rv-section-head"><div><p class="eyebrow">First season</p><h2>The other sixteen.</h2></div><span class="rv-count">June – August 2026</span></div>
<div class="rv-grid">${REVIEWS.map(([n, s, pl, t]) => `<div class="rv-card"><p>${esc(t)}</p>${attrib(n, s, pl)}</div>`).join('\n')}</div>
</div></section>
${cta('See it for yourself next summer.', 'Four modern cabins in the Mat-Su Valley, each with a private outdoor jacuzzi and a Traeger grill. Our peak weeks sold out through July and August — and it takes 25% to hold a 2027 date.', `${btnBook()}<a class="btn btn-ghost" href="/fourpay/">How Pay in Four works</a>`)}` });

pages.push({ path: '/fourpay/', title: 'Pay in Four — Split Your 2027 Alaska Stay | Stay Alaska', description: 'Hold your 2027 summer dates with 25% down and three automatic payments before you arrive. No interest, no lender.', cls: 'p4-page', top: { title: 'Stay Alaska 2027', photo: P.bannerP4 }, body: `
${hero('Pay in Four', 'Hold your 2027 dates with 25%.', 'Alaska trips get planned far ahead, and paying for one all at once is the part that stalls people. Reserve now with a quarter of the total, and we\'ll split the rest into three payments before you arrive. No interest, no application, no third-party lender.', `${btnBook()}<a class="btn btn-ghost" href="/rooms/">See the cabins</a>`)}
<section class="p4-sched"><div class="wrap">
<p class="eyebrow">The schedule</p>
<h2 class="h2">Four equal payments.</h2>
<div class="p4-steps">
${[['Today', 'Charged when you book. Your dates are held from that moment.'], ['180 days out', 'Roughly six months before you arrive.'], ['135 days out', 'About four and a half months out.'], ['90 days out', 'Three months out, and you\'re paid in full.']].map(([w, n]) => `<div class="p4-step"><span class="p4-pct">25%</span><span class="p4-when">${w}</span><p class="p4-note">${n}</p></div>`).join('\n')}
</div>
</div></section>
<section class="p4-how"><div class="wrap">
<p class="eyebrow">How it works</p>
<h2 class="h2">Nothing for you to manage.</h2>
<div class="p4-how-grid">
<div class="p4-card"><h3>It's us, not a lender</h3><p>No credit check, no application, no financing company in the middle. You're paying us directly, on a schedule.</p></div>
<div class="p4-card"><h3>Charged automatically</h3><p>Each payment goes to the card you used at booking. We email you before every charge, so nothing arrives as a surprise.</p></div>
<div class="p4-card"><h3>Same price either way</h3><p>No interest and no fee for splitting it up. The total is identical to paying all at once.</p></div>
</div>
</div></section>
<section class="p4-terms"><div class="wrap p4-terms-grid">
<div><p class="eyebrow">The details</p><h2>What qualifies.</h2></div>
${rows([['Stay dates', 'May 1 – Sep 20, 2027'], ['Book at least', '181 days ahead'], ['Due today', '25% of the total'], ['Remaining payments', '180, 135 &amp; 90 days out'], ['Interest or fees', 'None'], ['Full refund until', '30 days before arrival'], ['Applies to', 'All four cabins']])}
</div></section>
<section class="p4-faq"><div class="wrap">
<p class="eyebrow">Questions</p>
<h2 class="h2">Before you book.</h2>
<div class="p4-qs">
${[['What if I cancel?', 'Cancel any time up to 30 days before arrival and everything you\'ve paid comes back, deposit included. Inside 30 days, our standard cancellation terms apply.'],
   ['Can I just pay it all now?', 'Yes. Pay in Four is optional — book normally and settle the whole amount at once if you\'d rather be done with it.'],
   ['What if my card changes before a payment?', 'Send us a message and we\'ll update the card on file. Easiest to do it before the next charge date rather than after a decline.'],
   ['Is my rate locked in?', 'Yes. The total is set when you book. Rate changes after that don\'t affect a reservation already on the books.'],
   ['Why 181 days?', 'The first scheduled payment lands 180 days before arrival, so the plan needs a booking made before that point for all four payments to fall in order. Booking closer in is still welcome — it just doesn\'t split four ways.']]
  .map(([q, a]) => `<div class="p4-q"><h3>${q}</h3><p>${a}</p></div>`).join('\n')}
</div>
</div></section>
${cta('Pick your dates while the calendar is open.', 'Our peak weeks sold out through July and August last summer. Booking early is how you get the cabin you want — and 25% is all it takes to hold it.', `${btnBook()}<a class="btn btn-ghost" href="/reviews/">Read guest reviews</a>`, 'Available on stays May 1 – September 20, 2027, booked at least 181 days in advance. Payments are charged automatically to the card on file, and we\'ll email you before each one. Cancel up to 30 days before arrival for a full refund, deposit included.')}` });

// Partner program: for tour operators and venues. Linked from the footer.
const JOIN = `mailto:${SITE.email}?subject=${encodeURIComponent('Stay Alaska partner program')}&body=${encodeURIComponent('Business name:\nContact name:\nEmail for statements:\nWebsite:\n')}`;
pages.push({ path: '/partners/', bookingBar: false, title: 'Partner Program for Tour Operators | Stay Alaska', description: 'Put a free Stay Alaska booking widget on your website and earn 8% of room revenue on every stay your customers book.', cls: 'p4-page pt-page', top: { title: 'Partner Program', photo: P.slides[2] }, body: `
${hero('For Mat-Su tour operators and venues', 'Send your guests to stay. Earn 8%.', 'Your customers need somewhere to sleep the night before or after their trip. Put our free booking widget on your website, and you earn 8% of the room revenue on every stay that comes through you. We handle everything else.', `<a class="btn btn-primary" href="${JOIN}">Join the program</a><a class="btn btn-ghost" href="tel:${SITE.phoneHref}">Call ${SITE.phone}</a>`)}
<section class="pt-demo"><div class="wrap">
<div class="pt-demo-head"><div><p class="eyebrow">The booking engine</p><h2>This is what your visitors see.</h2>
<p class="pt-lede">The full booking engine sits right inside your website: your customers see the cabins and photos, pick their dates and book without leaving your page. Try it below. It works exactly as it will on your site.</p></div>
${dash(['<b>Full booking engine:</b> the whole booking page, payment included, inside your site (shown here)', '<b>Search box:</b> a compact version that fits in a sidebar and opens our booking page', '<b>Plain link:</b> for a button, a confirmation email or a social post'])}</div>
<div class="pt-demo-box"><div id="ptWidget"></div><script src="${new URL(SITE.book).origin}/widget.js" data-demo="1" data-mode="full" data-target="#ptWidget" async></script></div>
</div></section>
<section class="p4-sched"><div class="wrap">
<p class="eyebrow">How it works</p>
<h2 class="h2">Ten minutes to set up. Nothing to run.</h2>
<div class="p4-steps">
${[['1', 'Paste one line', 'We email you a line of code. Your web person pastes it on any page: Lodging, Plan Your Trip or your booking confirmation.'], ['2', 'Guests book direct', 'They book and pay us. Questions, check-in and support are on us, never on you.'], ['3', 'You get the credit', 'Every booking through your widget or link is credited to you, even if the guest comes back and books within 90 days.'], ['4', 'Paid every month', 'On the 1st you get a PDF statement with views, bookings and commission owed, then payment.']].map(([n, w, t]) => `<div class="p4-step"><span class="p4-pct">${n}</span><span class="p4-when">${w}</span><p class="p4-note">${t}</p></div>`).join('\n')}
</div>
</div></section>
<section class="p4-how"><div class="wrap">
<p class="eyebrow">Why partners like it</p>
<h2 class="h2">Good for your customers, good for you.</h2>
<div class="p4-how-grid">
<div class="p4-card"><h3>A better trip for your guests</h3><p>Early tours and long days go better when the bed is close. Our cabins are five minutes from Knik Glacier, 20 minutes from Hatcher Pass and 45 from Anchorage.</p></div>
<div class="p4-card"><h3>Money for a link</h3><p>8% of room revenue on every completed stay. A four-night stay in the three-bedroom house can earn you around $150, for a recommendation you were going to make anyway.</p></div>
<div class="p4-card"><h3>You can see it working</h3><p>Your monthly statement shows how many times the widget was seen, how many dates were searched, who clicked through and what they booked.</p></div>
</div>
</div></section>
<section class="pt-stays"><div class="wrap">
<p class="eyebrow">Where your guests stay</p>
<h2 class="h2">Modern cabins with private hot tubs.</h2>
<div class="pt-photos"><img src="${P.auroraDeck}" alt="The three-bedroom house deck under the northern lights" loading="lazy"><img src="${P.cabinLiving}" alt="Living room and kitchen" loading="lazy"><img src="${P.cabinDeck}" alt="Private deck with hot tub" loading="lazy"></div>
<p class="pt-lede">A three-bedroom house for families and groups, and one-bedroom cabins for couples. Every stay has a private hot tub, a Traeger grill, a full kitchen, Starlink wifi and self check-in. <a href="/rooms/">See the cabins</a> · <a href="/reviews/">Read guest reviews</a></p>
</div></section>
<section class="p4-terms"><div class="wrap p4-terms-grid">
<div><p class="eyebrow">The details</p><h2>Simple terms.</h2></div>
${rows([['Commission', '8% of room revenue'], ['Calculated on', 'Room rate after discounts, before tax'], ['Earned', 'When the guest checks out'], ['Cancelled stays', 'No commission'], ['Credit window', '90 days'], ['Statements', 'PDF on the 1st of each month'], ['Paid', 'Monthly: check, ACH or Zelle'], ['Cost to join', 'Nothing']])}
</div></section>
<section class="p4-faq"><div class="wrap">
<p class="eyebrow">Questions</p>
<h2 class="h2">Before you sign up.</h2>
<div class="p4-qs">
${[['Will it slow down my website?', 'No. It is one small script that loads after the rest of your page, and it stores no cookies on your site.'],
   ['Who answers guest questions?', 'We do, by phone, text and email, before and during the stay. You never have to field a lodging question again.'],
   ['Can my customers get a discount?', 'Yes, if you like. We can attach a promo code to your widget so your customers see a lodging discount automatically.'],
   ['What if a guest books later without the widget?', 'If they come back on the same phone or computer, or book with the same email, within 90 days, the booking is still credited to you.'],
   ['Is there a contract?', 'No. Take the widget down whenever you want. Commission already earned is still paid.']]
  .map(([q, a]) => `<div class="p4-q"><h3>${q}</h3><p>${a}</p></div>`).join('\n')}
</div>
</div></section>
${cta('Ready to add it?', 'Email us your business name and the best address for statements. We\'ll send your code and a preview the same day.', `<a class="btn btn-primary" href="${JOIN}">Join the program</a><a class="btn btn-ghost" href="tel:${SITE.phoneHref}">Call ${SITE.phone}</a>`, `Questions? ${SITE.email} · ${SITE.phone}`)}` });

const ATTR = [
  ['helicopter', 'Helicopter tours', 'Alaska Glacier Lodge', 'https://www.akglacierlodge.com/alltours', P.heli, [['5 min', 'From the cabins'], ['Half day', 'Typical trip'], ['Book ahead', 'Summer']],
    ['Helicopter tours out over the glaciers and mountain ranges, with landings on remote ice fields you can\'t reach by road or trail. They also run glacier hikes, wildlife viewing, and backcountry trips.', 'This is the splurge, and the one guests write home about. Book it early in your stay — if weather cancels the flight, you\'ll want a second chance at it before you leave.'], null, 'See their tours'],
  ['knik', 'Knik Glacier', 'Knik Glacier', 'https://www.knikglacier.com/', P.knik2, [['5 min', 'From the cabins'], ['Half day', 'Typical trip'], ['Both', 'Guided or on your own']],
    ['Jet boat tours, glacier hikes, sightseeing runs, and photography trips — or park free at Knik Glacier Tours and head up the Knik River corridor on your own by bike or on foot.', 'The flexibility is what makes it work for most people. You can hand the day to a guide, or you can just go look at it yourself.'], null, 'Tours and access'],
  ['goldbuckle', 'UTV glacier tours', 'Gold Buckle Tours', 'https://akgoldbuckletours.com/', P.goldbuckle, [['~20 min', 'To the meeting spot'], ['1–7 hrs', 'Three tour lengths'], ['Up to 6', 'Per heated UTV']],
    ['Gold Buckle Tours runs guided side-by-side tours out the Knik River valley toward Knik Glacier. The machines are fully enclosed Kawasaki crew cabs with heat, a windshield with wipers and seats for six, so you stay warm and dry crossing creeks and gravel riverbeds. You drive yourself behind a guide, and no off-road experience is needed.', 'There are three lengths: a one-hour ride along the riverbed, good for families and first-timers; a 3 to 4 hour trip to Friday Creek with distant glacier views; and a 6 to 7 hour run all the way to the glacier lagoon, with floating ice and a hot lunch.'],
    ['Drivers must be 18 or older with a valid license; passengers just ride along', 'Tours meet at Alaska Raceway Park in Palmer (the yellow gate)', 'Bring layers, gloves and sunglasses: the wind off the glacier is cold', 'Book ahead online. High water can cancel or reschedule a trip'], 'Tours and booking'],
  ['pioneer', 'Pioneer Peak', 'Pioneer Peak', 'https://www.alltrails.com/trail/us/alaska/pioneer-peak-trail', P.pioneer, [['8 min', 'To the trailhead'], ['Strenuous', 'Difficulty'], ['Full day', 'Plan for']],
    ['The peak that towers over the Matanuska Valley, eight minutes up the road. It\'s a serious climb — steep, sustained, and not a casual afternoon — but the payoff is a full view across the valley, the glaciers, and the ranges beyond.', 'Start early, carry more water than you think you need, and tell us your plan before you go. We keep a Garmin inReach you\'re welcome to borrow.'], null, 'Trail details'],
  ['reindeer', 'Reindeer Farm', 'Reindeer Farm', 'https://reindeerfarm.com/', P.reindeer, [['15 min', 'From the cabins'], ['1–2 hrs', 'Typical visit'], ['All ages', 'Good for']],
    ['The one families come back talking about. You hand-feed the reindeer with the mountains right behind them.', 'There\'s more than reindeer — moose, bison, elk, alpacas, and yaks are all on the property. If you\'ve got kids and one free morning, spend it here.'], null, 'Hours and tickets'],
  ['hatcher', 'Hatcher Pass', 'Independence Mine & Hatcher Pass', 'https://dnr.alaska.gov/parks/aspunits/matsu/hatcherpassema.htm', P.indmine, [['~1 hr', 'From the cabins'], ['Half day', 'Typical trip'], ['Year-round', 'Hikes in summer, snow in winter']],
    ['Hatcher Pass climbs out of the valley into the Talkeetna Mountains. Near the top sits Independence Mine, a gold mine that ran from the late 1930s to about 1950 and is now a state historical park. The bunkhouses, the manager\'s house and the mill buildings still stand above treeline, and in summer trails run out across the tundra to lakes and ridges.', 'In winter the paved road from Palmer stays open to the lower lot at Independence Mine (only the last mile closes), and it\'s where locals go to sled, ski and snowshoe. The gravel road over the summit, past the mine, opens only in summer, roughly July to mid-September.'],
    ['A state parks parking fee applies at the mine and the trailheads', 'In summer the gate to the mine closes in the evening, so don\'t get locked in', 'Avalanches can close the road in winter: check road conditions before you go', 'Brown bears live up there. Make noise on the trails'], 'Park and road info'],
  ['tailrace', 'Eklutna Tailrace', 'Eklutna Tailrace', 'https://www.alltrails.com/trail/us/alaska/eklutna-tailrace-trail', P.eklutna, [['~25 min', 'From the cabins'], ['Easy', 'Difficulty'], ['1 hr', 'Typical visit']],
    ['Water discharged from the nearby power facility creates a distinct channel that locals visit year-round. The walking here is flat and easy — more of a stroll than a hike.', 'Worth pairing with something else in the same direction rather than driving out for it alone. In July it turns into a fishing spot.'], null, 'Trail details'],
  ['fishing', 'Fishing', 'Fishing in the valley', 'https://www.alaska.org/guide/mat-su-valley-fishing-spots', P.eklutna, [['July', 'King salmon'], ['Both', 'Guided or on your own'], ['Required', 'State licence']],
    ['The Mat-Su Valley fishes well in season, though it\'s a drive rather than a walk — there\'s no fishing on the property itself.'], ['King salmon usually picks up in July at Eklutna Tailrace', 'Nearby rivers and streams hold salmon and other freshwater species', 'Guided trips and self-guided access are both available'], 'Where to fish'],
];
pages.push({ path: '/local-attractions/', aurora: true, title: 'Things to Do near Palmer, Alaska — Glaciers & Hikes | Stay Alaska', description: 'Glaciers, helicopter tours, Pioneer Peak, the Reindeer Farm, Hatcher Pass and Independence Mine, all close to our cabins near Palmer.', cls: 'la-page', top: { title: 'Local Attractions', slides: P.slides }, body: `
${hero('Around the property', 'What\'s worth doing while you\'re here.', 'Two glacier outfits are five minutes from the cabins, and most of this list is inside half an hour. Hatcher Pass is the one longer drive, and worth it. This is the list we give guests when they ask — glaciers, a hard climb, an old gold mine up in the mountains, a reindeer farm the kids never forget, and a salmon run in July.')}
<nav class="la-index" aria-label="On this page"><div class="wrap la-index-list">${ATTR.map(a => `<a class="la-chip" href="#${a[0]}">${a[1]}</a>`).join('')}</div></nav>
<div class="la-items">
${ATTR.map(([id, , name, url, ph, meta, paras, list, link]) => `<article class="la-item" id="${id}"><div class="wrap la-row${ph ? '' : ' la-row-text'}">
${ph ? `<a class="la-media" href="${url}" target="_blank" rel="noopener"><img src="${ph}" alt="${esc(name)}" loading="lazy"></a>` : ''}
<div>
<h2>${ext(url, name)}</h2>
<div class="la-meta">${meta.map(([v, k]) => `<div><span class="la-meta-val">${v}</span><span class="la-meta-key">${k}</span></div>`).join('')}</div>
<div class="la-body">${paras.map(p => `<p>${esc(p)}</p>`).join('')}${list ? dash(list) : ''}</div>
${ext(url, link, 'la-link')}
</div>
</div></article>`).join('\n')}
</div>
${cta('Base yourself in the middle of it.', 'Four cabins outside Palmer with private hot tubs, five minutes from the glaciers. Ask us for recommendations when you arrive — we know the area well.', `${btnBook()}<a class="btn btn-ghost" href="/rooms/">See the cabins</a>`)}` });

pages.push({ path: '/contact-us/', title: 'Contact Stay Alaska — Cabins near Palmer, AK', description: 'Questions about which cabin fits your group or what to do nearby? Call, text or email — you get the people who run the property.', cls: 'ct-page', top: { map: true }, body: `
${hero('Contact', 'Ask us anything before you book.', 'Questions about which cabin fits your group, whether the dates you want are open, or what\'s worth doing while you\'re here — send them over. You\'ll get an answer from someone who manages the property, not a call centre.')}
<section class="ct-methods"><div class="wrap">
<p class="eyebrow">Get in touch</p>
<h2 class="h2">Three ways to reach us.</h2>
<div class="ct-grid">
<div class="ct-card"><h3>Text</h3><a class="ct-big" href="sms:${SITE.phoneHref}">${SITE.phone}</a><p>Fastest way to get us. Good for quick questions about availability or directions.</p></div>
<div class="ct-card"><h3>Call</h3><a class="ct-big" href="tel:${SITE.phoneHref}">${SITE.phone}</a><p>Same number, toll-free — call or text, whichever you prefer.</p></div>
<div class="ct-card"><h3>Email</h3><a class="ct-big" href="mailto:${SITE.email}">${SITE.email}</a><p>Best for longer questions, group bookings, or anything you'd like in writing.</p></div>
</div>
</div></section>
<section class="ct-when"><div class="wrap ct-when-grid">
<div><p class="eyebrow">Good to know</p><h2>What to expect.</h2></div>
${rows([['Response time', 'Usually within a few hours'], ['Time zone', 'Alaska Time (AKDT)'], ['Booking questions', 'Text or call is quickest'], ['Already booked?', 'Text us — we\'ll have your reservation'], ['Check-in', 'Self check-in, any hour'], ['Reservations', `<a href="${SITE.book}">Made through our booking site</a>`]])}
</div></section>
<section class="ct-find"><div class="wrap ct-find-grid">
<div>
<p class="eyebrow">Where we are</p>
<h2>${SITE.street}, ${SITE.city}</h2>
<p class="ct-addr">${ext(SITE.maps, 'Open in Google Maps')}</p>
<ul class="ct-drive">${[['Anchorage airport (ANC)', '~1 hr'], ['Downtown Palmer', '~15 min'], ['Knik Glacier access', '~5 min'], ['Alaska Glacier Lodge', '~5 min'], ['Pioneer Peak trailhead', '~8 min']].map(([k, v]) => `<li><span>${k}</span><span>${v}</span></li>`).join('')}</ul>
</div>
<iframe class="map" src="${SITE.mapEmbed}" title="Map showing Stay Alaska" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
</div></section>
<section class="ct-social"><div class="wrap">
<p class="eyebrow">Follow along</p>
<div class="ct-social-row">${ext(SITE.facebook, 'Facebook', 'ct-chip')}${ext(SITE.instagram, 'Instagram', 'ct-chip')}</div>
</div></section>
${cta('Or just check the calendar.', 'Availability and rates are live on our booking site — no need to ask us first.', `${btnBook()}<a class="btn btn-ghost" href="/rooms/">See the cabins</a>`)}` });

pages.push({ path: '/guests/', title: 'For Our Guests — Stay Alaska Guest App', description: 'Already booked? Open the Stay Alaska guest app for your door code, check-in details, cabin guide and local tips.', cls: 'gp-page', bookingBar: false, top: { title: 'Guests', photo: P.cabinDeck }, body: `
${hero('Already booked?', 'Everything for your stay, on your phone.', 'The guest app has your check-in times, your door code and an unlock button, the cabin guide — hot tub, heat, Wi-Fi — things to do nearby, and a way to message us. Anyone can open it anytime for the cabin guide and local tips. Your own stay shows up when you sign in, from a week before you arrive, and your door code appears three days before check-in.', `<a class="btn btn-primary" href="${SITE.guestApp}">Open the guest app</a><a class="btn btn-ghost" href="/policies/#house-rules">House rules</a>`)}
<section class="gp-sec"><div class="wrap gp-two">
<div><p class="eyebrow">Signing in</p><h2>Two things from your confirmation.</h2></div>
<div class="gp-prose"><p>Open the app and enter the <b>last name</b> on the booking and your <b>reservation number</b>. Or tap the link in the texts and emails we send — it signs you in by itself.</p><p>Booked more than one cabin? Any of your reservation numbers works, and the app shows every cabin in your booking, each with its own door code.</p></div>
</div></section>
<section class="gp-sec gp-alt"><div class="wrap">
<p class="eyebrow">Your stay</p>
<h2 class="h2">The short version.</h2>
<div class="gp-grid">
<div class="gp-card"><h3>Check-in</h3><p>From 4:00 PM, self check-in at any hour. Your door code arrives a few days before you do.</p></div>
<div class="gp-card"><h3>Check-out</h3><p>By 11:00 AM. Nothing to do at checkout; lock the door behind you and we'll take care of the rest.</p></div>
<div class="gp-card"><h3>Need us?</h3><p>Text <a href="sms:${SITE.phoneHref}">${SITE.phone}</a> any time during your stay.</p></div>
</div>
</div></section>` });

// Two-day staycation: the ad landing page for Alaskans. Not in the menu; kept at the same address.
const slot = (when, h, p, drive) => `<div class="slot"><div class="when">${when}</div><div class="body"><h3>${h}</h3><p>${p}</p>${drive ? `<span class="drive">${drive}</span>` : ''}</div></div>`;
pages.push({ path: '/alaskan-staycation-special/', title: 'Two-Day Alaska Staycation | Cabins in Palmer, AK', description: 'Alaska residents: 15% off any two nights at our private hot-tub cabins near Palmer, 45 minutes from Anchorage.', cls: 'sc-main', plain: true, top: { title: 'Staycation', photo: P.bannerStay }, body: `
<div id="sa-2day">
<div class="shots">
<div class="shot lead" role="img" aria-label="Cabin exterior at Stay Alaska" style="background-image:url('${P.auroraFront}')"></div>
<div class="shot" role="img" aria-label="Private outdoor hot tub" style="background-image:url('${P.auroraDeck}')"></div>
<div class="shot" role="img" aria-label="Cabin deck" style="background-image:url('${P.cabinDeck}')"></div>
<div class="shot d" role="img" aria-label="Mountain view from the property" style="background-image:url('${P.pioneer}')"></div>
<div class="shot d" role="img" aria-label="Knik Glacier" style="background-image:url('${P.knik}')"></div>
</div>

<section class="lede"><div class="wrap">
<p class="kicker">For people who already live here</p>
<p class="offer">Alaska residents — 15% off any two nights</p>
<h1>You don't have to leave the state to leave it all.</h1>
<p>Four private cabins on ten acres at the mouth of the Knik River valley. Close enough to drive up after work, far enough that nobody can reach you.</p>
<div class="hero-meta"><span><strong>45 min</strong>from Anchorage</span><span><strong>15 min</strong>to downtown Palmer</span><span><strong>5 min</strong>to the glacier valley</span></div>
<div class="booknow">
<h2>Pick your two nights</h2>
<p>Alaska residents take 15% off two nights booked direct. Call or text <span class="code">${SITE.phone}</span> and we'll set it up — or book online and mention it, and we'll apply the discount before your stay.</p>
<a class="btn" href="${SITE.book}?src=staycation">Check dates</a>
</div>
</div></section>

<section class="intro"><div class="wrap narrow">
<h2>The trip that doesn't need a plane ticket</h2>
<p>No tickets, no TSA, no eight hours in the truck to Valdez. You leave Anchorage after work on Friday, stop once for groceries, and you're in your own hot tub before the evening is over — ten acres of quiet around you and nobody else's cabin in sight.</p>
<p>Every stay is the whole building. Detached, no shared walls, no lobby, no front desk. Two of the one-bedroom cabins sit back in the trees where you won't see another structure; the third opens to the mountains, as does the three-bedroom house. Pick whichever kind of quiet you're after.</p>
<p>The two days below are a suggestion, not a schedule — you already know this country, so skip whatever you've seen a hundred times.</p>
</div></section>

<section class="day"><div class="wrap">
<div class="day-head"><span class="num">Day one</span><h2>Arrive, stock up, slow down</h2></div>
${slot('Late afternoon', 'Let yourself in', 'Check-in is on your own schedule — you get a door code, not a desk. Drop the bags, take the cover off the hot tub so it\'s ready later, and put the groceries away.')}
${slot('Early evening', 'Make your one town run', 'Groceries, the liquor store, whatever you forgot on the counter at home, and dinner downtown if you don\'t feel like cooking the first night. Go once, get everything, then leave the truck parked until morning.', '15 minutes')}
${slot('Dinner', 'Fire up the Traeger', 'Every cabin has its own grill on the deck. Bring something worth an hour of smoke. If you\'d rather skip the cooking entirely, meals can be arranged ahead of your stay — just ask when you book.')}
${slot('After dark', 'Hot tub, and nothing else', 'Private, outdoors, yours alone. In midsummer "after dark" is a figure of speech — the light holds past midnight, which is its own reason to stay in the water a while longer.')}
</div></section>

${auroraBox()}

<div class="band" role="img" aria-label="Aurora View Stay" style="background-image:url('${P.auroraFront}')"></div>

<section class="day"><div class="wrap">
<div class="day-head"><span class="num">Day two</span><h2>Everything worth seeing is close</h2></div>
${slot('Morning', 'Coffee on the deck', 'Guests regularly watch moose and calves cross the property before breakfast. Owls, porcupines and bats at dusk. Bring the good camera and stay put for a while — the wildlife comes to you here.')}
${slot('Mid-morning', 'Pioneer Peak, eight minutes out', 'You already know what the trail is. The difference is starting it eight minutes from your bed instead of ninety minutes from your house — first car in the lot, and the hot tub waiting when your knees are done.', '8 minutes to the trailhead')}
${slot('Midday', 'Drive the valley you keep meaning to drive', 'Five minutes out our road the country opens into braided river and ice, and the pavement runs out at Alaska Glacier Lodge. Most Alaskans have flown over the Knik and never once driven up to look at it from the ground. Alaska Helicopter Tours flies out of the basecamp there — same five minutes from your door — if you\'ve got out-of-town guests to impress or you\'ve never set foot on the ice.', '5 minutes')}
${slot('Afternoon', 'Pick one: reindeer or the pass', 'With kids, the Reindeer Farm is the easy win — you feed them by hand. Without kids, keep driving to Hatcher Pass for alpine tundra, old mine buildings and a long slow road above treeline.', '15 min · 1 hour')}
${slot('Evening', 'Back to the deck', 'Second night, same grill, same hot tub, less driving. This is the part people say they wish they\'d booked more of.')}
</div></section>

<section class="included"><div class="wrap">
<h2>Already in the cabin</h2>
<p>Nothing on this list is an upgrade or an add-on.</p>
<div class="grid">
${[['A private hot tub', 'Outdoors, at every unit, not shared with another guest.'], ['A Traeger grill', 'On your own deck, with room to cook for the whole group.'], ['Starlink wifi', 'Fast enough to work from, if the weekend has to stretch to Monday.'], ['A 75-inch TV', 'Log into your own streaming accounts and put the game on. Nobody here is fighting you for the remote.'], ['Trees or mountains', 'Two cabins tucked into forest, one open to the peaks, and a three-bedroom house with the mountain view.'], ['Self check-in', 'Arrive at 9pm or 1am. The code works either way.'], ['Housekeeping', 'Every other day, only if you want it.']].map(([h, p]) => `<div><h3>${h}</h3><p>${p}</p></div>`).join('')}
</div>
</div></section>

<section class="swaps"><div class="wrap">
<h2>Or reshape it entirely</h2>
<ul class="swap-list">
${[['Two days, truck parked', 'Cooler loaded before you leave town, and the vehicle doesn\'t move again until checkout. Deck, grill, hot tub, repeat. This is the one most people wish they\'d booked.'], ['Put the visitors here', 'When family flies up and your house is already full, give them a cabin fifteen minutes from Palmer instead of a hotel room in Anchorage. They get the Alaska they came for; you get your living room back at night.'], ['Two couples, two cabins', 'Book two of the one-bedrooms. Everyone gets their own hot tub and their own quiet, and you still cook dinner together — take one in the trees and one on the open side if you can\'t agree on a view.'], ['Football all weekend', 'Sign into your own streaming apps on the 75-inch, cook on the Traeger between games, and get in the hot tub at halftime. Nobody\'s schedule but yours.'], ['Midweek if your schedule bends', 'The 15% is good on any two nights, but weekends book out first — especially the one-bedrooms. A Tuesday to Thursday stay is easier to get, quieter, and the trailheads are empty.']].map(([h, p]) => `<li><strong>${h}</strong><p>${p}</p></li>`).join('')}
</ul>
</div></section>

<section class="cta" style="--cta-photo:url('${P.cabinDeck}')"><div class="wrap">
<h2>Two days is enough. Take them.</h2>
<p>Alaska residents: two nights, 15% off, direct only. Call or text <span class="code">${SITE.phone}</span>, or book online and tell us you're local. It's simpler to deal with a neighbor than a call center when plans change.</p>
<a class="btn" href="${SITE.book}?src=staycation">Check dates</a>
<p class="fineprint">Stay Alaska · ${SITE.street}, ${SITE.city}</p>
</div></section>
</div>` });

const HOUSE_RULES = ["No pets.", "Septic system: flush only human waste and toilet paper. Never flush tampons or sanitary products, any wipes (even \"flushable\"), paper towels, cotton swabs or balls, dental floss, wrappers or diapers. A trash can is in every bathroom. Plumbing or septic service caused by prohibited items costs a $700 minimum, more if repairs cost more.", "No-shows are charged 100% of the reservation.", "No more guests than the booking allows.", "Quiet hours are 10 PM to 7 AM. No parties or events.", "No smoking or vaping inside the cabins, including marijuana. Smoking inside carries a $500 cleaning fee.", "Hot tub: children must be supervised in and around the hot tub at all times. No glass in or near the tub. Put the cover back on after each use.", "Wildlife: moose and bears live here. Never feed or approach them. Keep trash, food and coolers inside, and never leave food or grease outside overnight.", "Grill: use the Traeger only where it sits on the deck, and never leave it unattended while lit.", "No fireworks and no open fires.", "Keep your door code private. Don't share it with anyone outside your group.", "Damage: tell us right away about anything broken. Guests are responsible for damage beyond normal wear.", "Winter: paths, decks and steps can be icy. Use caution, and wear proper footwear.", "Check-in is 4:00 PM and check-out is 11:00 AM. Early check-in and late check-out are available to book ahead.", "The main guest must be at least 21 years old and present for the stay."];
pages.push({ path: '/policies/', title: 'House Rules, Terms & Privacy | Stay Alaska', description: 'House rules, cancellation policy, terms and privacy policy for Stay Alaska cabins near Palmer, Alaska.', cls: 'gp-page', bookingBar: false, top: { title: 'Policies', photo: P.auroraDeck2 }, body: `
${hero('Policies', 'House rules, terms and privacy.', 'The short list of rules that keep the cabins nice for the next guest, plus how payments, cancellations, texts and your information are handled.')}
<section class="gp-sec"><div class="wrap gp-prose">
<h2 id="house-rules">House rules</h2>${dash(HOUSE_RULES.map(esc))}
<h2 id="cancellation">Cancellation</h2><p>Cancel more than 30 days before arrival and you get a full refund. Within 30 days of arrival, reservations are non-refundable, including cancellations for weather, travel delays, or personal circumstances. Some dates are marked non-refundable when you book; the policy shown at booking and in your confirmation is the one that applies. Because Alaska travel depends on flights and weather, we strongly recommend travel insurance.</p>
<h2 id="terms">Terms and conditions</h2>
<p>These terms apply to reservations made with Stay Alaska ("we", "us") at ${SITE.street}, Palmer, Alaska, whether booked on our website, by phone or through a booking site such as Airbnb or Expedia. Reservations made through a booking site are also subject to that site's terms.</p>
<p><b>Payment.</b> The price shown at booking includes the nightly rate and the Mat-Su bed tax. Unless you choose Pay in Four, the full amount is charged when you book. With Pay in Four, the remaining payments are charged automatically to the card you saved, on the dates shown in your confirmation.</p>
<p><b>Your stay.</b> You may be asked to complete a short check-in form, including a photo ID, before arrival. Damage beyond normal wear, and septic service caused by prohibited items, are charged to the card on file.</p>
<p><b>Text messages.</b> If you agree to receive texts, we send messages about your reservation only: your confirmation, check-in instructions, door code, guest app link and replies to your questions — usually about 3 per stay. Message and data rates may apply. Reply STOP to stop texts at any time, or HELP for help. Agreeing to texts is not required to book.</p>
<h2 id="privacy">Privacy</h2>
<p>We collect what we need to take and manage your reservation: your name, email, phone number, address, payment card (handled by our card processor, Stripe; we never see or store full card numbers), the guests in your party, your arrival time and vehicle, and, if you complete the check-in form, a photo of your ID.</p>
<p>We use it to confirm and manage your reservation, take payments, send check-in instructions and door codes, answer your questions, keep the property safe, and meet tax and legal requirements. We share it only with service providers that help us run your reservation (payments, email and text delivery, ID photo checking, door locks, accounting, and the booking site you used, if any). We do not sell your information. <b>Mobile numbers and text-message consent are never shared with or sold to third parties for marketing.</b></p>
<p>Reservation and payment records are kept as long as tax law requires. ID photos are checked automatically (by an AI service that confirms the photo shows an ID and reads the name and expiry date) and are deleted 180 days after check-out for stays booked and paid directly with us, so we can answer a card dispute, or 30 days after check-out for stays booked through Airbnb or Expedia. If a card payment is disputed or reported as fraud, the ID photo is kept until the matter is resolved. To see, correct or delete your information, email <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
<p style="color:var(--muted)">Effective December 17, 2026.</p>
</div></section>` });

// ---------------------------------------------------------------- search guides
// Pages written for what people search before they find us (Google Search Console, Dec 2026):
// "where to stay in Palmer", "lodging in Palmer AK", hot-tub cabin searches, and the glacier valley.
// Each has a short FAQ, also given to Google as FAQ data.
const faqLD = (faq) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) })}</script>`;
const faqBlock = (faq) => `<section class="gp-sec gp-alt"><div class="wrap gp-prose"><h2>Questions people ask</h2>${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('')}</div></section>`;
const STAYS = [['Aurora View Stay', 'Three bedrooms, two baths, about 1,500 sq ft. A king, a queen and a full bed; sleeps up to 7. Mountain views.'], ['Willow, Birch & Spruce', 'One-bedroom cabins, about 750 sq ft. A queen bed, plus two twin rollaways that set up in the living room; sleeps up to 4. Two sit back in the forest, one opens to the mountains.']];
const staysBlock = `<section class="gp-sec"><div class="wrap"><p class="eyebrow">The stays</p><h2 class="h2">Detached cabins, each with its own hot tub.</h2><div class="gp-grid">${STAYS.map(([h, p]) => `<div class="gp-card"><h3>${h}</h3><p>${p}</p></div>`).join('')}<div class="gp-card"><h3>In every one</h3><p>A private outdoor jacuzzi, a Traeger grill, a full kitchen, Starlink wifi, heat and A/C, a washer and dryer, and self check-in.</p></div></div></div></section>`;
const DRIVES = [['Anchorage airport (ANC)', '~45 min'], ['Downtown Palmer', '~15 min'], ['Knik Glacier / Alaska Glacier Lodge', '~5 min'], ['Pioneer Peak trailhead', '~8 min'], ['Reindeer Farm', '~15 min'], ['Hatcher Pass', '~1 hr']];

const GUIDES = [
  { path: '/palmer-alaska-lodging/', nav: 'Where to stay in Palmer',
    title: 'Where to Stay in Palmer, Alaska — Private Cabins with Hot Tubs | Stay Alaska',
    description: 'Where to stay in Palmer, Alaska: four detached cabins with private hot tubs, 15 minutes from downtown Palmer and 45 from Anchorage airport. Book direct.',
    photo: P.auroraFront,
    hero: ['Palmer, Alaska lodging', 'Where to stay in Palmer, Alaska.', 'Palmer has a handful of motels, some B&Bs and a lot of single listings scattered across the valley. If you want a place of your own with a hot tub on the deck, fifteen minutes from downtown and five from the glaciers, this is what we built.'],
    sections: [
      ['In town or out of it?', `<p>Staying <b>in downtown Palmer</b> puts you near restaurants and the fairgrounds. Staying <b>out toward the Knik River valley</b>, where we are, gets you quiet, dark skies and wildlife on the property — moose and calves are a regular sight — with town still only fifteen minutes away.</p><p>Wasilla has more chain hotels, and Anchorage has the most choice overall. Both put you farther from Hatcher Pass, Knik Glacier and the helicopter and jet-boat tours, which is why a lot of guests stop here instead.</p>`],
      ['How far everything is', rows(DRIVES)],
      ['When to come', `<p><b>Summer (May to mid-September)</b> is glacier tours, hiking, long light and the Alaska State Fair in Palmer at the end of August. Summer dates book far ahead, so reserve early.</p><p><b>Fall through spring</b> is aurora season: on a clear night, get in the hot tub and look north. The cabins are open all year and the hot tubs run all year.</p>`],
    ],
    faq: [
      ['Is Palmer a good base for visiting Alaska?', 'Yes, for the Mat-Su Valley. From here, Knik Glacier is about 5 minutes away, the Reindeer Farm 15, Hatcher Pass about an hour and Anchorage airport about 45 minutes.'],
      ['Do your cabins have hot tubs?', 'Every stay has its own private outdoor jacuzzi on its deck, not shared with other guests, and they run all year.'],
      ['Are you open in winter?', 'Yes. We are open year-round, and fall through spring is aurora season.'],
      ['Is it cheaper to book direct?', 'Yes. Our rates on Airbnb and Expedia are higher to cover their fees, so booking on our own site is the lowest price.'],
      ['Do you allow pets?', 'No, pets are not allowed.'],
    ] },
  { path: '/cabins-with-hot-tubs-alaska/', nav: 'Hot tub cabins',
    title: 'Private Hot Tub Cabins near Anchorage, Alaska | Stay Alaska',
    description: 'Cabins with private outdoor hot tubs, 45 minutes from Anchorage near Palmer, Alaska. Year-round, aurora season from the tub, self check-in. Book direct.',
    photo: P.auroraDeck,
    hero: ['Cabins with private hot tubs', 'A hot tub of your own, 45 minutes from Anchorage.', 'Every cabin at Stay Alaska has its own outdoor jacuzzi on its own deck. Nobody else uses it, nobody books a time slot, and it runs all year — summer evenings, January nights, and everything in between.'],
    sections: [
      ['Not a shared spa', `<p>Hotels that advertise a hot tub usually mean one tub for the whole building. Here, each detached cabin has its own on its own deck, with a Traeger grill beside it. Guests write about soaking after a long drive, and one couple had a bear wander by while they were in the water.</p>`],
      ['Aurora from the water', `<p>From fall through spring, the best seat for the northern lights is the hot tub (see <a href="${AURORA_PAGE}">tonight's forecast</a>). We are out of town, away from Palmer's lights. On a clear night with activity in the forecast, turn off the porch light, get in and look north.</p>`],
      ['How far it is', rows(DRIVES.slice(0, 3))],
    ],
    faq: [
      ['Is the hot tub private?', 'Yes. Every cabin and the three-bedroom house has its own outdoor jacuzzi on its deck. It is not shared with other guests.'],
      ['Can I use the hot tub in winter?', 'Yes. The hot tubs run year-round, including in winter.'],
      ['How far is it from Anchorage?', 'About 45 minutes from Anchorage airport (ANC), and about 15 minutes from downtown Palmer.'],
      ['Can I see the northern lights from the hot tub?', 'On clear nights with aurora activity, yes. Aurora season runs from fall through spring, and the property is away from town lights.'],
    ] },
  { path: '/knik-glacier-lodging/', nav: 'Knik Glacier lodging',
    title: 'Lodging near Knik Glacier & Alaska Glacier Lodge | Stay Alaska',
    description: 'Cabins with private hot tubs five minutes from Knik Glacier, Alaska Helicopter Tours and Knik Glacier Tours, near Palmer, Alaska. Book direct.',
    photo: P.knik,
    hero: ['Knik Glacier lodging', 'Five minutes from the glacier tours.', 'Alaska Helicopter Tours and Knik Glacier Tours both run out of the Knik River valley, about five minutes from our cabins. Stay here and you wake up next to your tour instead of driving out from Anchorage at dawn.'],
    sections: [
      ['Why stay close', `<p>Glacier flights and jet-boat trips depend on weather. Staying five minutes away means an early check-in for your tour is easy, and if weather pushes it back a day, you are still right here for the next try. Guests write that being five minutes from their helicopter tour was the reason they picked us.</p>`],
      ['The tours next door', `<p><b>Alaska Helicopter Tours</b> flies from its basecamp by Alaska Glacier Lodge: flightseeing, glacier landings and backcountry trips. <b>Knik Glacier Tours</b> runs jet-boat and glacier trips up the river. You can also go up the valley on your own: there is public access to the river corridor nearby for walking and biking. Ask us for directions.</p>`],
      ['How far everything is', rows(DRIVES)],
    ],
    faq: [
      ['How far are you from Knik Glacier tours?', 'About 5 minutes to Alaska Glacier Lodge and Knik Glacier Tours.'],
      ['Where is the closest lodging to Alaska Helicopter Tours?', 'Our cabins are about 5 minutes from the Alaska Helicopter Tours basecamp near Alaska Glacier Lodge.'],
      ['How far is Knik Glacier from Anchorage?', 'Our cabins are about 45 minutes from Anchorage airport, and the glacier tours are about 5 minutes beyond us.'],
      ['Do the cabins have hot tubs?', 'Yes. Every stay has its own private outdoor jacuzzi, which is welcome after a day on the ice.'],
    ] },
];
for (const g of GUIDES) pages.push({ path: g.path, aurora: true, title: g.title, description: g.description, cls: 'gp-page', top: { title: 'Stay Alaska', photo: g.photo }, extraHead: faqLD(g.faq), body: `
${hero(...g.hero, `${btnBook()}<a class="btn btn-ghost" href="/rooms/">See the cabins</a>`)}
${g.sections.map(([h, html], i) => `<section class="gp-sec${i % 2 ? ' gp-alt' : ''}"><div class="wrap gp-two"><div><h2>${h}</h2></div><div class="gp-prose">${html}</div></div></section>`).join('\n')}
${staysBlock}
${faqBlock(g.faq)}
${cta('Book direct for the best rate.', 'Live availability on our own booking site, with no service fee. Questions first? Call or text ' + SITE.phone + '.', `${btnBook()}<a class="btn btn-ghost" href="/local-attractions/">Things to do nearby</a>`)}` });

// ---------------------------------------------------------------- northern lights forecast
// Live box (assets/aurora.js, PMS forecast) plus the evergreen viewing guide people search for.
const AURORA_FAQ = [
  ['Can you see the northern lights in Palmer, Alaska?', 'Yes. Palmer sits at about 61.6° north, far enough north that the aurora is a regular sight from late August to mid-April on clear, dark nights. You need darkness, a clear sky and enough geomagnetic activity at the same time.'],
  ['What Kp do you need to see the aurora in Palmer?', 'Around Kp 3 the lights can show low over the northern horizon. At Kp 4 or higher they often climb overhead. Kp is only half of it: the sky also has to be clear and dark.'],
  ['What is the best month for northern lights near Palmer?', 'Any month from September through March works. Late December has the longest nights, with the sun up only about five and a half hours. The weeks around the spring and fall equinoxes are often especially active.'],
  ['What time of night is best?', 'The lights can show anytime it is fully dark, but they are often strongest between about 11 PM and 2 AM Alaska time. Step outside every 30 minutes or so rather than waiting for one perfect moment.'],
  ['How do the email alerts work?', 'Sign up with your email and confirm the link we send. On evenings when the forecast is strong and the sky over the valley should be dark and clear enough, we send one email with the best viewing hours. There are no other emails, and every alert has an unsubscribe link.'],
  ['Can I watch the northern lights from a hot tub?', 'At Stay Alaska, yes. Every cabin has its own private outdoor hot tub on its deck, out in the Knik River valley away from town lights. On a clear night with activity, turn off the porch light, get in and look north.'],
];
pages.push({ path: AURORA_PAGE, title: 'Northern Lights Forecast Tonight: Palmer, Alaska | Stay Alaska',
  description: 'Tonight’s northern lights forecast for Palmer and the Mat-Su Valley: aurora strength, cloud cover and the best viewing hours, updated every 10 minutes. Free email alerts.',
  cls: 'gp-page nl-page', top: { title: 'Northern Lights', photo: P.auroraFront }, extraHead: faqLD(AURORA_FAQ), body: `
${hero('Palmer, Alaska aurora forecast', 'Will the northern lights be out tonight?', 'Tonight’s forecast for Palmer and the Mat-Su Valley, built from three things that all have to line up: aurora strength from NOAA, cloud cover over the valley, and how dark it gets. It updates every 10 minutes.')}
${auroraBox(true)}
<section class="gp-sec"><div class="wrap gp-two"><div><h2>How to read the forecast</h2></div><div class="gp-prose">
<p><b>Kp</b> is NOAA’s 0 to 9 scale of geomagnetic activity. In Palmer, around Kp 3 can bring a glow low in the north, and Kp 4 or more often brings the lights overhead.</p>
<p><b>Cloud cover</b> matters as much as Kp. A strong storm behind solid cloud shows you nothing, while a modest night under a clear sky can be beautiful. We check the cloud forecast for the Knik River valley hour by hour.</p>
<p><b>Darkness</b> is the third piece. From late April to mid-August, Alaska nights stay too light to see the aurora, however active it is.</p>
<p>A forecast is a probability, not a promise. The aurora comes and goes in waves, so check the sky now and then through the evening.</p>
</div></div></section>
<section class="gp-sec gp-alt"><div class="wrap gp-two"><div><h2>When to look</h2></div><div class="gp-prose">
<p><b>Season:</b> late August through mid-April. September and March are often active, and December and January give you the most hours of darkness.</p>
<p><b>Time of night:</b> anytime it is fully dark, but often strongest from about 11 PM to 2 AM.</p>
<p><b>Which way:</b> north. It often starts as a pale green arc low on the northern horizon, then brightens, ripples and can spread across the sky.</p>
</div></div></section>
<section class="gp-sec"><div class="wrap gp-two"><div><h2>Where to watch near Palmer</h2></div><div class="gp-prose">
<p>Get away from streetlights and find an open view to the north. Downtown Palmer and Wasilla are bright, so head out of town.</p>
<p><b>The Knik River valley</b>, east of Palmer, is dark and wide open. Use pullouts and parking areas, and pull fully off the road.</p>
<p><b>Hatcher Pass</b>, about an hour from us, gets you up above the valley. In winter the paved road is open to the lower lot at Independence Mine; check road and avalanche conditions before you go.</p>
<p>Or skip the drive: every Stay Alaska cabin has a private hot tub on its own deck, out of town in the Knik River valley.</p>
</div></div></section>
<section class="gp-sec gp-alt"><div class="wrap gp-two"><div><h2>Photographing it</h2></div><div class="gp-prose">
<p><b>Phones work well now.</b> Use night mode and hold the phone still: rest it on a deck rail or a car roof. Phone cameras often pick up a faint aurora before your eyes do.</p>
<p><b>With a camera:</b> use a tripod, focus manually on a distant light or bright star, open the lens wide, and start around ISO 1600 with an exposure of 5 to 10 seconds. Shorten the exposure when the lights move fast.</p>
<p><b>Dress for it.</b> Winter nights here can drop below zero. Hand warmers and a spare battery in an inside pocket help, because cold drains batteries fast.</p>
</div></div></section>
${faqBlock(AURORA_FAQ)}
${cta('Watch from your own hot tub.', 'Four cabins near Palmer, each with a private outdoor hot tub, out in the Knik River valley away from town lights. Open all year.', `${btnBook()}<a class="btn btn-ghost" href="/cabins-with-hot-tubs-alaska/">Hot tub cabins</a>`)}` });

// ---------------------------------------------------------------- write
mkdirSync(join(OUT, 'assets'), { recursive: true });
writeFileSync(join(OUT, 'assets', CSS_NAME), CSS);
writeFileSync(join(OUT, 'assets', AURORA_JS_NAME), AURORA_JS);
writeFileSync(join(OUT, 'assets', 'site.css'), CSS); // old name, for anyone still holding it
if (existsSync(join(ROOT, 'img'))) cpSync(join(ROOT, 'img'), join(OUT, 'img'), { recursive: true, filter: (f) => !f.endsWith('SOURCES.txt') && !existsSync(f + '.webp') }); // originals stay in the repo; the site ships the web copies
for (const p of pages) {
  const dir = join(OUT, p.path); mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), page(p));
}
// /reserve sends people straight to the booking page
mkdirSync(join(OUT, 'reserve'), { recursive: true });
writeFileSync(join(OUT, 'reserve', 'index.html'), `<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${SITE.book}"><meta name="robots" content="noindex"><title>Reserve | Stay Alaska</title><p>Taking you to <a href="${SITE.book}">our booking page</a>…</p>`);
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n`);
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.filter(p => !p.noindex).map(p => `<url><loc>${SITE.url}${p.path}</loc></url>`).join('')}</urlset>\n`);
writeFileSync(join(OUT, '404.html'), page({ noindex: true, path: '/404', title: 'Page not found | Stay Alaska', description: 'This page has moved.', cls: 'gp-page', bookingBar: false, top: { title: 'Page not found', photo: P.bannerHome }, body: hero('404', 'That page moved.', 'Everything from the old site is still here — try the menu above.', `${btnBook()}<a class="btn btn-ghost" href="/">Home</a>`) }));
const remote = Object.values(P).flat().filter(u => u.startsWith('http')).length;
console.log(`Built ${pages.length} pages; ${localHits} photo uses served from img/, ${remote} still loading from the old site.`);
