// Builds 907stay.com into dist/. Run: node src/build.mjs
// Every page shares one header and footer from here, so a phone number or a link changes in one place.
import { mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, copyFileSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'dist');

// ---- Settings you may change -------------------------------------------------
const SITE = {
  name: 'Stay Alaska',
  url: 'https://907stay.com',
  book: 'https://stayalaskapms.netlify.app/book/',      // the new booking page
  guestApp: 'https://stayalaska.netlify.app/',          // the guest app
  phone: '(907) 213-1865', phoneHref: '+19072131865',
  tollFree: '(877) 907-7829',
  email: 'info@907stay.com',
  address: '11245 S Nystrom Way', city: 'Palmer, AK 99645',
  maps: 'https://www.google.com/maps/search/?api=1&query=11245+S+Nystrom+Way+Palmer+AK+99645',
  facebook: 'https://www.facebook.com/profile.php?id=61575965132763',
  instagram: 'https://www.instagram.com/stay_alaska_palmer_ak/',
  videoAurora: 'XWAGxWyDa6Q', videoCabins: 'QQNq-cefs54',
};

// Photos: a file with the same name in img/ is used if it is there; otherwise the picture
// still loads from the old WordPress site. Drop the originals into img/ before the switch.
const local = new Set(existsSync(join(ROOT, 'img')) ? readdirSync(join(ROOT, 'img')) : []);
const img = (wpPath) => { const f = basename(wpPath); return local.has(f) ? `/img/${f}` : `https://907stay.com/wp-content/uploads/${wpPath}`; };
const P = {
  logo: img('2026/01/Logo.png'),
  hero: img('2026/08/aurora-front.jpg.avif'),
  payBanner: img('2026/08/stay-alaska-pay-in-four-banner-1920.jpg'),
  auroraDeck: img('2026/08/3-Bedroom-Full-Deck.png'),
  auroraDeck2: img('2026/08/3-BD-Deck.png'),
  aurora1: img('2026/08/IMG_3936-scaled.jpg'),
  aurora2: img('2026/08/IMG_3909-scaled.jpg'),
  cabinDeck: img('2026/05/Deck.png'),
  cabinLiving: img('2026/05/Living-Room-and-Kitchen-scaled.jpg'),
  cabinLiving2: img('2026/05/living-room-2.png'),
  cabinBed: img('2026/05/Bedroom-scaled.jpg'),
  cabinShower: img('2026/05/Shower.png'),
  cabinBath: img('2026/05/Bathroom.png'),
  cabin1: img('2026/05/IMG_3858-scaled.jpg'),
  cabin2: img('2026/05/IMG_3865-scaled.jpg'),
  knik: img('2026/01/4f_5_11zon.jpg'),
  pioneer: img('2026/08/pionner-peak.webp'),
  heli: img('2026/02/Photo-161-scaled.jpg'),
  reindeer: img('2026/04/Reindeer-farm.jpg'),
  eklutna: img('2026/04/eklutna.jpg'),
  social: img('2026/02/626818590_1389455306294378_7508160063040583791_n.jpg'),
};

const NAV = [['/', 'Home'], ['/rooms/', 'Cabins'], ['/reviews/', 'Reviews'], ['/fourpay/', 'Pay in Four'], ['/local-attractions/', 'Nearby'], ['/contact-us/', 'Contact'], ['/guests/', 'Guests']];
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function page({ path, title, description, body, heroHeader = true }) {
  const nav = NAV.map(([href, label]) => `<a href="${href}"${href === path ? ' class="on"' : ''}>${label}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE.url}${path}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${P.hero}"><meta property="og:url" content="${SITE.url}${path}">
<link rel="icon" href="${P.logo}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Sora:wght@500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'LodgingBusiness', name: 'Stay Alaska', url: SITE.url, telephone: '+1-907-213-1865', email: SITE.email, image: P.hero, address: { '@type': 'PostalAddress', streetAddress: SITE.address, addressLocality: 'Palmer', addressRegion: 'AK', postalCode: '99645', addressCountry: 'US' }, amenityFeature: ['Hot tub', 'Free WiFi', 'Kitchen', 'Free parking'].map(n => ({ '@type': 'LocationFeatureSpecification', name: n, value: true })) })}</script>
</head><body>
<header class="top${heroHeader ? '' : ' solid'}"><div class="wrap">
  <a class="logo" href="/"><img src="${P.logo}" alt="Stay Alaska" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'Stay Alaska'}))"></a>
  <button class="menu" aria-label="Menu" onclick="document.querySelector('nav.main').classList.toggle('open')">☰</button>
  <nav class="main">${nav}<a class="btn" href="${SITE.book}">Reserve</a></nav>
</div></header>
${body}
<footer class="site"><div class="wrap">
  <div class="cols">
    <div><h4>Stay Alaska</h4><p>Four modern cabins with private hot tubs near Palmer, Alaska.</p>
      <p><a href="${SITE.maps}">${SITE.address}<br>${SITE.city}</a></p>
      <p><a href="tel:${SITE.phoneHref}">${SITE.phone}</a> · <a href="mailto:${SITE.email}">${SITE.email}</a></p></div>
    <div><h4>Explore</h4><ul>${NAV.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}<li><a href="${SITE.book}">Reserve</a></li></ul></div>
    <div><h4>Follow</h4><ul><li><a href="${SITE.facebook}">Facebook</a></li><li><a href="${SITE.instagram}">Instagram</a></li></ul>
      <h4 style="margin-top:22px">Policies</h4><ul><li><a href="/policies/#house-rules">House rules</a></li><li><a href="/policies/#terms">Terms</a></li><li><a href="/policies/#privacy">Privacy</a></li></ul></div>
  </div>
  <div class="fine"><span>© ${new Date().getFullYear()} Stay Alaska. All rights reserved.</span><span>Booking direct — no platform service fee.</span></div>
</div></footer>
</body></html>`;
}

// Booking bar: sends the dates straight to the booking page, which searches right away.
const bookbar = `<form class="bookbar" action="${SITE.book}" method="get">
  <div><label for="bci">Check in</label><input type="date" id="bci" name="checkIn" required></div>
  <div><label for="bco">Check out</label><input type="date" id="bco" name="checkOut" required></div>
  <div><label for="bad">Adults</label><select id="bad" name="adults">${[1, 2, 3, 4, 5, 6, 7].map(n => `<option${n === 2 ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
  <div><label for="bch">Children</label><select id="bch" name="children">${[0, 1, 2, 3, 4, 5].map(n => `<option>${n}</option>`).join('')}</select></div>
  <div><label for="bpr">Promo code</label><input id="bpr" name="promo" placeholder="Optional"></div>
  <div class="go"><button class="btn" type="submit">Check availability</button></div>
  <input type="hidden" name="src" value="907stay.com">
</form>
<script>(()=>{const t=new Date(),iso=d=>d.toISOString().slice(0,10),a=document.getElementById('bci'),b=document.getElementById('bco');a.min=iso(t);a.addEventListener('change',()=>{const d=new Date(a.value+'T12:00');d.setDate(d.getDate()+1);b.min=iso(d);if(!b.value||b.value<=a.value)b.value=iso(d);});})();</script>`;

const AMENITIES = ['Private outdoor jacuzzi', 'Traeger grill on your deck', 'Starlink high-speed wifi', 'Full kitchen and coffee bar', 'Smart TV with streaming', 'Washer and dryer', 'Mini-split heat and A/C', 'Private entrance, self check-in', 'On-site parking', 'Housekeeping every other day', 'Board games in every stay', 'Garmin inReach to borrow, free'];
const ticks = (a, cls = '') => `<ul class="ticks ${cls}">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const payBanner = `<div class="banner">Hold a 2027 summer date with 25% down, then three payments before you arrive. <a href="/fourpay/">See how it works</a></div>`;

const REVIEWS = [
  'So serene and calming! The views from the living room are absolutely unreal, especially through the gorgeous floor-to-ceiling windows. While drinking coffee this morning, we even got to watch a mama moose and her two babies casually walk by! The bathrooms are beautiful, modern, and brand new, and the entire place was exceptionally clean. The bedding was also incredibly comfortable. We loved our stay so much that we actually rebooked this place for after the rest of our trip! The owner was extremely responsive and accommodating. We truly couldn’t have asked for a better stay. 10/10 would highly recommend!',
  'This is an awesome location and a great unit. If you’re sick of bad Alaskan motels, this is your spot.',
  'Couldn’t beat the scenery. Nice architecture! Very clean with great big wall of picture windows and shower was amazing.',
  'Christian’s cabin was brand new and the scenery was absolutely stunning ! Very clean inside and had everything we needed, we wish we had more time there but was perfect for our Alaska helicopter tour which was 5 mins away ! Highly recommend!!!! We also saw a bunch of moose near the cabin !',
  'My stay was absolutely exceptional from start to finish! The Airbnb was spotless and extremely clean. Everything was beautifully maintained, cozy, and made me feel right at home. The hot tub was incredibly clean, easy to use, and the perfect way to relax after the long drive. The host was respectful, welcoming, and went above and beyond to make sure I had everything I needed. They were quick to respond to any questions and made the entire experience smooth and stress-free. I couldn’t have asked for a better stay.',
  'We stayed a night to celebrate my husband’s birthday and we enjoyed every minute. It was peaceful and secluded in a beautiful setting. Very very responsive and kind host. Definitely would recommend if you are looking for a peaceful place with mountain views out of Palmer.',
  'This place was a little piece of quiet heaven!!! Loved the scenery, the nature around us, and the lay out of the home is perfect for you to enjoy every moment of it!!!! Saw Mama Moose with 2 babies, porcupine and a bear on the road coming in!!! Absolutely stunning and recommended!! Thank you Christian and family for all your hospitality and kindness!!!',
  'Great place to get away! Spent one night here on July 28th, the finale night of an 11 day trip. My wife loved seeing moose on the property both in the evening and the following morning not far from our cabin. The area around the property is beautiful with several activities close by. Would recommend this spot to families and couples — we stayed in the one bedroom unit and it fit our needs perfectly.',
  'This brand new stay near Anchorage was great. i loved the aesthetic and the hot tub, which i was briefly able to use during my short stay. was greeted and helped upon arrival and could imagine myself living in a home like this. the windows were awesome and necessities were provided. overall 10/10.',
  'We loved our stay here for our first trip to Alaska! The place was very accommodating and beautiful with a beautiful view! We saw moose and calves every night. One evening a bear came to visit while we were in the hot tub. It was centrally located so that we could fish and sightsee in many spots. We fished in several places and caught some salmon. We drove about 3½ hrs to Denali. We flew into Anchorage and was just a 45 min drive away. Highly recommend them and we will be back! This was an amazing 25th anniversary trip!',
  'We had a great experience with Stay Alaska. The unit was perfect for our family. It was clean, sleek/modern, and had very nice furniture, tv, kitchen appliances, and top of the line washer/dryer. The hot tub was amazing and had therapeutic jets. The building is in a quiet and beautiful location. It is also conveniently located to the site of Alaska Helicopter Tours if you are doing a glacier landing or dog sledding. We highly recommend a stay here and will come again if fortunate to come back to Alaska in the future.',
  'We had a wonderful stay at this place. The cabin is modern, clean, and very comfortable. The location is unique and peaceful, making it a perfect place to relax and enjoy nature. Everything was well maintained, and the space felt fresh and welcoming. We would definitely stay here again and highly recommend it to anyone looking for a special getaway.',
  'Great place to stay. The apartment was exceptionally clean, well-maintained, and exactly as described. The host was professional, highly cooperative, and communication was always fast and straightforward. Everything went smoothly from check-in to check-out. Highly recommended for anyone looking for a reliable host and a clean, comfortable place.',
  'What an absolutely beautiful cabin and location. Manager was extremely helpful and informative. Thank you so much!!',
  'This place is beautiful and has modern accommodations. I love it and the host is awesome.',
  'The house is exactly as photos appeared. The modern house was a 180 degree switch from our cabin rentals during our vacation. Everything is clean and new — it was just completed this spring. Hot tub was a nice relaxing spot after a long day of traveling.',
];
const FEATURED = 'Wow, what a stay! We are in Alaska for 6 weeks and this was our 7th Airbnb so far, and it was by far the best. The house and property are gorgeous. After many small cabins, this was a modern, luxurious home that still felt just as secluded and tucked away into nature—moose (and moose babies) were a regular sighting, as well as the local owl and bats.\n\nChristian and his family were very kind, gave us recommendations of what to do in the area, and took care of the hot tub every day. The location was also very convenient for our helicopter tour. We would have stayed here longer if we could (and would even live here if we could!). Highly recommend.';

const peakCta = (title, text) => `<section class="navy cta"><div class="wrap"><h2>${title}</h2><p>${text}</p><div class="btns" style="justify-content:center"><a class="btn" href="${SITE.book}">Check availability</a><a class="btn ghost" href="/rooms/">See the cabins</a></div></div></section>`;

// ---------------------------------------------------------------- pages
const pages = [];

pages.push({ path: '/', title: 'Cabins with Private Hot Tubs near Palmer, Alaska | Stay Alaska', description: 'Four modern cabins with private hot tubs, an hour outside Anchorage near Palmer, Alaska. Book direct and skip the service fee.', body: `
<div class="hero" style="background-image:url('${P.hero}')"><div class="wrap">
  <p class="eyebrow">Palmer, Alaska</p>
  <h1>Modern cabins with private hot tubs, an hour outside Anchorage.</h1>
  <p class="lead">Four stays on a quiet wooded property in the Mat-Su Valley. Every one has its own jacuzzi, its own Traeger, and no shared walls. Moose walk past the windows most mornings.</p>
  <div class="btns"><a class="btn" href="${SITE.book}">Check availability</a><a class="btn ghost" href="/rooms/">See the cabins</a></div>
  ${bookbar}
</div></div>
${payBanner}
<section><div class="wrap split">
  <div><p class="eyebrow">About Stay Alaska</p><h2>A small property, looked after closely.</h2>
  <p>Stay Alaska is four cabins on wooded acreage near Palmer — close enough to Knik Glacier and Pioneer Peak to make a real Alaska trip out of it, far enough off the road that the evenings are quiet.</p>
  <p>The buildings are new, finished in 2026, with modern kitchens, mini-split heat, Starlink, and full-wall windows facing the mountains. There's no lobby and no front desk. You get the whole building to yourself, a hot tub on your own deck, and a grill.</p>
  <p>It's owner-managed rather than run by a rental company, which is why the hot tub is checked daily, messages get answered quickly, and the recommendations you get for the area come from someone who actually drives these roads.</p></div>
  <img class="photo" src="${P.auroraDeck}" alt="Aurora View Stay deck" loading="lazy">
</div></section>
<section class="cream"><div class="wrap">
  <p class="eyebrow">The stays</p><h2>Two ways to stay with us.</h2>
  <div class="cards" style="margin-top:30px">
    <div class="card"><img src="${P.auroraDeck}" alt="Aurora View Stay" loading="lazy"><div class="body"><div class="meta">Three bedrooms · Sleeps 7</div><h3>Aurora View Stay</h3><p>A private three-bedroom house for families and small groups. The living room has a 20 × 16 ft picture window looking straight out at the wilderness — it's the reason most people book it.</p><div class="btns"><a class="btn" href="${SITE.book}">Book now</a><a class="btn dark" href="/rooms/#aurora">Details</a></div></div></div>
    <div class="card"><img src="${P.cabinDeck}" alt="One-bedroom cabin deck" loading="lazy"><div class="body"><div class="meta">One bedroom · Sleeps 4</div><h3>Spruce, Birch &amp; Willow</h3><p>Three identical cabins set back in the trees, spaced for privacy. Right-sized for a couple, and workable for four with the twin rollaways set up in the living area. Book two if you're travelling together.</p><div class="btns"><a class="btn" href="${SITE.book}">Book now</a><a class="btn dark" href="/rooms/#cabins">Details</a></div></div></div>
  </div>
</div></section>
<section><div class="wrap split rev">
  <div><p class="eyebrow">Included with every stay</p><h2>No add-ons, no resort fee.</h2>${ticks(AMENITIES)}<p style="color:var(--mute)">Curated meals can be ordered ahead of your arrival or during your stay.</p></div>
  <img class="photo" src="${P.cabinLiving}" alt="Living room and kitchen" loading="lazy">
</div></section>
<section class="cream"><div class="wrap">
  <p class="eyebrow">From our first season</p><h2>What guests actually said.</h2>
  <div class="quotes" style="margin-top:26px">
    <blockquote class="quote">We are in Alaska for 6 weeks and this was our 7th Airbnb so far, and it was by far the best. The house and property are gorgeous.</blockquote>
    <blockquote class="quote">The views from the living room are absolutely unreal. While drinking coffee this morning, we even got to watch a mama moose and her two babies casually walk by! 10/10 would highly recommend.</blockquote>
    <blockquote class="quote">This place was a little piece of quiet heaven!!! Saw Mama Moose with 2 babies, porcupine and a bear on the road coming in!!!</blockquote>
  </div>
  <p style="margin-top:24px"><a href="/reviews/">Read all seventeen reviews →</a></p>
</div></section>
<section><div class="wrap">
  <p class="eyebrow">Nearby</p><h2>What you came to Alaska for.</h2>
  <div class="cards" style="margin-top:26px">
    <div class="card"><img src="${P.knik}" alt="Knik Glacier" loading="lazy"><div class="body"><h3>Knik Glacier</h3><p>Guided tours or self-guided access to one of the most striking glaciers in the valley.</p></div></div>
    <div class="card"><img src="${P.pioneer}" alt="Pioneer Peak" loading="lazy"><div class="body"><h3>Pioneer Peak</h3><p>The mountain you'll see from the deck. A serious climb, and a favourite of experienced hikers.</p></div></div>
    <div class="card"><img src="${P.heli}" alt="Helicopter over a glacier" loading="lazy"><div class="body"><h3>Alaska Glacier Lodge</h3><p>Helicopter flightseeing, remote glacier landings, and guided wilderness trips. Guests fly from here regularly.</p></div></div>
  </div>
  <p style="margin-top:24px"><a href="/local-attractions/">More things to do →</a></p>
</div></section>
<section class="cream"><div class="wrap split">
  <div><p class="eyebrow">Where to find us</p><h2>${SITE.address}, Palmer</h2>
  <table class="table"><tr><td>Ted Stevens Anchorage International (ANC)</td><td>~1 hr</td></tr><tr><td>Downtown Palmer</td><td>~15 min</td></tr><tr><td>Knik Glacier access</td><td>~5 min</td></tr><tr><td>Matanuska Glacier</td><td>~1 hr 15 min</td></tr></table>
  <p style="margin-top:18px"><a href="tel:${SITE.phoneHref}">${SITE.phone}</a> · <a href="mailto:${SITE.email}">${SITE.email}</a><br><span style="color:var(--mute)">Call or text — we answer both.</span></p></div>
  <iframe title="Map" class="video" style="aspect-ratio:4/3" loading="lazy" src="https://www.google.com/maps?q=11245+S+Nystrom+Way,+Palmer,+AK+99645&output=embed"></iframe>
</div></section>
${peakCta('Book direct and skip the service fee.', 'Our peak weeks sold out through July and August last summer. Reserve straight with us — same cabins, no platform markup.')}` });

pages.push({ path: '/rooms/', title: 'Alaska Cabin Rentals near Palmer — 1 & 3 Bedroom | Stay Alaska', description: 'A three-bedroom house and three one-bedroom cabins near Palmer, Alaska, each with a private jacuzzi and Traeger grill.', body: `
<div class="hero short" style="background-image:url('${P.auroraDeck2}')"><div class="wrap"><p class="eyebrow">The Cabins</p><h1>Four cabins. One quiet property.</h1>
<p class="lead">A three-bedroom house and three one-bedroom cabins, spaced out on a wooded property in the Mat-Su Valley — 45 minutes from the Anchorage airport, 15 from downtown Palmer. You get the whole building to yourself. No shared walls, no lobby, no front desk.</p></div></div>
<section class="cream"><div class="wrap"><p class="eyebrow">In every cabin</p>${ticks(AMENITIES)}</div></section>
<section id="aurora"><div class="wrap split">
  <div><p class="eyebrow">Sleeps 7</p><h2>Aurora View Stay</h2><p class="meta">The three-bedroom house</p>
  <div class="facts"><span>1,500 sq ft</span><span>2 full baths</span><span>King + 2 full beds</span></div>
  <p>The largest place on the property, and the one families book. Floor-to-ceiling windows across the living room look out at the mountains — guests have watched a mama moose and her calves walk past while drinking their coffee. Two couples travelling together fit here without anyone drawing the short straw on beds.</p>
  ${ticks(['Three separate bedrooms — a king and two full beds', 'Two full bathrooms', 'Fully equipped kitchen, washer and dryer', 'Open living and dining area', 'Wraparound private deck', 'Jacuzzi under an open Alaskan sky', 'Traeger grill for cooking outside', 'Quiet, wooded surroundings — wildlife is routine'], 'one')}
  <p style="color:var(--mute)">Booking direct — no platform service fee.</p>
  <div class="btns"><a class="btn" href="${SITE.book}">Book now</a></div></div>
  <div><img class="photo" src="${P.aurora1}" alt="Aurora View Stay living room" loading="lazy"><div class="cards" style="grid-template-columns:1fr 1fr;gap:12px;margin-top:12px"><img class="photo" src="${P.aurora2}" alt="" loading="lazy"><img class="photo" src="${P.auroraDeck}" alt="" loading="lazy"></div>
  <iframe class="video" style="margin-top:12px" loading="lazy" src="https://www.youtube-nocookie.com/embed/${SITE.videoAurora}" title="Aurora View Stay video tour" allowfullscreen></iframe></div>
</div></section>
<section id="cabins" class="cream"><div class="wrap split rev">
  <div><p class="eyebrow">Sleeps 4</p><h2>Spruce, Willow &amp; Birch</h2><p class="meta">Three identical one-bedroom cabins</p>
  <div class="facts"><span>750 sq ft</span><span>1 full bath</span><span>Queen + 2 twins</span></div>
  <p>Three cabins, built the same and finished the same, tucked into the trees far enough apart that you won't hear your neighbours. Right-sized for a couple, and workable for a family of four with the two rollaways set up in the living room. Same jacuzzi, same grill, same wifi as the big house — just less of everything else.</p>
  ${ticks(['One queen bedroom, plus two twin rollaways in the living area', 'Full bathroom with a walk-in shower', 'Private deck of its own', 'Jacuzzi just outside the door', 'Set back in the woods for privacy', 'Good for couples, and for families of four'], 'one')}
  <p style="color:var(--mute)">Three cabins available — booking direct, no platform service fee.</p>
  <div class="btns"><a class="btn" href="${SITE.book}">Book now</a></div></div>
  <div><img class="photo" src="${P.cabinLiving}" alt="One-bedroom cabin living room and kitchen" loading="lazy"><div class="cards" style="grid-template-columns:1fr 1fr;gap:12px;margin-top:12px"><img class="photo" src="${P.cabinBed}" alt="" loading="lazy"><img class="photo" src="${P.cabinShower}" alt="" loading="lazy"><img class="photo" src="${P.cabin1}" alt="" loading="lazy"><img class="photo" src="${P.cabin2}" alt="" loading="lazy"></div>
  <iframe class="video" style="margin-top:12px" loading="lazy" src="https://www.youtube-nocookie.com/embed/${SITE.videoCabins}" title="One-bedroom cabin video tour" allowfullscreen></iframe></div>
</div></section>
${peakCta('Book the one you want, early.', 'Our peak weeks sold out through July and August last summer. For stays between May and September 2027, 25% holds the cabin and the rest is split across three later payments.')}` });

pages.push({ path: '/reviews/', title: 'Guest Reviews — Stay Alaska Cabins, Palmer AK', description: 'Seventeen unedited guest reviews from our first season, from Google, Airbnb and Hotels.com.', heroHeader: false, body: `
<section class="cream"><div class="wrap prose" style="max-width:860px"><p class="eyebrow">Guest Reviews</p><h1>What it's actually like to stay here.</h1>
<p>Seventeen reviews from our first season, across Google, Airbnb and Hotels.com. Every one was written by a guest on the platform they booked through, and none of it has been edited. Two came from people who live in Alaska already.</p>
<p style="color:var(--mute)">Reviews are collected by the booking platform, not by us — which means we can't add, remove, or reword them. Each one can be verified at its source.</p></div></section>
<section><div class="wrap" style="max-width:860px"><p class="eyebrow">Six weeks in Alaska, seven stays</p><h2>This was by far the best.</h2>
<blockquote class="quote big-quote">${FEATURED.split('\n\n').map(p => `<p>${esc(p)}</p>`).join('')}</blockquote></div></section>
<section class="cream"><div class="wrap"><p class="eyebrow">First season</p><h2>The other sixteen.</h2>
<div class="quotes" style="margin-top:24px">${REVIEWS.map(r => `<blockquote class="quote">${esc(r)}</blockquote>`).join('')}</div></div></section>
${peakCta('See it for yourself next summer.', 'Four modern cabins in the Mat-Su Valley, each with a private outdoor jacuzzi and a Traeger grill. Our peak weeks sold out through July and August — and it takes 25% to hold a 2027 date.')}` });

pages.push({ path: '/fourpay/', title: 'Pay in Four — Split Your 2027 Alaska Stay | Stay Alaska', description: 'Hold your 2027 summer dates with 25% down and three automatic payments before you arrive. No interest, no lender.', body: `
<div class="hero short" style="background-image:url('${P.payBanner}')"><div class="wrap"><p class="eyebrow">Stay Alaska 2027 · Pay in Four</p><h1>Hold your 2027 dates with 25%.</h1>
<p class="lead">Alaska trips get planned far ahead, and paying for one all at once is the part that stalls people. Reserve now with a quarter of the total, and we'll split the rest into three payments before you arrive. No interest, no application, no third-party lender.</p>
<div class="btns"><a class="btn" href="${SITE.book}">Check 2027 dates</a></div></div></div>
<section class="cream"><div class="wrap"><p class="eyebrow">The schedule</p><h2>Four equal payments.</h2>
<div class="steps" style="margin-top:24px"><div><b>1</b>Charged when you book. Your dates are held from that moment.</div><div><b>2</b>Roughly six months before you arrive.</div><div><b>3</b>About four and a half months out.</div><div><b>4</b>Three months out, and you're paid in full.</div></div></div></section>
<section><div class="wrap"><p class="eyebrow">How it works</p><h2>Nothing for you to manage.</h2>
<div class="cards" style="margin-top:24px">
<div class="card"><div class="body"><h3>It's us, not a lender</h3><p>No credit check, no application, no financing company in the middle. You're paying us directly, on a schedule.</p></div></div>
<div class="card"><div class="body"><h3>Charged automatically</h3><p>Each payment goes to the card you used at booking. We email you before every charge, so nothing arrives as a surprise.</p></div></div>
<div class="card"><div class="body"><h3>Same price either way</h3><p>No interest and no fee for splitting it up. The total is identical to paying all at once.</p></div></div>
</div></div></section>
<section class="cream"><div class="wrap split"><div><p class="eyebrow">The details</p><h2>What qualifies.</h2>
<table class="table"><tr><td>Stay dates</td><td>May 1 – Sep 20, 2027</td></tr><tr><td>Book at least</td><td>181 days ahead</td></tr><tr><td>Due today</td><td>25% of the total</td></tr><tr><td>Remaining payments</td><td>180, 135 &amp; 90 days out</td></tr><tr><td>Interest or fees</td><td>None</td></tr><tr><td>Full refund until</td><td>30 days before arrival</td></tr><tr><td>Applies to</td><td>All four cabins</td></tr></table></div>
<div class="faq"><p class="eyebrow">Questions</p><h2>Before you book.</h2>
<h3>What if I cancel?</h3><p>Cancel any time up to 30 days before arrival and everything you've paid comes back, deposit included. Inside 30 days, our standard cancellation terms apply.</p>
<h3>Can I just pay it all now?</h3><p>Yes. Pay in Four is optional — book normally and settle the whole amount at once if you'd rather be done with it.</p>
<h3>What if my card changes before a payment?</h3><p>Send us a message and we'll update the card on file. Easiest to do it before the next charge date rather than after a decline.</p>
<h3>Is my rate locked in?</h3><p>Yes. The total is set when you book. Rate changes after that don't affect a reservation already on the books.</p>
<h3>Why 181 days?</h3><p>The first scheduled payment lands 180 days before arrival, so the plan needs a booking made before that point for all four payments to fall in order. Booking closer in is still welcome — it just doesn't split four ways.</p></div></div></section>
${peakCta('Pick your dates while the calendar is open.', 'Our peak weeks sold out through July and August last summer. Booking early is how you get the cabin you want — and 25% is all it takes to hold it.')}
<div class="wrap" style="padding:18px 22px;color:var(--mute);font-size:.9rem">Available on stays May 1 – September 20, 2027, booked at least 181 days in advance. Payments are charged automatically to the card on file, and we'll email you before each one. Cancel up to 30 days before arrival for a full refund, deposit included.</div>` });

const ATTR = [
  ['Alaska Glacier Lodge', P.heli, ['Helicopter tours out over the glaciers and mountain ranges, with landings on remote ice fields you can\'t reach by road or trail. They also run glacier hikes, wildlife viewing, and backcountry trips.', 'This is the splurge, and the one guests write home about. Book it early in your stay — if weather cancels the flight, you\'ll want a second chance at it before you leave.'], 'See their tours', 'https://www.akglacierlodge.com/alltours'],
  ['Knik Glacier', P.knik, ['Jet boat tours, glacier hikes, sightseeing runs, and photography trips — or park free at Knik Glacier Tours and head up the Knik River corridor on your own by bike or on foot.', 'The flexibility is what makes it work for most people. You can hand the day to a guide, or you can just go look at it yourself.'], 'Tours and access', 'https://www.knikglacier.com/'],
  ['Pioneer Peak', P.pioneer, ['The mountain you can see from the deck. It\'s a serious climb — steep, sustained, and not a casual afternoon — but the payoff is a full view across the valley, the glaciers, and the ranges beyond.', 'Start early, carry more water than you think you need, and tell us your plan before you go. We keep a Garmin inReach you\'re welcome to borrow.'], 'Trail details', 'https://www.alltrails.com/trail/us/alaska/pioneer-peak-trail'],
  ['Reindeer Farm', P.reindeer, ['The one families come back talking about. You hand-feed the reindeer with the mountains right behind them.', 'There\'s more than reindeer — moose, bison, elk, alpacas, and yaks are all on the property. If you\'ve got kids and one free morning, spend it here.'], 'Hours and tickets', 'https://reindeerfarm.com/'],
  ['Eklutna Tailrace', P.eklutna, ['Water discharged from the nearby power facility creates a distinct channel that locals visit year-round. The walking here is flat and easy — more of a stroll than a hike.', 'Worth pairing with something else in the same direction rather than driving out for it alone. In July it turns into a fishing spot.'], 'Trail details', 'https://www.alltrails.com/trail/us/alaska/eklutna-tailrace-trail'],
];
pages.push({ path: '/local-attractions/', title: 'Things to Do near Palmer, Alaska — Glaciers & Hikes | Stay Alaska', description: 'Glaciers, helicopter tours, Pioneer Peak, the Reindeer Farm and salmon fishing — all within half an hour of our cabins near Palmer.', body: `
<div class="hero short" style="background-image:url('${P.knik}')"><div class="wrap"><p class="eyebrow">Local Attractions · Around the property</p><h1>What's worth doing while you're here.</h1>
<p class="lead">Two glacier outfits are five minutes from the cabins, and everything else on this list is inside half an hour. This is the list we give guests when they ask — glaciers, a hard climb, a reindeer farm the kids never forget, and a salmon run in July.</p></div></div>
<section><div class="wrap">${ATTR.map(([n, ph, ps, l, u]) => `<div class="attr"><img class="photo" src="${ph}" alt="${esc(n)}" loading="lazy"><div><h2>${n}</h2>${ps.map(p => `<p>${esc(p)}</p>`).join('')}<a href="${u}" rel="noopener" target="_blank">${l} →</a></div></div>`).join('')}
<div class="attr"><div class="photo" style="background:var(--cream);display:flex;align-items:center;justify-content:center;font:700 1.4rem Sora,sans-serif;color:var(--navy)">🎣</div><div><h2>Fishing in the valley</h2><p>The Mat-Su Valley fishes well in season, though it's a drive rather than a walk — there's no fishing on the property itself.</p>${ticks(['King salmon usually picks up in July at Eklutna Tailrace', 'Nearby rivers and streams hold salmon and other freshwater species', 'Guided trips and self-guided access are both available'], 'one')}<a href="https://www.alaska.org/guide/mat-su-valley-fishing-spots" rel="noopener" target="_blank">Where to fish →</a></div></div>
</div></section>
${peakCta('Base yourself in the middle of it.', 'Four cabins outside Palmer with private hot tubs, five minutes from the glaciers. Ask us for recommendations when you arrive — we know the area well.')}` });

pages.push({ path: '/contact-us/', title: 'Contact Stay Alaska — Cabins near Palmer, AK', description: 'Questions about which cabin fits your group or what to do nearby? Call, text or email — you get the people who run the property.', heroHeader: false, body: `
<section class="cream"><div class="wrap prose"><p class="eyebrow">Contact</p><h1>Ask us anything before you book.</h1>
<p>Questions about which cabin fits your group, whether the dates you want are open, or what's worth doing while you're here — send them over. You'll get an answer from someone who manages the property, not a call centre.</p></div></section>
<section><div class="wrap"><p class="eyebrow">Get in touch</p><h2>Three ways to reach us.</h2>
<div class="cards" style="margin-top:24px">
<div class="card"><div class="body"><h3>Text</h3><p>Fastest way to get us. Good for quick questions about availability or directions.</p><p><a href="sms:${SITE.phoneHref}"><b>${SITE.phone}</b></a></p></div></div>
<div class="card"><div class="body"><h3>Call</h3><p>Same number — call or text, whichever you prefer.</p><p><a href="tel:${SITE.phoneHref}"><b>${SITE.phone}</b></a><br>Toll-free: ${SITE.tollFree}</p></div></div>
<div class="card"><div class="body"><h3>Email</h3><p>Best for longer questions, group bookings, or anything you'd like in writing.</p><p><a href="mailto:${SITE.email}"><b>${SITE.email}</b></a></p></div></div>
</div></div></section>
<section class="cream"><div class="wrap split"><div><p class="eyebrow">Good to know</p><h2>What to expect.</h2>
<table class="table"><tr><td>Response time</td><td>Usually within a few hours</td></tr><tr><td>Time zone</td><td>Alaska Time</td></tr><tr><td>Booking questions</td><td>Text or call is quickest</td></tr><tr><td>Already booked?</td><td>Text us — we'll have your reservation</td></tr><tr><td>Check-in</td><td>Self check-in, any hour</td></tr><tr><td>Reservations</td><td><a href="${SITE.book}">Made through our booking site</a></td></tr></table></div>
<div><p class="eyebrow">Where we are</p><h2>${SITE.address}, ${SITE.city}</h2><p><a href="${SITE.maps}" target="_blank" rel="noopener">Open in Google Maps →</a></p>
<table class="table"><tr><td>Anchorage airport (ANC)</td><td>~1 hr</td></tr><tr><td>Downtown Palmer</td><td>~15 min</td></tr><tr><td>Knik Glacier access</td><td>~5 min</td></tr><tr><td>Alaska Glacier Lodge</td><td>~5 min</td></tr><tr><td>Pioneer Peak trailhead</td><td>~8 min</td></tr></table>
<p style="margin-top:18px"><a href="${SITE.facebook}">Facebook</a> · <a href="${SITE.instagram}">Instagram</a></p></div></div></section>
<section class="navy cta"><div class="wrap"><h2>Or just check the calendar.</h2><p>Availability and rates are live on our booking site — no need to ask us first.</p><div class="btns" style="justify-content:center"><a class="btn" href="${SITE.book}">Check availability</a></div></div></section>` });

pages.push({ path: '/guests/', title: 'For Our Guests — Stay Alaska Guest App', description: 'Already booked? Open the Stay Alaska guest app for your door code, check-in details, cabin guide and local tips.', heroHeader: false, body: `
<section class="cream"><div class="wrap split"><div><p class="eyebrow">Already booked?</p><h1>Everything for your stay, on your phone.</h1>
<p>The guest app has your check-in times, your door code and an unlock button, the cabin guide (hot tub, heat, Wi-Fi), things to do nearby, and a way to message us. It opens a week before you arrive.</p>
<p>Sign in with the <b>last name</b> and <b>reservation number</b> from your confirmation email, or tap the link in the texts and emails we send you.</p>
<div class="btns"><a class="btn" href="${SITE.guestApp}">Open the guest app</a><a class="btn dark" href="/policies/#house-rules">House rules</a></div></div>
<img class="photo" src="${P.cabinDeck}" alt="Cabin deck with hot tub" loading="lazy"></div></section>
<section><div class="wrap"><div class="cards">
<div class="card"><div class="body"><h3>Check-in</h3><p>From 4:00 PM, self check-in at any hour. Your door code arrives a few days before you do.</p></div></div>
<div class="card"><div class="body"><h3>Check-out</h3><p>By 11:00 AM. Nothing to do at checkout; lock the door behind you and we'll take care of the rest.</p></div></div>
<div class="card"><div class="body"><h3>Need us?</h3><p>Text <a href="sms:${SITE.phoneHref}">${SITE.phone}</a> any time during your stay.</p></div></div>
</div></div></section>` });

const HOUSE_RULES = ['No pets.', 'Septic system: flush only human waste and toilet paper. Never flush tampons or sanitary products, any wipes (even "flushable"), paper towels, cotton swabs or balls, dental floss, wrappers or diapers. A trash can is in every bathroom. Plumbing or septic service caused by prohibited items costs a $700 minimum, more if repairs cost more.', 'No more guests than the booking allows.', 'Check-in from 4:00 PM, check-out by 11:00 AM (Alaska time).', 'No-shows are charged 100% of the reservation.'];
pages.push({ path: '/policies/', title: 'House Rules, Terms & Privacy | Stay Alaska', description: 'House rules, cancellation policy, terms and privacy policy for Stay Alaska cabins near Palmer, Alaska.', heroHeader: false, body: `
<section><div class="wrap prose">
<p class="eyebrow">Policies</p><h1>House rules, terms and privacy.</h1>
<h2 id="house-rules">House rules</h2>${ticks(HOUSE_RULES, 'one')}
<h2 id="cancellation">Cancellation</h2><p>Cancel more than 30 days before arrival and you get a full refund. Within 30 days of arrival, reservations are non-refundable, including cancellations for weather, travel delays, or personal circumstances. Some dates are marked non-refundable when you book; the policy shown at booking and in your confirmation is the one that applies. Because Alaska travel depends on flights and weather, we strongly recommend travel insurance.</p>
<h2 id="terms">Terms and conditions</h2>
<p>These terms apply to reservations made with Stay Alaska ("we", "us") at ${SITE.address}, Palmer, Alaska, whether booked on our website, by phone or through a booking site such as Airbnb or Expedia. Reservations made through a booking site are also subject to that site's terms.</p>
<p><b>Payment.</b> The price shown at booking includes the nightly rate and the Mat-Su bed tax. Unless you choose Pay in Four, the full amount is charged when you book. With Pay in Four, the remaining payments are charged automatically to the card you saved, on the dates shown in your confirmation.</p>
<p><b>Your stay.</b> You may be asked to complete a short check-in form, including a photo ID, before arrival. Damage beyond normal wear, and septic service caused by prohibited items, are charged to the card on file.</p>
<p><b>Text messages.</b> If you agree to receive texts, we send messages about your reservation only: your confirmation, check-in instructions, door code, guest app link and replies to your questions — usually about 3 per stay. Message and data rates may apply. Reply STOP to stop texts at any time, or HELP for help. Agreeing to texts is not required to book.</p>
<h2 id="privacy">Privacy</h2>
<p>We collect what we need to take and manage your reservation: your name, email, phone number, address, payment card (handled by our card processor, Stripe; we never see or store full card numbers), the guests in your party, your arrival time and vehicle, and, if you complete the check-in form, a photo of your ID.</p>
<p>We use it to confirm and manage your reservation, take payments, send check-in instructions and door codes, answer your questions, keep the property safe, and meet tax and legal requirements. We share it only with service providers that help us run your reservation (payments, email and text delivery, door locks, accounting, and the booking site you used, if any). We do not sell your information. <b>Mobile numbers and text-message consent are never shared with or sold to third parties for marketing.</b></p>
<p>Reservation and payment records are kept as long as tax law requires. ID photos are deleted 30 days after check-out. To see, correct or delete your information, email <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
<p style="color:var(--mute)">Effective December 6, 2026.</p>
</div></section>` });

pages.push({ path: '/reserve/', title: 'Reserve | Stay Alaska', description: 'Book Stay Alaska direct.', body: `<meta http-equiv="refresh" content="0;url=${SITE.book}"><section><div class="wrap"><p>Taking you to <a href="${SITE.book}">our booking page</a>…</p></div></section>`, heroHeader: false });

// ---------------------------------------------------------------- write
mkdirSync(join(OUT, 'assets'), { recursive: true });
copyFileSync(join(ROOT, 'src', 'site.css'), join(OUT, 'assets', 'site.css'));
if (local.size) { mkdirSync(join(OUT, 'img'), { recursive: true }); for (const f of local) copyFileSync(join(ROOT, 'img', f), join(OUT, 'img', f)); }
for (const p of pages) {
  const dir = join(OUT, p.path); mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), page(p));
}
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n`);
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.filter(p => p.path !== '/reserve/').map(p => `<url><loc>${SITE.url}${p.path}</loc></url>`).join('')}</urlset>\n`);
writeFileSync(join(OUT, '404.html'), page({ path: '/404', title: 'Page not found | Stay Alaska', description: '', heroHeader: false, body: `<section><div class="wrap"><h1>That page moved.</h1><p><a href="/">Back to the home page</a> or <a href="${SITE.book}">check availability</a>.</p></div></section>` }));
console.log(`Built ${pages.length} pages, ${local.size} local photos, ${Object.values(P).filter(u => u.startsWith('http')).length} photos still loading from the old site.`);
