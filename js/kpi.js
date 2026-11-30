/* KPI dashboard case study: sample dashboard, KPI catalogue, machine monitoring.
   Hand-written SVG charts following the dataviz method: thin marks, rounded
   data-ends on the baseline, one axis, target lines, hover tooltips, a data
   table behind every chart, and status shown with an icon + label, never colour alone. */
(function () {
  'use strict';
  var S = window.KPI_SAMPLE, CAT = window.KPI_CATALOG, M = window.MACHINE_SAMPLE;
  var NS = 'http://www.w3.org/2000/svg';
  var SERIES = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef'];  // validated vs #151729
  var GOOD = '#0aac23', BAD = '#dc3c3d';

  // ---------- formatting ----------
  function fmt(v, unit, short) {
    if (v === null || v === undefined || isNaN(v)) return '—';
    if (unit === '%') return (v * 100).toFixed(v < 0.1 ? 1 : 0) + '%';
    if (unit === '$') { var a = Math.abs(v), s = v < 0 ? '−' : ''; return s + '$' + (a >= 1e6 ? (a / 1e6).toFixed(1) + 'M' : a >= 1e3 ? Math.round(a / 1e3) + 'K' : Math.round(a)); }
    if (unit === 'ratio') return v.toFixed(2);
    if (unit === 'days') return v.toFixed(1) + (short ? 'd' : ' days');
    if (unit === 'hrs') return Math.round(v).toLocaleString() + (short ? 'h' : ' hrs');
    if (unit === 'people') return (Math.round(v * 10) / 10) + (short ? '' : ' people');
    return Math.round(v).toLocaleString();
  }
  function onTarget(k, v) {
    if (k.target === undefined || v === null) return null;
    return k.better === 'Higher' ? v >= k.target : v <= k.target;
  }
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var a in attrs) e.setAttribute(a, attrs[a]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function niceMax(v) { if (v <= 0) return 1; var p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
  // rounded top corners only (data end), square on the baseline
  function barPath(x, y0, w, y1, r) {
    var up = y1 < y0, hgt = Math.abs(y1 - y0); r = Math.min(r, w / 2, hgt);
    if (hgt < 0.5) return '';
    if (up) return 'M' + x + ',' + y0 + 'V' + (y1 + r) + 'Q' + x + ',' + y1 + ' ' + (x + r) + ',' + y1 + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y1 + ' ' + (x + w) + ',' + (y1 + r) + 'V' + y0 + 'Z';
    return 'M' + x + ',' + y0 + 'V' + (y1 - r) + 'Q' + x + ',' + y1 + ' ' + (x + r) + ',' + y1 + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y1 + ' ' + (x + w) + ',' + (y1 - r) + 'V' + y0 + 'Z';
  }

  // ---------- tooltip ----------
  var tip = h('div', 'viz-tip'); tip.setAttribute('role', 'status'); document.body.appendChild(tip);
  function showTip(html, x, y) {
    tip.innerHTML = html; tip.style.opacity = 1;
    var r = tip.getBoundingClientRect(), left = x + 14, top = y - r.height - 12;
    if (left + r.width > innerWidth - 8) left = x - r.width - 14;
    if (top < 8) top = y + 16;
    tip.style.transform = 'translate(' + left + 'px,' + top + 'px)';
  }
  function hideTip() { tip.style.opacity = 0; }

  // ---------- bar trend with target line ----------
  function barTrend(host, k) {
    host.innerHTML = '';
    var W = 640, H = 260, L = 52, R = 16, T = 18, B = 30;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'viz', role: 'img', 'aria-label': k.name + ' by month, sample data' }, host);
    var vals = k.months.map(function (m) { return m.v; });
    var hi = Math.max.apply(null, vals.concat(k.target || 0)), lo = Math.min.apply(null, vals.concat(0));
    var max = niceMax(hi * 1.08), min = lo < 0 ? -niceMax(-lo * 1.08) : 0;
    var y = function (v) { return T + (max - v) / (max - min) * (H - T - B); };
    var n = vals.length, band = (W - L - R) / n, bw = Math.min(26, band * 0.56);
    for (var i = 0; i <= 4; i++) {
      var v = min + (max - min) * i / 4, yy = y(v);
      el('line', { x1: L, x2: W - R, y1: yy, y2: yy, class: 'grid' }, svg);
      el('text', { x: L - 8, y: yy + 4, class: 'tick', 'text-anchor': 'end' }, svg).textContent = fmt(v, k.unit, true);
    }
    el('line', { x1: L, x2: W - R, y1: y(0), y2: y(0), class: 'base' }, svg);
    k.months.forEach(function (m, i) {
      var x = L + band * i + (band - bw) / 2, ok = onTarget(k, m.v);
      var color = ok === null ? SERIES[0] : ok ? SERIES[0] : SERIES[1];
      el('path', { d: barPath(x, y(0), bw, y(m.v), 4), fill: color }, svg);
      el('text', { x: x + bw / 2, y: H - 10, class: 'tick', 'text-anchor': 'middle' }, svg).textContent = m.m;
      var hit = el('rect', { x: L + band * i, y: T, width: band, height: H - T - B, fill: 'transparent', tabindex: 0, 'aria-label': m.m + ': ' + fmt(m.v, k.unit) }, svg);
      var html = '<b>' + m.m + ' 2026</b><span>' + fmt(m.v, k.unit) + '</span>' + (k.target !== undefined ? '<em>Target ' + fmt(k.target, k.unit) + ' · ' + (ok ? 'on target' : 'off target') + '</em>' : '');
      hit.addEventListener('pointermove', function (e) { showTip(html, e.clientX, e.clientY); });
      hit.addEventListener('pointerleave', hideTip);
      hit.addEventListener('focus', function () { var b = hit.getBoundingClientRect(); showTip(html, b.left + b.width / 2, b.top + 40); });
      hit.addEventListener('blur', hideTip);
    });
    if (k.target !== undefined) {
      var ty = y(k.target);
      el('line', { x1: L, x2: W - R, y1: ty, y2: ty, class: 'target' }, svg);
      el('text', { x: W - R, y: ty - 6, class: 'target-label', 'text-anchor': 'end' }, svg).textContent = 'Target ' + fmt(k.target, k.unit);
    }
    if (k.target !== undefined) {
      var lg = h('div', 'legend');
      lg.innerHTML = '<span><i style="background:' + SERIES[0] + '"></i>On target</span><span><i style="background:' + SERIES[1] + '"></i>Off target</span><span><i class="dash-key"></i>Target</span>';
      host.appendChild(lg);
    }
    host.appendChild(tableOf(['Month', k.name], k.months.map(function (m) { return [m.m, fmt(m.v, k.unit)]; })));
  }

  function tableOf(head, rows) {
    var d = h('details', 'viz-table'); d.appendChild(h('summary', '', 'Data table'));
    var t = h('table'); var tr = h('tr'); head.forEach(function (c) { tr.appendChild(h('th', '', c)); });
    var th = h('thead'); th.appendChild(tr); t.appendChild(th);
    var tb = h('tbody'); rows.forEach(function (r) { var x = h('tr'); r.forEach(function (c) { x.appendChild(h('td', '', c)); }); tb.appendChild(x); }); t.appendChild(tb);
    d.appendChild(t); return d;
  }

  // ---------- status chip: icon + label ----------
  function status(ok) {
    if (ok === null) return '<span class="status none">No target</span>';
    return ok ? '<span class="status good"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5 5 9.5 10 3"/></svg>On target</span>'
              : '<span class="status bad"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3 3 9"/></svg>Off target</span>';
  }
  function arrow(b) { return b === 'Higher' ? '↑ higher is better' : b === 'Lower' ? '↓ lower is better' : 'neutral'; }

  // ---------- the dashboard ----------
  var dash = document.getElementById('kpi-dash');
  if (dash) {
    var tabs = dash.querySelector('.dash-tabs'), body = dash.querySelector('.dash-body');
    S.depts.forEach(function (d, i) {
      var b = h('button', 'dash-tab', d.name + ' <small>' + d.site + '</small>');
      b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === 0);
      b.addEventListener('click', function () { tabs.querySelectorAll('.dash-tab').forEach(function (x) { x.setAttribute('aria-selected', x === b); }); renderDept(d); });
      tabs.appendChild(b);
    });
    renderDept(S.depts[0]);
  }
  function renderDept(d) {
    body.innerHTML = '';
    var tiles = h('div', 'tiles'), chartCard = h('div', 'vcard chart-card'), meters = h('div', 'vcard meters');
    var sel = d.kpis[0];
    function drawChart() {
      chartCard.innerHTML = '';
      chartCard.appendChild(h('h4', '', sel.name + ' <small>by month · ' + arrow(sel.better) + '</small>'));
      var host = h('div'); chartCard.appendChild(host); barTrend(host, sel);
      tiles.querySelectorAll('.tile').forEach(function (t) { t.setAttribute('aria-pressed', t.dataset.k === sel.name); });
    }
    d.kpis.slice(0, 4).forEach(function (k) {
      var last = k.months[k.months.length - 1], y = S.ytd(k);
      var ytdLabel = k.type === 'Rate' ? 'YTD (pooled)' : k.type === 'Total' ? 'YTD avg / month' : k.type === 'Level' ? 'YTD avg / month' : 'As of today';
      var ytdVal = k.type === 'Rate' ? y.value : k.type === 'Snapshot' ? last.v : y.avg;
      var t = h('button', 'tile');
      t.dataset.k = k.name;
      t.innerHTML = '<span class="t-name">' + k.name + '</span>' +
        '<span class="t-val">' + fmt(last.v, k.unit) + '<small>Nov</small></span>' +
        '<span class="t-ytd">' + ytdLabel + ' <b>' + fmt(ytdVal, k.unit) + '</b></span>' +
        '<span class="t-foot"><span class="type type-' + k.type.toLowerCase() + '">' + k.type + '</span>' + status(onTarget(k, last.v)) + '</span>';
      t.addEventListener('click', function () { sel = k; drawChart(); });
      tiles.appendChild(t);
    });
    // meter list: every ratio against its own target (instead of a gauge per KPI)
    meters.appendChild(h('h4', '', 'Year to date vs target'));
    var list = h('ul', 'meter-list');
    d.kpis.filter(function (k) { return k.target !== undefined; }).forEach(function (k) {
      var y = S.ytd(k), v = k.type === 'Rate' ? y.value : k.type === 'Snapshot' ? k.months[k.months.length - 1].v : y.avg;
      var scale = Math.max(v, k.target) * 1.15 || 1, ok = onTarget(k, v);
      var li = h('li');
      li.innerHTML = '<span class="m-name">' + k.name + '</span><span class="m-val">' + fmt(v, k.unit) + '</span>' +
        '<span class="m-bar"><i style="width:' + (v / scale * 100).toFixed(1) + '%;background:' + (ok ? SERIES[0] : SERIES[1]) + '"></i><b style="left:' + (k.target / scale * 100).toFixed(1) + '%" title="Target ' + fmt(k.target, k.unit) + '"></b></span>' +
        '<span class="m-status">' + status(ok) + '<small>target ' + fmt(k.target, k.unit) + '</small></span>';
      list.appendChild(li);
    });
    meters.appendChild(list);
    body.appendChild(tiles); body.appendChild(chartCard); body.appendChild(meters);
    drawChart();
  }

  // ---------- catalogue ----------
  var cat = document.getElementById('kpi-catalog');
  if (cat) {
    var fSite = cat.querySelector('[name=site]'), fType = cat.querySelector('[name=type]'), fq = cat.querySelector('[name=q]');
    var tbody = cat.querySelector('tbody'), count = cat.querySelector('.cat-count');
    function draw() {
      var q = (fq.value || '').toLowerCase(), rows = CAT.filter(function (r) {
        return (!fSite.value || r.site === fSite.value) && (!fType.value || r.type === fType.value) && (!q || (r.kpi + ' ' + r.dept).toLowerCase().indexOf(q) > -1);
      });
      tbody.innerHTML = rows.map(function (r) {
        return '<tr><td>' + r.kpi + '</td><td>' + r.dept + '</td><td>' + r.site + '</td><td>' + r.unit + '</td><td><span class="type type-' + r.type.toLowerCase() + '">' + r.type + '</span></td><td>' + (r.better === 'Higher' ? '↑ Higher' : r.better === 'Lower' ? '↓ Lower' : '· Neutral') + '</td></tr>';
      }).join('');
      count.textContent = rows.length + ' of ' + CAT.length + ' KPIs shown';
    }
    [fSite, fType].forEach(function (f) { f.addEventListener('change', draw); });
    fq.addEventListener('input', draw);
    draw();
  }

  // ---------- machine monitoring ----------
  var mon = document.getElementById('mon');
  if (mon) {
    var on = M.machines.slice(0, 3);
    var chips = mon.querySelector('.chips'), lineHost = mon.querySelector('.mon-line'), barHost = mon.querySelector('.mon-bars');
    M.machines.forEach(function (name, i) {
      var c = h('button', 'chip', '<i style="background:' + SERIES[i] + '"></i>' + name);
      c.setAttribute('aria-pressed', on.indexOf(name) > -1);
      c.addEventListener('click', function () {
        var at = on.indexOf(name);
        if (at > -1) { if (on.length > 1) on.splice(at, 1); } else on.push(name);
        chips.querySelectorAll('.chip').forEach(function (x, j) { x.setAttribute('aria-pressed', on.indexOf(M.machines[j]) > -1); });
        drawMon();
      });
      chips.appendChild(c);
    });
    drawMon();
  }
  function color(name) { return SERIES[M.machines.indexOf(name)]; }   // colour follows the machine, never its rank
  function drawMon() {
    // daily utilization lines with a crosshair tooltip
    lineHost.innerHTML = '';
    var W = 640, H = 250, L = 44, R = 14, T = 14, B = 28;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'viz', role: 'img', 'aria-label': 'Daily utilization by machine, November, sample data' }, lineHost);
    var x = function (i) { return L + (W - L - R) * i / (M.days.length - 1); }, y = function (v) { return T + (1 - v) * (H - T - B); };
    [0, 0.25, 0.5, 0.75, 1].forEach(function (v) {
      el('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: v ? 'grid' : 'base' }, svg);
      el('text', { x: L - 8, y: y(v) + 4, class: 'tick', 'text-anchor': 'end' }, svg).textContent = (v * 100) + '%';
    });
    [1, 8, 15, 22, 29].forEach(function (d) { el('text', { x: x(d - 1), y: H - 8, class: 'tick', 'text-anchor': 'middle' }, svg).textContent = 'Nov ' + d; });
    on.forEach(function (name) {
      el('path', { d: M.util[name].map(function (v, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(v).toFixed(1); }).join(''), fill: 'none', stroke: color(name), 'stroke-width': 2, 'stroke-linejoin': 'round' }, svg);
    });
    var cross = el('line', { y1: T, y2: H - B, class: 'cross', opacity: 0 }, svg);
    var dots = on.map(function (name) { return el('circle', { r: 4.5, fill: color(name), stroke: '#151729', 'stroke-width': 2, opacity: 0 }, svg); });
    var hit = el('rect', { x: L, y: T, width: W - L - R, height: H - T - B, fill: 'transparent' }, svg);
    hit.addEventListener('pointermove', function (e) {
      var b = svg.getBoundingClientRect(), px = (e.clientX - b.left) / b.width * W;
      var i = Math.max(0, Math.min(M.days.length - 1, Math.round((px - L) / (W - L - R) * (M.days.length - 1))));
      cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('opacity', 1);
      on.forEach(function (name, j) { dots[j].setAttribute('cx', x(i)); dots[j].setAttribute('cy', y(M.util[name][i])); dots[j].setAttribute('opacity', 1); });
      showTip('<b>Nov ' + M.days[i] + '</b>' + on.map(function (name) { return '<span><i style="background:' + color(name) + '"></i>' + name + ' ' + Math.round(M.util[name][i] * 100) + '%</span>'; }).join(''), e.clientX, e.clientY);
    });
    hit.addEventListener('pointerleave', function () { hideTip(); cross.setAttribute('opacity', 0); dots.forEach(function (d) { d.setAttribute('opacity', 0); }); });
    var lg = h('div', 'legend'); on.forEach(function (name) { lg.appendChild(h('span', '', '<i style="background:' + color(name) + '"></i>' + name)); }); lineHost.appendChild(lg);
    lineHost.appendChild(tableOf(['Day'].concat(on), M.days.map(function (d, i) { return ['Nov ' + d].concat(on.map(function (n) { return Math.round(M.util[n][i] * 100) + '%'; })); })));

    // weekly lights-out hours, grouped bars with a 2px gap
    barHost.innerHTML = '';
    var W2 = 640, H2 = 230, L2 = 44, B2 = 28;
    var svg2 = el('svg', { viewBox: '0 0 ' + W2 + ' ' + H2, class: 'viz', role: 'img', 'aria-label': 'Weekly lights-out hours by machine, sample data' }, barHost);
    var max = niceMax(Math.max.apply(null, on.map(function (n) { return Math.max.apply(null, M.lights[n]); })) * 1.1);
    var yy = function (v) { return T + (1 - v / max) * (H2 - T - B2); };
    for (var g = 0; g <= 4; g++) { var v = max * g / 4; el('line', { x1: L2, x2: W2 - R, y1: yy(v), y2: yy(v), class: g ? 'grid' : 'base' }, svg2); el('text', { x: L2 - 8, y: yy(v) + 4, class: 'tick', 'text-anchor': 'end' }, svg2).textContent = Math.round(v) + 'h'; }
    var gw = (W2 - L2 - R) / M.weeks.length, bw = Math.min(22, (gw * 0.7 - (on.length - 1) * 2) / on.length);
    M.weeks.forEach(function (wk, wi) {
      var start = L2 + gw * wi + (gw - (bw * on.length + 2 * (on.length - 1))) / 2;
      on.forEach(function (name, j) {
        var val = M.lights[name][wi], bx = start + j * (bw + 2);
        el('path', { d: barPath(bx, yy(0), bw, yy(val), 4), fill: color(name) }, svg2);
        var hr = el('rect', { x: bx - 1, y: T, width: bw + 2, height: H2 - T - B2, fill: 'transparent' }, svg2);
        hr.addEventListener('pointermove', function (e) { showTip('<b>' + wk + ' · ' + name + '</b><span>' + val + ' lights-out hours</span>', e.clientX, e.clientY); });
        hr.addEventListener('pointerleave', hideTip);
      });
      el('text', { x: L2 + gw * wi + gw / 2, y: H2 - 8, class: 'tick', 'text-anchor': 'middle' }, svg2).textContent = wk;
    });
    var lg2 = h('div', 'legend'); on.forEach(function (name) { lg2.appendChild(h('span', '', '<i style="background:' + color(name) + '"></i>' + name)); }); barHost.appendChild(lg2);
  }

  // ---------- lights-out rule: one week of hours, shaded where nobody is on shift ----------
  var rule = document.getElementById('lo-rule');
  if (rule) {
    var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], W = 640, rowH = 22, L = 44, T = 6;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + (T + rowH * 7 + 26), class: 'viz', role: 'img', 'aria-label': 'Lights-out windows: weekdays before 6:00 and after 15:00, all day on weekends' }, rule);
    var x = function (hr) { return L + (W - L - 10) * hr / 24; };
    days.forEach(function (d, i) {
      var yy = T + i * rowH, we = i > 4;
      el('text', { x: L - 8, y: yy + 15, class: 'tick', 'text-anchor': 'end' }, svg).textContent = d;
      el('rect', { x: x(0), y: yy + 3, width: x(24) - x(0), height: rowH - 6, rx: 4, class: 'lo-day' }, svg);
      (we ? [[0, 24]] : [[0, 6], [15, 24]]).forEach(function (w) { el('rect', { x: x(w[0]), y: yy + 3, width: x(w[1]) - x(w[0]), height: rowH - 6, rx: 4, class: 'lo-out' }, svg); });
    });
    [0, 6, 12, 15, 18, 24].forEach(function (hr) { el('text', { x: x(hr), y: T + rowH * 7 + 18, class: 'tick', 'text-anchor': 'middle' }, svg).textContent = (hr < 10 ? '0' : '') + hr + ':00'; });
  }

  // ---------- copy buttons on code blocks ----------
  document.querySelectorAll('.code-block').forEach(function (blk) {
    var b = blk.querySelector('.copy'); if (!b) return;
    b.addEventListener('click', function () {
      var txt = blk.querySelector('code').innerText;
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1500); }, function () { b.textContent = 'Select and copy'; });
    });
  });
})();

/* ---------- model explorer: the real table and relationship structure ---------- */
(function () {
  'use strict';
  var host = document.getElementById('model');
  if (!host || !window.KPI_MODEL) return;
  var NS = 'http://www.w3.org/2000/svg', MD = window.KPI_MODEL;
  function nice(n) { return n.replace(/^Fremont_/, '').replace(/_/g, ' ').replace('Feild', 'Field').replace(/\s+/g, ' ').trim(); }
  function el(tag, a, p) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  var SITE = { A: 'Site A · Epicor + trackers', B: 'Site B · E2', S: 'Shared', X: 'Both sites' };

  // layout: Site A in two columns on the left, Site B on the right, shared calendar in the middle
  var W = 1000, rowH = 27, nodeW = 172, nodeH = 21;
  var A = MD.tables.filter(function (t) { return t.s === 'A'; }), B = MD.tables.filter(function (t) { return t.s === 'B'; });
  var S = MD.tables.filter(function (t) { return t.s === 'S' || t.s === 'X'; });
  var rowsA = Math.ceil(A.length / 2), H = Math.max(rowsA, Math.ceil(B.length / 2)) * rowH + 60;
  var pos = {};
  function place(list, x0, x1, top) { list.forEach(function (t, i) { var col = i < Math.ceil(list.length / 2) ? 0 : 1, row = col ? i - Math.ceil(list.length / 2) : i; pos[t.n] = { x: col ? x1 : x0, y: top + row * rowH }; }); }
  place(A, 8, 8 + nodeW + 14, 40);
  place(B, W - 8 - nodeW * 2 - 14, W - 8 - nodeW, 40);
  var midX = W / 2 - nodeW / 2, midTop = H / 2 - (S.length * 44) / 2;
  S.forEach(function (t, i) { pos[t.n] = { x: midX, y: midTop + i * 44 }; });

  var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'viz model-svg', role: 'img', 'aria-label': 'Data model: ' + MD.tables.length + ' tables and ' + MD.rels.length + ' relationships' }, host.querySelector('.model-canvas'));
  [['Site A · Epicor + trackers', 8], ['Shared calendar', midX], ['Site B · E2', W - 8 - nodeW * 2 - 14]].forEach(function (h) {
    var t = el('text', { x: h[1], y: 22, class: 'model-head' }, svg); t.textContent = h[0];
  });
  var edgeLayer = el('g', {}, svg), nodeLayer = el('g', {}, svg);
  var edges = MD.rels.map(function (r) {
    var a = pos[r.f], b = pos[r.t];
    var ax = a.x + (b.x > a.x ? nodeW : 0), bx = b.x + (a.x > b.x ? nodeW : 0);
    if (Math.abs(a.x - b.x) < 5) { ax = a.x + nodeW; bx = b.x + nodeW; }
    var ay = a.y + nodeH / 2, by = b.y + nodeH / 2, mx = (ax + bx) / 2;
    var d = Math.abs(a.x - b.x) < 5 ? 'M' + ax + ',' + ay + 'C' + (ax + 40) + ',' + ay + ' ' + (bx + 40) + ',' + by + ' ' + bx + ',' + by : 'M' + ax + ',' + ay + 'C' + mx + ',' + ay + ' ' + mx + ',' + by + ' ' + bx + ',' + by;
    var p = el('path', { d: d, class: 'edge' + (r.inactive ? ' inactive' : '') + (r.both ? ' both' : '') }, edgeLayer);
    return { r: r, p: p };
  });
  var deg = {}; MD.rels.forEach(function (r) { deg[r.f] = (deg[r.f] || 0) + 1; deg[r.t] = (deg[r.t] || 0) + 1; });
  var nodes = {};
  MD.tables.forEach(function (t) {
    var p = pos[t.n], g = el('g', { class: 'node node-' + t.s + (deg[t.n] ? '' : ' lonely'), tabindex: 0, role: 'button', 'aria-label': nice(t.n) }, nodeLayer);
    el('rect', { x: p.x, y: p.y, width: nodeW, height: nodeH, rx: 5 }, g);
    var tx = el('text', { x: p.x + 8, y: p.y + 15 }, g); tx.textContent = nice(t.n).length > 24 ? nice(t.n).slice(0, 23) + '…' : nice(t.n);
    g.addEventListener('click', function () { select(t); });
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(t); } });
    g.addEventListener('pointerenter', function () { focus(t.n); });
    g.addEventListener('pointerleave', function () { focus(current); });
    nodes[t.n] = g;
  });
  var panel = host.querySelector('.model-panel'), current = 'Dim_Date';
  function focus(name) {
    var linked = {}; linked[name] = 1;
    edges.forEach(function (e) {
      var on = e.r.f === name || e.r.t === name;
      e.p.classList.toggle('on', on);
      if (on) { linked[e.r.f] = 1; linked[e.r.t] = 1; }
    });
    Object.keys(nodes).forEach(function (n) { nodes[n].classList.toggle('dim', !linked[n]); nodes[n].classList.toggle('sel', n === name); });
  }
  function select(t) {
    current = t.n; focus(t.n);
    var rs = MD.rels.filter(function (r) { return r.f === t.n || r.t === t.n; });
    panel.innerHTML = '<p class="mp-site">' + SITE[t.s] + (t.h ? ' · hidden' : '') + '</p><h3>' + nice(t.n) + '</h3>' +
      '<p class="mp-meta">' + t.src + ' · ' + t.c + ' columns · ' + rs.length + ' relationship' + (rs.length === 1 ? '' : 's') + '</p>' +
      (rs.length ? '<ul>' + rs.map(function (r) {
        var other = r.f === t.n ? r.t : r.f, mine = r.f === t.n ? r.fc : r.tc, theirs = r.f === t.n ? r.tc : r.fc;
        return '<li><b>' + nice(other) + '</b><span>' + mine + ' → ' + theirs + ' · ' + r.card + (r.both ? ' · both directions' : '') + (r.inactive ? ' · <em>inactive, used with USERELATIONSHIP</em>' : '') + '</span></li>';
      }).join('') + '</ul>' : '<p class="mp-meta">Not related to any table: its measures filter dates inside DAX, so the shared date slicer doesn\'t reach it.</p>');
  }
  select(MD.tables.filter(function (t) { return t.n === 'Dim_Date'; })[0]);

  var lonely = MD.tables.filter(function (t) { return !deg[t.n]; }).length;
  var inactive = MD.rels.filter(function (r) { return r.inactive; }).length, both = MD.rels.filter(function (r) { return r.both; }).length;
  host.querySelector('.model-stats').innerHTML = '<span><b>' + MD.tables.length + '</b> tables</span><span><b>' + MD.rels.length + '</b> relationships listed</span><span><b>' + inactive + '</b> inactive (USERELATIONSHIP)</span><span><b>' + both + '</b> bidirectional</span><span><b>' + lonely + '</b> filtered in DAX</span>';
})();
