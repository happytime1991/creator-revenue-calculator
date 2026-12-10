# CreatorCalc — YouTube Shorts / TikTok / Reels revenue & sponsorship calculator

A static, single-purpose tool site. No build step, no framework. Page views are counted in aggregate with
GoatCounter (cookie-free, no personal data, honours Do Not Track).

Live URL (once Pages is on): **https://happytime1991.github.io/creator-revenue-calculator/**

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | 3-in-1 calculator: views → revenue, sponsorship rate, platform comparison. Long-form guide, rate tables, 12-question FAQ. |
| `youtube-shorts-money-calculator.html` | Shorts-only calculator + Creator Pool explainer, RPM table by country, 5-question FAQ. |
| `tiktok-money-calculator.html` | Creator Rewards calculator with a qualified-view slider, eligibility table, 5-question FAQ. |
| `influencer-sponsorship-rate-calculator.html` | Brand-deal rate calculator, rate card by tier, add-on pricing, payment terms, 5-question FAQ. |
| `about.html` | Method, 16 linked sources, editorial rules, contact. |
| `privacy.html` | AdSense-ready privacy policy (cookies, opt-outs, no personal data collected). |
| `assets/style.css` | Shared design system (dark, mint/violet, mobile first). |
| `assets/calc.js` | All rate data and math (countries, niches, CPM bands, FX). |
| `assets/og-image.png` | 1200×630 Open Graph / Twitter card image. Regenerate with `python3 assets/make_og.py`. |

## The model in one screen

**Revenue**

```
Shorts / long-form:  views ÷ 1,000 × countryRPM × nicheFactor
TikTok:              views × qualifiedRate(0.70) ÷ 1,000 × countryRPM
Reels:               views ÷ 1,000 × 0.03   (no open ad share — labelled as such)
```

Country RPMs (`CRC.countries`), niche factors (`CRC.niches`).

**Sponsorship**

```
fee = max(platform floor, averageViews ÷ 1,000 × CPM band)
      × engagementFactor × nicheFactor × (1 + add-ons)
```

CPM bands per platform and follower tier live in `CRC.cpm`; engagement benchmarks and
production floors in `CRC.platformMeta`.

**Currency** — everything is computed in USD, then converted with ECB reference rates
fetched from `api.frankfurter.dev`. Fallback rates (2026-12-09):
KRW 1,319.41 · EUR 0.91912 · GBP 0.76645 · JPY 161.19.

## 2026 rate table used on the site

| Platform | RPM / CPM | Source |
| --- | --- | --- |
| Shorts | $0.07–0.20 (US $0.33) | AIR Media-Tech, 274 channels, 2026 |
| TikTok Creator Rewards | $0.40–1.00 (US $0.85) | Creator-reported 2026 compilations; TikTok publishes no rate |
| Instagram Reels | $0.01–0.16, invite-only bonus | Instagram Help Center via Kineo, Nov 2026 |
| YouTube long-form | $1.00–5.50 (US $4–8) | Dynamoi / MilX 2026 |
| Brand deal CPM | $6.73 TikTok · $17.96 IG · $74.24 YT | Kolect, Aug 2025–Oct 2026 |

Announced and dated: from 1 February 2027 YouTube pays out of the Shorts Creator Pool only to
channels with 10M qualified Shorts views in the last 90 days, and new YPP applicants need 8,000
watch hours or 20M Shorts views. The 45% share and the RPM data above are unchanged. Notes live
on `youtube-shorts-money-calculator.html` and `index.html`.

## Deploying

1. Create an **empty public repository** `happytime1991/creator-revenue-calculator` on GitHub.
2. From this folder:

```bash
git remote add origin https://github.com/happytime1991/creator-revenue-calculator.git
git push -u origin main
```

3. Settings → Pages → Source: **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. After the first successful build, submit the sitemap:
   `https://happytime1991.github.io/creator-revenue-calculator/sitemap.xml`

### IndexNow

Key file: `5f4b8d8ae0d0ac9f395f10786f125e64.txt` (must stay at the site root).
After deploying, ping:

```bash
curl "https://api.indexnow.org/indexnow?url=https://happytime1991.github.io/creator-revenue-calculator/&key=5f4b8d8ae0d0ac9f395f10786f125e64"
```

### AdSense

Three reserved slots in `index.html` and one on each subpage, marked:

```html
<!-- AdSense Slot: … -->
```

Paste the responsive ad unit inside the `div.ad-slot`, and the `ca-pub-…` loader in `<head>`
where the comment sits. Privacy policy already covers Google advertising cookies.

## Updating rates

- Change the number in `assets/calc.js` (`CRC.countries`, `CRC.cpm`, `CRC.tiers`).
- Update the matching table in the affected HTML page — the tables are static, the calculator is not.
- Change the "verified" date in the footer, `<meta>` `dateModified` and `sitemap.xml` `lastmod`.
- Keep the FAQ JSON-LD in sync with the visible FAQ text (Google requires the match).

## Testing

```bash
python3 -m http.server 8000
# then open http://localhost:8000/
```

Checks worth repeating after edits: all five calculator tabs switch and recompute, currency
grid updates after the FX fetch, copy buttons produce text, JSON-LD blocks parse as valid JSON,
and no console errors.

## Visitor stats

Page views are counted by [GoatCounter](https://www.goatcounter.com/): cookie-free, aggregate only,
no personal data, and visitors whose browser sends Do Not Track are not counted at all.
The script lives just before `</body>` on every page except `embed.html`, which is shown inside other
sites and would otherwise count their traffic.

- Dashboard: <https://creatorcalc.goatcounter.com/>
- Exclude your own views in one browser: open any page with `#toggle-goatcounter` at the end of the URL.
