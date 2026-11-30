/* Sample data for the KPI dashboard case study.
   Every number here is generated (seeded, so it's stable between visits).
   KPI names, units, types and directions mirror the real model's catalogue;
   no real values, customers, vendors or targets are used. */
(function () {
  'use strict';

  // seeded random so the sample looks the same on every load
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];

  // type: Total (adds up) · Level (average of months) · Rate (pooled num/den) · Snapshot (as of today)
  // better: Higher | Lower | Neutral.  base/spread/drift shape the fake series.
  var DEPTS = [
    { id: 'ms', name: 'Machine Shop', site: 'Site A', kpis: [
      { name: 'Machine Utilization', unit: '%', type: 'Rate', better: 'Higher', target: 0.60, base: 0.52, spread: 0.08, drift: 0.008 },
      { name: 'On-Time Delivery', unit: '%', type: 'Rate', better: 'Higher', target: 0.95, base: 0.86, spread: 0.05, drift: 0.004 },
      { name: 'Lights-Out Hours', unit: 'hrs', type: 'Total', better: 'Higher', base: 240, spread: 60, drift: 12 },
      { name: 'Downtime Hours', unit: 'hrs', type: 'Total', better: 'Lower', base: 110, spread: 35, drift: -3 },
      { name: 'Production Credit', unit: '%', type: 'Rate', better: 'Higher', target: 0.85, base: 0.80, spread: 0.05, drift: 0.003 },
      { name: 'Rework Hours', unit: 'hrs', type: 'Total', better: 'Lower', base: 55, spread: 18, drift: -1.5 },
      { name: 'Manpower Shortage', unit: 'people', type: 'Level', better: 'Lower', target: 0, base: 2.5, spread: 1, drift: -0.08, int: true }
    ] },
    { id: 'q', name: 'Quality', site: 'Site A', kpis: [
      { name: 'Cost of Poor Quality (% of revenue)', unit: '%', type: 'Rate', better: 'Lower', target: 0.02, base: 0.028, spread: 0.01, drift: -0.0008 },
      { name: 'New NCRs', unit: 'count', type: 'Total', better: 'Lower', base: 72, spread: 14, drift: -1, int: true },
      { name: 'NCR Close Ratio', unit: '%', type: 'Rate', better: 'Higher', target: 0.70, base: 0.62, spread: 0.12, drift: 0.01 },
      { name: 'Open NCR Records', unit: 'count', type: 'Level', better: 'Lower', base: 300, spread: 25, drift: -4, int: true },
      { name: 'Warranty Close Ratio', unit: '%', type: 'Rate', better: 'Higher', target: 0.40, base: 0.33, spread: 0.1, drift: 0.006 },
      { name: 'Action Items Net Flow', unit: 'count', type: 'Total', better: 'Higher', base: -2, spread: 6, drift: 0.6, int: true }
    ] },
    { id: 'eng', name: 'Engineering', site: 'Site A', kpis: [
      { name: 'Release On-Time (Electrical)', unit: '%', type: 'Rate', better: 'Higher', target: 0.90, base: 0.78, spread: 0.12, drift: 0.01 },
      { name: 'Release On-Time (Mechanical)', unit: '%', type: 'Rate', better: 'Higher', target: 0.90, base: 0.74, spread: 0.14, drift: 0.012 },
      { name: 'ECN Rework / Revisions', unit: 'count', type: 'Total', better: 'Lower', base: 14, spread: 5, drift: -0.4, int: true },
      { name: 'Avg ECN Processing Time', unit: 'days', type: 'Rate', better: 'Lower', target: 5, base: 6.5, spread: 2, drift: -0.15 },
      { name: 'Open ECNs', unit: 'count', type: 'Snapshot', better: 'Lower', base: 38, spread: 6, drift: -0.8, int: true }
    ] },
    { id: 'pur', name: 'Purchasing', site: 'Site A', kpis: [
      { name: 'Supplier On-Time Delivery', unit: '%', type: 'Rate', better: 'Higher', target: 0.95, base: 0.70, spread: 0.07, drift: 0.006 },
      { name: 'Raw Material On-Time', unit: '%', type: 'Rate', better: 'Higher', target: 0.95, base: 0.62, spread: 0.14, drift: 0.01 },
      { name: 'Lead Time Ratio (actual ÷ quoted)', unit: 'ratio', type: 'Rate', better: 'Lower', target: 1.0, base: 1.35, spread: 0.2, drift: -0.02 },
      { name: 'Purchase Price Variance', unit: '$', type: 'Total', better: 'Higher', base: 15000, spread: 110000, drift: 2000 },
      { name: 'Avg Actual Lead Time', unit: 'days', type: 'Rate', better: 'Lower', base: 34, spread: 6, drift: -0.4 }
    ] },
    { id: 'pm', name: 'Project Management', site: 'Site A', kpis: [
      { name: 'On-Time Program Delivery', unit: '%', type: 'Rate', better: 'Higher', target: 0.90, base: 0.70, spread: 0.2, drift: 0.015 },
      { name: 'Gate Milestones On-Time', unit: '%', type: 'Rate', better: 'Higher', target: 0.90, base: 0.74, spread: 0.12, drift: 0.01 },
      { name: 'Build Milestones On-Time', unit: '%', type: 'Rate', better: 'Higher', target: 0.90, base: 0.66, spread: 0.14, drift: 0.012 },
      { name: 'FAT Milestones On-Time', unit: '%', type: 'Rate', better: 'Higher', target: 0.90, base: 0.82, spread: 0.1, drift: 0.008 },
      { name: 'Long-Lead Items Ordered', unit: '%', type: 'Snapshot', better: 'Higher', target: 1.0, base: 0.82, spread: 0.06, drift: 0.01 }
    ] },
    { id: 'fr', name: 'Machine Shop', site: 'Site B', kpis: [
      { name: 'Out of Sequence (CAM → MFG)', unit: '%', type: 'Rate', better: 'Lower', target: 0.10, base: 0.26, spread: 0.09, drift: -0.012 },
      { name: 'Queue Time (CAM → MFG)', unit: 'days', type: 'Rate', better: 'Lower', target: 5, base: 13, spread: 4, drift: 0.4 },
      { name: 'Setup to Cycle (new molds)', unit: '%', type: 'Rate', better: 'Lower', target: 0.07, base: 0.11, spread: 0.03, drift: -0.002 },
      { name: 'Setup Ratio (actual ÷ estimate)', unit: '%', type: 'Rate', better: 'Lower', target: 1.0, base: 1.75, spread: 0.3, drift: -0.03 },
      { name: 'Benching (new molds)', unit: '%', type: 'Rate', better: 'Lower', target: 0.07, base: 0.16, spread: 0.08, drift: -0.003 },
      { name: 'On-Time Delivery', unit: '%', type: 'Rate', better: 'Higher', target: 0.95, base: 0.74, spread: 0.1, drift: 0.006 }
    ] }
  ];

  // generate 11 months per KPI: value, plus num/den for rates so YTD can be pooled honestly
  var r = rng(20261130);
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
  var mr = rng(7117);
  var MACH = ['HMC-1', 'HMC-2', 'HMC-3', 'VMC-1', 'VMC-2', '5-Axis', 'Mill'];
  var days = [], util = {}, lights = {};
  for (var d = 1; d <= 30; d++) days.push(d);
  MACH.forEach(function (name, i) {
    var lvl = [0.42, 0.30, 0.18, 0.12, 0.08, 0.22, 0.05][i];
    util[name] = days.map(function (day) {
      var dow = (new Date(2026, 10, day)).getDay(), weekend = dow === 0 || dow === 6;
      var v = lvl * (weekend ? 0.35 : 1) * (0.55 + mr() * 0.9) + Math.sin(day / 3 + i) * 0.06;
      return Math.max(0, Math.min(0.95, v));
    });
    lights[name] = [0, 1, 2, 3].map(function () { return Math.round(lvl * (8 + mr() * 70)); });
  });
  window.MACHINE_SAMPLE = { machines: MACH, days: days, util: util, weeks: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'], lights: lights };
})();
