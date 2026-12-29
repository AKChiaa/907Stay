// Northern lights boxes on 907stay.com. Fills every [data-nl] section from the PMS forecast
// (NOAA Kp + cloud cover + darkness for the property, cached 10 minutes) and runs the email sign-up.
(function () {
  var API = document.currentScript.getAttribute('data-api');
  var TZ = 'America/Anchorage';
  var boxes = [].slice.call(document.querySelectorAll('[data-nl]'));
  if (!boxes.length) return;
  function t(ms) { return new Date(ms).toLocaleTimeString('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }).replace(':00', ''); }
  function r1(x) { return Math.round(x * 10) / 10; }
  function dayName(d) { var p = d.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2], 12)).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }); }
  function avgCloud(n) { var c = n.hours.filter(function (h) { return h.dark && h.cloud != null; }).map(function (h) { return h.cloud; }); return c.length ? Math.round(c.reduce(function (a, b) { return a + b; }, 0) / c.length) : null; }
  // [css class, headline, detail]
  function verdict(n, d) {
    var dark = n.hours.filter(function (h) { return h.dark; }).length, cl = avgCloud(n), kp = r1(n.maxKp);
    var cloud = cl == null ? '' : ' About ' + cl + '% cloud overnight.';
    if (!dark) return ['off', 'Too light for the northern lights', 'Alaska summer nights don\u2019t get dark enough. Aurora season returns in late August.'];
    if (n.go) return ['go', 'Good chance of northern lights', 'Best ' + t(n.from) + '\u2013' + t(n.to) + ', Kp up to ' + kp + ', about ' + n.cloud + '% cloud.'];
    if (n.maxKp >= d.minKp) return ['cloud', 'Active, but clouds may hide it', 'Kp up to ' + kp + '.' + cloud + ' Watch for breaks in the clouds.'];
    if (n.maxKp >= 3) return ['maybe', cl != null && cl <= d.maxCloud ? 'Possible, low in the north' : 'Possible, if the clouds break', 'Kp up to ' + kp + '. Look low over the northern horizon, away from lights.' + cloud];
    return ['quiet', 'Quiet night', 'Kp up to ' + kp + '. The lights are unlikely, but forecasts change.' + cloud];
  }
  function fill(box, d) {
    var full = box.getAttribute('data-nl') === 'full';
    var tonight = d.nights[0];
    if (!tonight) throw 0;
    var v = verdict(tonight, d);
    if (v[0] === 'off' && !full) return; // summer: the small boxes stay hidden
    var q = function (k) { return box.querySelector('[data-f="' + k + '"]'); };
    box.classList.add('nl-' + v[0]);
    q('verdict').textContent = v[1];
    q('detail').textContent = v[2];
    var dp = tonight.day.split('-'); q('when').textContent = 'Tonight, ' + new Date(Date.UTC(+dp[0], +dp[1] - 1, +dp[2], 12)).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' });
    var rest = d.nights.slice(1).map(function (n) { var w = verdict(n, d); return '<li class="nl-' + w[0] + '"><b>' + dayName(n.day) + ' night</b> ' + w[1] + ' (Kp ' + r1(n.maxKp) + ')</li>'; });
    q('nights').innerHTML = rest.join('');
    var L = d.live, live = '';
    if (L && L.dark) {
      var out = L.cloud != null && L.cloud <= d.maxCloud && (L.prob >= 40 || L.kp >= d.minKp);
      live = out ? '<b>Right now:</b> the lights may be out! NOAA\u2019s live model shows a ' + L.prob + '% chance near Palmer, with ' + L.cloud + '% cloud.'
        : '<b>Right now:</b> ' + L.prob + '% aurora chance near Palmer (NOAA live model), Kp ' + r1(L.kp) + (L.cloud != null ? ', ' + L.cloud + '% cloud.' : '.');
    }
    q('live').innerHTML = live;
    if (full && q('hours')) {
      var hs = tonight.hours;
      q('hours').innerHTML = '<table><thead><tr><th>Hour</th>' + hs.map(function (h) { return '<th>' + t(h.at) + '</th>'; }).join('') + '</tr></thead><tbody>'
        + '<tr><th>Kp</th>' + hs.map(function (h) { return '<td class="' + (h.kp >= d.minKp ? 'ok' : h.kp >= 3 ? 'meh' : '') + '">' + r1(h.kp) + '</td>'; }).join('') + '</tr>'
        + '<tr><th>Cloud</th>' + hs.map(function (h) { return '<td class="' + (h.cloud != null && h.cloud <= d.maxCloud ? 'ok' : '') + '">' + (h.cloud == null ? '\u2013' : h.cloud + '%') + '</td>'; }).join('') + '</tr>'
        + '<tr><th>Sky</th>' + hs.map(function (h) { return '<td>' + (h.dark ? 'Dark' : 'Light') + '</td>'; }).join('') + '</tr></tbody></table>';
      q('updated').textContent = 'Updated ' + t(Date.parse(d.updated)) + ' Alaska time.';
    }
    box.hidden = false;
  }
  fetch(API + '/api/public/aurora-forecast').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    boxes.forEach(function (b) { try { fill(b, d); } catch (e) { } });
  }).catch(function () {
    boxes.forEach(function (b) { if (b.getAttribute('data-nl') === 'full') { b.querySelector('[data-f="verdict"]').textContent = 'Forecast unavailable right now'; b.querySelector('[data-f="detail"]').innerHTML = 'Try again in a few minutes, or see the <a href="https://www.gi.alaska.edu/monitors/aurora-forecast" target="_blank" rel="noopener">UAF aurora forecast</a>.'; } });
  });
  [].slice.call(document.querySelectorAll('.nl-form')).forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = f.querySelector('.nl-msg'), btn = f.querySelector('button');
      btn.disabled = true; msg.textContent = 'Signing you up\u2026';
      fetch(API + '/api/public/aurora-signup', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ email: f.email.value, website: f.website.value, src: location.pathname }) })
        .then(function (r) { return r.json(); }).then(function (j) {
          if (j.error) throw new Error(j.error);
          msg.textContent = j.already ? 'You\u2019re already on the list. We\u2019ll email you when the lights look likely.' : 'Almost done: check your inbox and click the link to confirm.';
          f.email.value = '';
          if (window.gtag) gtag('event', 'aurora_signup', { page: location.pathname });
        }).catch(function (er) { msg.textContent = (er && er.message) || 'Something went wrong. Please try again.'; btn.disabled = false; });
    });
  });
})();
