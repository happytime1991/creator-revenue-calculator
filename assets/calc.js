/* CreatorCalc — shared data & math
   2026 benchmarks, verified 9–10 December 2026.
   Sources are listed on about.html and repeated next to each figure. */
(function () {
  "use strict";

  var CRC = {};

  /* ---------- currencies ---------- */
  CRC.FX = {
    date: "2026-12-09",
    source: "ECB reference rates via Frankfurter",
    live: false,
    rates: { USD: 1, KRW: 1319.41, EUR: 0.91912, GBP: 0.76645, JPY: 161.19 }
  };
  CRC.CURRENCIES = ["USD", "KRW", "EUR", "GBP", "JPY"];
  var SYM = { USD: "$", KRW: "₩", EUR: "€", GBP: "£", JPY: "¥" };

  CRC.group = function (value, dp) {
    if (!isFinite(value)) return "—";
    var fixed = Math.abs(value).toFixed(dp || 0);
    var parts = fixed.split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (value < 0 ? "-" : "") + parts.join(".");
  };

  CRC.money = function (amountUSD, cur, dp) {
    cur = cur || "USD";
    var rate = CRC.FX.rates[cur] || 1;
    var v = amountUSD * rate;
    if (dp === undefined) {
      if (cur === "KRW" || cur === "JPY") dp = 0;
      else dp = Math.abs(v) < 0.01 ? 4 : Math.abs(v) < 10 ? 2 : 0;
    }
    return (v < 0 ? "-" : "") + SYM[cur] + CRC.group(v, dp);
  };

  CRC.num = function (n) {
    if (!isFinite(n)) return "—";
    if (n >= 1e9) return CRC.group(n / 1e9, n >= 1e10 ? 0 : 1).replace(/\.0$/, "") + "B";
    if (n >= 1e6) return CRC.group(n / 1e6, n >= 1e7 ? 0 : 1).replace(/\.0$/, "") + "M";
    if (n >= 1e4) return CRC.group(n / 1e3, 0) + "K";
    return CRC.group(Math.round(n), 0);
  };

  CRC.parseInt = function (str) {
    if (typeof str === "number") return str;
    var n = parseFloat(String(str || "").replace(/[^0-9.\-]/g, ""));
    return isFinite(n) ? n : 0;
  };

  /* ---------- countries ----------
     shorts / longform = USD RPM per 1,000 views (after the platform's cut)
     tiktok = USD per 1,000 qualified views (Creator Rewards), null = program not open there */
  CRC.countries = [
    { id: "us", name: "United States", flag: "US", shorts: 0.33, longform: 4.5, tiktok: 0.85 },
    { id: "uk", name: "United Kingdom", flag: "UK", shorts: 0.17, longform: 3.5, tiktok: 0.70 },
    { id: "ca", name: "Canada", flag: "CA", shorts: 0.17, longform: 4.3, tiktok: null },
    { id: "au", name: "Australia", flag: "AU", shorts: 0.19, longform: 5.5, tiktok: null },
    { id: "de", name: "Germany", flag: "DE", shorts: 0.16, longform: 3.4, tiktok: 0.62 },
    { id: "fr", name: "France", flag: "FR", shorts: 0.13, longform: 2.6, tiktok: 0.58 },
    { id: "jp", name: "Japan", flag: "JP", shorts: 0.14, longform: 2.2, tiktok: 0.55 },
    { id: "kr", name: "South Korea", flag: "KR", shorts: 0.19, longform: 2.0, tiktok: 0.52 },
    { id: "tw", name: "Taiwan", flag: "TW", shorts: 0.14, longform: 1.6, tiktok: null },
    { id: "br", name: "Brazil", flag: "BR", shorts: 0.04, longform: 0.9, tiktok: 0.32 },
    { id: "in", name: "India", flag: "IN", shorts: 0.02, longform: 0.35, tiktok: null },
    { id: "mix", name: "Global mix (no single market)", flag: "GL", shorts: 0.18, longform: 1.8, tiktok: 0.65 }
  ];

  CRC.country = function (id) {
    for (var i = 0; i < CRC.countries.length; i++) if (CRC.countries[i].id === id) return CRC.countries[i];
    return CRC.countries[0];
  };

  /* ---------- niches ----------
     Multiplier applied to the country baseline. Short-form skew follows the
     niche ranking in 2026 Shorts and brand-deal datasets; brand deals move less. */
  CRC.niches = [
    { id: "general", name: "General / mixed", shorts: 1.00, brand: 1.00 },
    { id: "finance", name: "Finance & business", shorts: 1.40, brand: 1.35 },
    { id: "tech", name: "Tech & gadgets", shorts: 0.95, brand: 1.15 },
    { id: "education", name: "Education & science", shorts: 0.95, brand: 1.05 },
    { id: "beauty", name: "Beauty & fashion", shorts: 0.80, brand: 1.10 },
    { id: "food", name: "Food & cooking", shorts: 0.65, brand: 0.95 },
    { id: "lifestyle", name: "Lifestyle & vlog", shorts: 0.65, brand: 1.00 },
    { id: "gaming", name: "Gaming", shorts: 0.35, brand: 0.90 },
    { id: "comedy", name: "Comedy & entertainment", shorts: 0.40, brand: 0.95 },
    { id: "music", name: "Music", shorts: 1.20, brand: 0.90 }
  ];

  CRC.niche = function (id) {
    for (var i = 0; i < CRC.niches.length; i++) if (CRC.niches[i].id === id) return CRC.niches[i];
    return CRC.niches[0];
  };

  /* ---------- revenue model ---------- */
  CRC.TIKTOK_QUALIFIED = 0.7; // share of raw views that pass TikTok's 5-second / For You test

  CRC.revenue = function (opts) {
    var platform = opts.platform || "shorts";
    var c = CRC.country(opts.country);
    var n = CRC.niche(opts.niche);
    var views = Math.max(0, opts.views || 0);
    var rpm, billedViews = views, out = { platform: platform, country: c, niche: n, views: views };

    if (platform === "shorts") {
      rpm = c.shorts * n.shorts;
    } else if (platform === "tiktok") {
      rpm = (c.tiktok || 0.65) * (0.92 + 0.08 * n.brand);
      billedViews = views * CRC.TIKTOK_QUALIFIED;
      out.qualified = true;
      out.available = !!c.tiktok;
    } else if (platform === "reels") {
      rpm = 0.03 * (0.55 + 0.45 * n.shorts);
      out.bonusOnly = true;
    } else if (platform === "longform") {
      rpm = c.longform * n.shorts;
    } else {
      rpm = c.shorts * n.shorts;
    }

    var monthly = (billedViews / 1000) * rpm;
    out.rpm = rpm;
    out.billedViews = billedViews;
    out.monthly = monthly;
    out.yearly = monthly * 12;
    out.perView = rpm / 1000;
    out.daily = monthly / 30.4;
    return out;
  };

  /* ---------- sponsorship model ----------
     CPM here = brand fee per 1,000 average views of the creator's recent posts.
     low / mid / high follow the quartile bands in the 2026 deal benchmarks. */
  CRC.tiers = [
    { max: 10000, label: "Nano", range: "under 10K followers" },
    { max: 50000, label: "Micro", range: "10K–50K followers" },
    { max: 100000, label: "Mid", range: "50K–100K followers" },
    { max: 1000000, label: "Macro", range: "100K–1M followers" },
    { max: Infinity, label: "Mega", range: "1M+ followers" }
  ];

  CRC.tierIndex = function (followers) {
    for (var i = 0; i < CRC.tiers.length; i++) if (followers < CRC.tiers[i].max) return i;
    return CRC.tiers.length - 1;
  };

  /* CPM bands [low, mid, high], USD per 1,000 average views */
  CRC.cpm = {
    tiktok: [[30, 60, 150], [20, 40, 90], [15, 30, 70], [10, 20, 50], [8, 15, 38]],
    instagram: [[25, 50, 120], [18, 35, 80], [15, 30, 70], [8, 16, 38], [3, 7, 18]],
    youtube: [[40, 115, 424], [19, 41, 88], [13, 37, 107], [10, 34, 70], [10, 33, 60]]
  };

  CRC.platformMeta = {
    tiktok: { name: "TikTok", min: 50, engBench: 7.6, viewsPerFollower: [0.32, 0.18, 0.13, 0.10, 0.06], realized: 6.73 },
    instagram: { name: "Instagram Reels", min: 75, engBench: 2.9, viewsPerFollower: [0.75, 0.30, 0.22, 0.18, 0.15], realized: 17.96 },
    youtube: { name: "YouTube", min: 100, engBench: 3.7, viewsPerFollower: [0.34, 0.19, 0.14, 0.10, 0.05], realized: 74.24 }
  };

  CRC.suggestViews = function (platform, followers) {
    var m = CRC.platformMeta[platform] || CRC.platformMeta.instagram;
    return Math.max(100, Math.round(followers * m.viewsPerFollower[CRC.tierIndex(followers)]));
  };

  CRC.sponsor = function (opts) {
    var platform = opts.platform || "instagram";
    var followers = Math.max(0, opts.followers || 0);
    var views = Math.max(0, opts.views || 0);
    var eng = Math.max(0, opts.engagement === undefined ? CRC.platformMeta[platform].engBench : opts.engagement);
    if (!isFinite(eng)) eng = CRC.platformMeta[platform].engBench;
    var n = CRC.niche(opts.niche);
    var meta = CRC.platformMeta[platform];
    var ti = CRC.tierIndex(followers);
    var band = CRC.cpm[platform][ti];
    var engFactor = 1 + 0.55 * ((eng - meta.engBench) / meta.engBench);
    engFactor = Math.min(1.6, Math.max(0.65, engFactor));
    var nicheFactor = n.brand;
    var addOn = 0;
    if (opts.addons) {
      if (opts.addons.usage) addOn += 0.25;
      if (opts.addons.exclusive) addOn += 0.30;
      if (opts.addons.whitelist) addOn += 0.20;
      if (opts.addons.rush) addOn += 0.15;
    }
    var mult = engFactor * nicheFactor * (1 + addOn);
    var perK = views / 1000;
    var fee = function (cpm) { return Math.max(meta.min, perK * cpm * mult); };
    var low = fee(band[0]), mid = fee(band[1]), high = fee(band[2]);

    return {
      platform: platform,
      tier: CRC.tiers[ti],
      followers: followers,
      views: views,
      engagement: eng,
      cpm: band,
      engFactor: engFactor,
      nicheFactor: nicheFactor,
      addOn: addOn,
      low: low,
      mid: mid,
      high: high,
      realizedCPM: views ? (mid / views) * 1000 : 0,
      perFollower: followers ? mid / followers : 0,
      benchmarkCPM: meta.realized
    };
  };

  /* ---------- comparison ---------- */
  CRC.compare = function (opts) {
    var views = Math.max(0, opts.views || 1000000);
    var country = opts.country || "us";
    var niche = opts.niche || "general";
    return [
      {
        key: "tiktok",
        name: "TikTok Creator Rewards",
        sub: "1 min+ videos, qualified views",
        value: CRC.revenue({ platform: "tiktok", country: country, niche: niche, views: views }).monthly
      },
      {
        key: "shorts",
        name: "YouTube Shorts",
        sub: "Shorts Feed ad pool, 45% share",
        value: CRC.revenue({ platform: "shorts", country: country, niche: niche, views: views }).monthly
      },
      {
        key: "reels",
        name: "Instagram Reels",
        sub: "invite-only bonuses, no open ad share",
        value: CRC.revenue({ platform: "reels", country: country, niche: niche, views: views }).monthly
      },
      {
        key: "longform",
        name: "YouTube long-form",
        sub: "Watch Page ads, 55% share",
        value: CRC.revenue({ platform: "longform", country: country, niche: niche, views: views }).monthly
      }
    ];
  };

  /* ---------- live FX ---------- */
  CRC.initFX = function (done) {
    var finish = function () { if (done) done(CRC.FX); };
    var cached = null;
    try { cached = JSON.parse(sessionStorage.getItem("crc_fx") || "null"); } catch (e) { cached = null; }
    if (cached && cached.rates && cached.date) {
      CRC.FX.rates = Object.assign({ USD: 1 }, cached.rates);
      CRC.FX.date = cached.date;
      CRC.FX.live = true;
      return finish();
    }
    if (typeof fetch !== "function") return finish();
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); finish(); }, 4500);
    fetch("https://api.frankfurter.dev/v1/latest?base=USD&symbols=KRW,EUR,GBP,JPY", ctrl ? { signal: ctrl.signal } : {})
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j && j.rates) {
          CRC.FX.rates = { USD: 1, KRW: j.rates.KRW, EUR: j.rates.EUR, GBP: j.rates.GBP, JPY: j.rates.JPY };
          CRC.FX.date = j.date;
          CRC.FX.live = true;
          try { sessionStorage.setItem("crc_fx", JSON.stringify({ date: j.date, rates: CRC.FX.rates })); } catch (e) {}
        }
      })
      .catch(function () {})
      .then(function () { clearTimeout(timer); finish(); });
  };

  CRC.fxNote = function () {
    return "FX: ECB " + CRC.FX.date + (CRC.FX.live ? " (live)" : " (offline reference)") +
      " · $1 = ₩" + CRC.FX.rates.KRW.toFixed(2) + " · €" + CRC.FX.rates.EUR.toFixed(4) +
      " · £" + CRC.FX.rates.GBP.toFixed(4) + " · ¥" + CRC.FX.rates.JPY.toFixed(2);
  };

  /* ---------- DOM helpers ---------- */
  CRC.currencyCells = function (container, amountUSD) {
    if (!container) return;
    container.innerHTML = CRC.CURRENCIES.map(function (c) {
      return '<div class="cur' + (c === "USD" ? " base" : "") + '"><div class="c">' + c + '</div><div class="v">' +
        CRC.money(amountUSD, c) + "</div></div>";
    }).join("");
  };

  CRC.fillSelect = function (sel, items, valueKey, labelKey) {
    if (!sel) return;
    sel.innerHTML = items.map(function (it) {
      return '<option value="' + it[valueKey] + '">' + it[labelKey] + "</option>";
    }).join("");
  };

  CRC.copy = function (text, btn) {
    var done = function () {
      if (!btn) return;
      var old = btn.textContent;
      btn.textContent = "Copied";
      btn.classList.add("primary");
      setTimeout(function () { btn.textContent = old; btn.classList.remove("primary"); }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {});
    } else {
      var ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta); done();
    }
  };

  window.CRC = CRC;
})();
