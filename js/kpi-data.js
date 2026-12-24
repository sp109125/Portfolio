/* Sample data for the KPI dashboard case study.
   Every number here is generated (seeded, so it's stable between visits).
   KPI names, units, types and directions mirror the real model's catalogue;
   no real values, customers, vendors or targets are used. The starting values and targets
   below were drawn at random, not taken from or fitted to the real report. */
(function () {
  'use strict';

  // seeded random so the sample looks the same on every load
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];

  // type: Total (adds up) · Level (average of months) · Rate (pooled num/den) · Snapshot (as of today)
  // better: Higher | Lower | Neutral.  base/spread/drift shape the fake series.
  var DEPTS = [
    { id: 'ms', name: 'Machine Shop', site: 'Site A', kpis: [
      { name: 'Machine Utilization', unit: '%', type: 'Rate', better: 'Higher', target: 0.72, base: 0.6769, spread: 0.0495, drift: 0.008 },
      { name: 'On-Time Delivery', unit: '%', type: 'Rate', better: 'Higher', target: 0.72, base: 0.681, spread: 0.0856, drift: 0.0054 },
      { name: 'Lights-Out Hours', unit: 'hrs', type: 'Total', better: 'Higher', base: 294, spread: 74, drift: 5.8845 },
      { name: 'Downtime Hours', unit: 'hrs', type: 'Total', better: 'Lower', base: 164, spread: 41, drift: -3.2871 },
      { name: 'Production Credit', unit: '%', type: 'Rate', better: 'Higher', target: 0.76, base: 0.7777, spread: 0.1186, drift: 0.005 },
      { name: 'Rework Hours', unit: 'hrs', type: 'Total', better: 'Lower', base: 218, spread: 55, drift: -4.3605 },
      { name: 'Manpower Shortage', unit: 'people', type: 'Level', better: 'Lower', target: 1, base: 3.3721, spread: 1.6, drift: -0.2, int: true }
    ] },
    { id: 'q', name: 'Quality', site: 'Site A', kpis: [
      { name: 'Cost of Poor Quality (% of revenue)', unit: '%', type: 'Rate', better: 'Lower', target: 0.04, base: 0.0476, spread: 0.012, drift: -0.0003 },
      { name: 'New NCRs', unit: 'count', type: 'Total', better: 'Lower', base: 96, spread: 24, drift: -1.4336, int: true },
      { name: 'NCR Close Ratio', unit: '%', type: 'Rate', better: 'Higher', target: 0.92, base: 0.9117, spread: 0.0722, drift: 0.0095 },
      { name: 'Open NCR Records', unit: 'count', type: 'Level', better: 'Lower', base: 104, spread: 26, drift: -1.5564, int: true },
      { name: 'Warranty Close Ratio', unit: '%', type: 'Rate', better: 'Higher', target: 0.82, base: 0.7387, spread: 0.0554, drift: 0.0085 },
      { name: 'Action Items Net Flow', unit: 'count', type: 'Total', better: 'Higher', base: 4.5956, spread: 6, drift: 0.3, int: true }
    ] },
    { id: 'eng', name: 'Engineering', site: 'Site A', kpis: [
      { name: 'Release On-Time (Electrical)', unit: '%', type: 'Rate', better: 'Higher', target: 0.88, base: 0.8658, spread: 0.1103, drift: 0.0094 },
      { name: 'Release On-Time (Mechanical)', unit: '%', type: 'Rate', better: 'Higher', target: 0.78, base: 0.705, spread: 0.096, drift: 0.0099 },
      { name: 'ECN Rework / Revisions', unit: 'count', type: 'Total', better: 'Lower', base: 42, spread: 11, drift: -0.637, int: true },
      { name: 'Avg ECN Processing Time', unit: 'days', type: 'Rate', better: 'Lower', target: 8, base: 17, spread: 3, drift: -0.3 },
      { name: 'Open ECNs', unit: 'count', type: 'Snapshot', better: 'Lower', base: 73, spread: 18, drift: -1.0918, int: true }
    ] },
    { id: 'pur', name: 'Purchasing', site: 'Site A', kpis: [
      { name: 'Supplier On-Time Delivery', unit: '%', type: 'Rate', better: 'Higher', target: 0.86, base: 0.8511, spread: 0.0718, drift: 0.0071 },
      { name: 'Raw Material On-Time', unit: '%', type: 'Rate', better: 'Higher', target: 0.84, base: 0.7825, spread: 0.0962, drift: 0.0045 },
      { name: 'Lead Time Ratio (actual ÷ quoted)', unit: 'ratio', type: 'Rate', better: 'Lower', target: 1.15, base: 1.1413, spread: 0.16, drift: -0.012 },
      { name: 'Purchase Price Variance', unit: '$', type: 'Total', better: 'Higher', base: 39114, spread: 70000, drift: 1500 },
      { name: 'Avg Actual Lead Time', unit: 'days', type: 'Rate', better: 'Lower', base: 12, spread: 3, drift: -0.3 }
    ] },
    { id: 'pm', name: 'Project Management', site: 'Site A', kpis: [
      { name: 'On-Time Program Delivery', unit: '%', type: 'Rate', better: 'Higher', target: 0.76, base: 0.6843, spread: 0.104, drift: 0.0092 },
      { name: 'Gate Milestones On-Time', unit: '%', type: 'Rate', better: 'Higher', target: 0.84, base: 0.7588, spread: 0.0552, drift: 0.0075 },
      { name: 'Build Milestones On-Time', unit: '%', type: 'Rate', better: 'Higher', target: 0.72, base: 0.652, spread: 0.0807, drift: 0.0095 },
      { name: 'FAT Milestones On-Time', unit: '%', type: 'Rate', better: 'Higher', target: 0.76, base: 0.6682, spread: 0.0541, drift: 0.0057 },
      { name: 'Long-Lead Items Ordered', unit: '%', type: 'Snapshot', better: 'Higher', target: 0.84, base: 0.8463, spread: 0.0776, drift: 0.0052 }
    ] },
    { id: 'fr', name: 'Machine Shop', site: 'Site B', kpis: [
      { name: 'Out of Sequence (CAM → MFG)', unit: '%', type: 'Rate', better: 'Lower', target: 0.16, base: 0.1741, spread: 0.05, drift: -0.0047 },
      { name: 'Queue Time (CAM → MFG)', unit: 'days', type: 'Rate', better: 'Lower', target: 8, base: 16, spread: 3, drift: -0.3 },
      { name: 'Setup to Cycle (new molds)', unit: '%', type: 'Rate', better: 'Lower', target: 0.16, base: 0.2175, spread: 0.05, drift: -0.0073 },
      { name: 'Setup Ratio (actual ÷ estimate)', unit: '%', type: 'Rate', better: 'Lower', target: 1.2, base: 1.233, spread: 0.2, drift: -0.0086 },
      { name: 'Benching (new molds)', unit: '%', type: 'Rate', better: 'Lower', target: 0.14, base: 0.1809, spread: 0.05, drift: -0.0056 },
      { name: 'On-Time Delivery', unit: '%', type: 'Rate', better: 'Higher', target: 0.76, base: 0.6822, spread: 0.0568, drift: 0.0073 }
    ] }
  ];

  // generate 11 months per KPI: value, plus num/den for rates so YTD can be pooled honestly
  var r = rng(36217478);
  DEPTS.forEach(function (d) {
    d.kpis.forEach(function (k) {
      k.months = MONTHS.map(function (m, i) {
        var v = k.base + k.drift * i + (r() - 0.5) * k.spread;
        if (k.unit === '%' && k.target !== undefined && k.target <= 1) v = Math.max(0.005, Math.min(1, v));
        if (k.int) v = Math.round(v);
        if (k.unit === 'hrs' || k.unit === 'days' || k.unit === 'count') v = Math.max(0, v);
        var den = Math.round(20 + r() * 60);
        return { m: m, v: v, num: v * den, den: den };
      });
    });
  });

  // the four rules for year-to-date, exactly as the export query applies them
  function ytd(k) {
    var ms = k.months, n = ms.length;
    if (k.type === 'Total') { var s = 0; ms.forEach(function (x) { s += x.v; }); return { value: s, avg: s / n }; }
    if (k.type === 'Level') { var t = 0; ms.forEach(function (x) { t += x.v; }); return { value: null, avg: t / n }; }
    if (k.type === 'Rate') { var a = 0, b = 0; ms.forEach(function (x) { a += x.num; b += x.den; }); return { value: a / b, avg: null }; }
    return { value: null, avg: null };   // Snapshot: as of run date only
  }

  window.KPI_SAMPLE = { months: MONTHS, depts: DEPTS, ytd: ytd };

  // the catalogue: names and rules from the real model (values never shown)
  var C = [];
  function add(dept, site, list) { list.forEach(function (x) { C.push({ dept: dept, site: site, kpi: x[0], unit: x[1], type: x[2], better: x[3] }); }); }
  add('Engineering ME/EE · New machines', 'Site A', [['ECN Rework / Revisions (error + improvement)', 'count', 'Total', 'Lower'], ['Avg ECN Processing Time', 'days', 'Rate', 'Lower'], ['Open ECNs', 'count', 'Snapshot', 'Lower'], ['Release On-Time · Electrical', '%', 'Rate', 'Higher'], ['Release On-Time · Mechanical', '%', 'Rate', 'Higher'], ['Manpower Shortage · Electrical', 'people', 'Level', 'Lower'], ['Manpower Shortage · Mechanical', 'people', 'Level', 'Lower']]);
  add('Engineering ME/EE · Aftersales', 'Site A', [['ECN Rework / Revisions (error + improvement)', 'count', 'Total', 'Lower'], ['Avg ECN Processing Time', 'days', 'Rate', 'Lower'], ['Open ECNs', 'count', 'Snapshot', 'Lower'], ['Release On-Time · Electrical', '%', 'Rate', 'Higher'], ['Release On-Time · Mechanical', '%', 'Rate', 'Higher']]);
  add('Engineering · Molds', 'Site A', [['ECN Rework / Revisions', 'count', 'Total', 'Lower'], ['Avg ECN Processing Time', 'days', 'Rate', 'Lower'], ['Open ECNs', 'count', 'Snapshot', 'Lower'], ['Manpower Shortage', 'people', 'Level', 'Lower']]);
  add('Engineering', 'Site A', [['New ECNs (all categories)', 'count', 'Total', 'Neutral'], ['Engineering Hours vs Estimate · Shipped', '%', 'Rate', 'Lower'], ['Engineering Hours vs Estimate · In-Process', '%', 'Snapshot', 'Lower'], ['BOM & Documentation Issues', 'count', 'Total', 'Lower']]);
  add('Purchasing', 'Site A', [['Supplier On-Time Delivery', '%', 'Rate', 'Higher'], ['Raw Material On-Time', '%', 'Rate', 'Higher'], ['Lead Time Ratio (actual ÷ quoted)', 'ratio', 'Rate', 'Lower'], ['Avg Actual Lead Time', 'days', 'Rate', 'Lower'], ['Purchase Price Variance', '$', 'Total', 'Higher']]);
  add('Machine Shop', 'Site A', [['Production Credit', '%', 'Rate', 'Higher'], ['Downtime Hours', 'hrs', 'Total', 'Lower'], ['Rework Hours', 'hrs', 'Total', 'Lower'], ['Manpower Shortage', 'people', 'Level', 'Lower'], ['Parts Produced', 'parts', 'Total', 'Higher'], ['On-Time Delivery', '%', 'Rate', 'Higher'], ['Molds Produced', 'molds', 'Total', 'Higher'], ['Scrap (% of revenue)', '%', 'Rate', 'Lower'], ['Machine Utilization', '%', 'Rate', 'Higher'], ['Lights-Out Hours', 'hrs', 'Total', 'Higher'], ['Molds Scheduled to Ship', 'count', 'Total', 'Neutral'], ['Molds Not Shipped on Schedule', 'count', 'Total', 'Lower'], ['Overtime', '%', 'Rate', 'Lower'], ['Indirect Hours', 'hrs', 'Total', 'Lower']]);
  add('Assembly', 'Site A', [['Production Credit', '%', 'Rate', 'Higher'], ['Indirect Hours', 'hrs', 'Total', 'Lower'], ['Rework Hours', 'hrs', 'Total', 'Lower'], ['Manpower Shortage vs Workload', 'people', 'Level', 'Lower'], ['Manpower Shortage vs Budget', 'people', 'Level', 'Lower'], ['Field Return Action Items', 'count', 'Total', 'Lower'], ['Build Schedule Slip (FAT days)', 'days', 'Total', 'Lower'], ['BOM Accuracy (ECN errors + omissions)', 'count', 'Total', 'Lower'], ['Cost vs Estimate · Shipped', '%', 'Rate', 'Lower'], ['Material Shortage (missing parts)', 'parts', 'Snapshot', 'Lower'], ['Overtime', '%', 'Rate', 'Lower']]);
  add('Quality', 'Site A', [['Cost of Poor Quality (% of revenue)', '%', 'Rate', 'Lower'], ['Scrap (% of revenue)', '%', 'Rate', 'Lower'], ['Rework (% of revenue)', '%', 'Rate', 'Lower'], ['Rework (% of production hours)', '%', 'Rate', 'Lower'], ['New NCRs', 'count', 'Total', 'Lower'], ['NCR Close Ratio', '%', 'Rate', 'Higher'], ['Open NCR Records', 'count', 'Level', 'Lower'], ['Supplier Quality Issues', 'count', 'Total', 'Lower'], ['New Warranty Calls', 'count', 'Total', 'Lower'], ['Warranty Close Ratio', '%', 'Rate', 'Higher'], ['Open Warranty Calls', 'count', 'Level', 'Lower'], ['Customer Complaints', 'count', 'Total', 'Lower'], ['Action Items Net Flow', 'count', 'Total', 'Higher']]);
  add('Project Management', 'Site A', [['On-Time Program Delivery (FAT)', '%', 'Rate', 'Higher'], ['Build Milestones On-Time', '%', 'Rate', 'Higher'], ['FAT Milestones On-Time', '%', 'Rate', 'Higher'], ['Gate Milestones On-Time', '%', 'Rate', 'Higher'], ['FAT Schedule Impact (projects)', 'count', 'Snapshot', 'Lower'], ['Long-Lead Items Ordered', '%', 'Snapshot', 'Higher'], ['Open Issues Completion', '%', 'Snapshot', 'Higher'], ['Cost Performance Index · Shipped', 'ratio', 'Rate', 'Higher']]);
  add('Sales', 'Site A', [['Net Sales Invoiced · New Machines', '$', 'Total', 'Higher'], ['Net Sales Invoiced · Aftersales', '$', 'Total', 'Higher'], ['Net Sales Invoiced · New Molds', '$', 'Total', 'Higher']]);
  add('Machine Shop', 'Site B', [['Indirect Hours', 'hrs', 'Total', 'Lower'], ['Rework Hours', 'hrs', 'Total', 'Lower'], ['Setup Hours', 'hrs', 'Total', 'Lower'], ['Scrap Cost', '$', 'Total', 'Lower'], ['Downtime Hours', 'hrs', 'Total', 'Lower'], ['Manpower Shortage', 'people', 'Level', 'Lower'], ['Parts Produced', 'parts', 'Total', 'Higher'], ['Lights-Out Hours', 'hrs', 'Total', 'Higher'], ['Machine Utilization', '%', 'Rate', 'Higher'], ['On-Time Delivery · All', '%', 'Rate', 'Higher'], ['On-Time Delivery · New Molds', '%', 'Rate', 'Higher'], ['On-Time Delivery · Ancillary', '%', 'Rate', 'Higher'], ['On-Time Delivery · Rework / Repair', '%', 'Rate', 'Higher'], ['Multi-Machine Ratio', 'ratio', 'Rate', 'Higher'], ['Benching (new molds)', '%', 'Rate', 'Lower'], ['Out of Sequence (CAM → MFG)', '%', 'Rate', 'Lower'], ['Queue Time (CAM → MFG)', 'days', 'Rate', 'Lower'], ['Out of Sequence (ENG → CAM)', '%', 'Rate', 'Lower'], ['Queue Time (ENG → CAM)', 'days', 'Rate', 'Lower'], ['Setup Ratio (actual ÷ estimate)', '%', 'Rate', 'Lower'], ['Setup Overrun Hours', 'hrs', 'Total', 'Lower'], ['Setup to Cycle (new molds)', '%', 'Rate', 'Lower'], ['Molds Scheduled to Ship', 'count', 'Total', 'Neutral'], ['Molds Not Shipped on Schedule', 'count', 'Total', 'Lower'], ['WIP Cost · Jobs Due in Month', '$', 'Level', 'Lower'], ['Tickets Logged', 'count', 'Total', 'Neutral'], ['Open Tickets', 'count', 'Snapshot', 'Lower'], ['Open Ticket Avg Age', 'days', 'Snapshot', 'Lower']]);
  add('Sales', 'Site B', [['Sales Shipped · New Molds', '$', 'Total', 'Higher']]);
  window.KPI_CATALOG = C;

  // machine monitoring sample: 7 machines, 30 days in November
  var mr = rng(26500893);
  var MACH = ['HMC-1', 'HMC-2', 'HMC-3', 'VMC-1', 'VMC-2', '5-Axis', 'Mill'];
  var days = [], util = {}, lights = {};
  for (var d = 1; d <= 30; d++) days.push(d);
  MACH.forEach(function (name, i) {
    var lvl = [0.28, 0.49, 0.53, 0.49, 0.47, 0.58, 0.38][i];
    util[name] = days.map(function (day) {
      var dow = (new Date(2026, 10, day)).getDay(), weekend = dow === 0 || dow === 6;
      var v = lvl * (weekend ? 0.35 : 1) * (0.55 + mr() * 0.9) + Math.sin(day / 3 + i) * 0.06;
      return Math.max(0, Math.min(0.95, v));
    });
    lights[name] = [0, 1, 2, 3].map(function () { return Math.round(lvl * (8 + mr() * 70)); });
  });
  window.MACHINE_SAMPLE = { machines: MACH, days: days, util: util, weeks: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'], lights: lights };
})();
