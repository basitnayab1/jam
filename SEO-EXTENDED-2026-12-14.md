# Extended SEO work — 14 December 2026

This continues the earlier same-day review in `SEO-REVIEW-2026-12-14.md`. The public website now has **15 canonical pages and four original articles**. Changes were deployed through the existing GitHub/Vercel connection.

## Measured performance

| Public mobile lab run | Before | After |
| --- | ---: | ---: |
| Performance | 96 | 100 |
| Accessibility | 96 | 100 |
| Best Practices | 100 | 100 |
| SEO basics | 100 | 100 |
| First Contentful Paint | 1.5 s | 0.9 s |
| Largest Contentful Paint | 2.7 s | 1.9 s |
| Speed Index | 2.5 s | 1.8 s |
| Total Blocking Time | 0 ms | 0 ms |

The after-run desktop report also scored **100 in all four categories**, with FCP 0.2 s, LCP 0.6 s and Speed Index 0.7 s. These are individual Lighthouse lab runs, not a field Core Web Vitals verdict or a Google ranking score. Normal run-to-run variation applies. No field data was available.

Evidence: [mobile before](https://pagespeed.web.dev/analysis/https-www-quicktvpakage-uk/tfgs154ke5inr1u4x3p8pf?form_factor=mobile), [mobile after](https://pagespeed.web.dev/analysis/https-www-quicktvpakage-uk/mkgcoe71xwgvwfz7hpfnpa?form_factor=mobile), [desktop after](https://pagespeed.web.dev/analysis/https-www-quicktvpakage-uk/mkgcoe71xwgvwfz7hpfnpa?form_factor=desktop).

Implemented:

- Self-hosted the existing DM Sans and Manrope variable Latin fonts, including their SIL Open Font licenses. No build-time font network request is required. Both font files return `font/woff2` in production.
- Replaced the external Google Fonts stylesheet and seven separate local CSS requests with one stylesheet, preserving their original cascade order. The two local fonts are preloaded.
- Increased footer link and Cookie settings targets to at least 44px. The mobile accessibility score moved from 96 to 100 in the measured run.
- Preserved the approved cinema ring, particles, hover effects, scrolling behaviour and autoplay controls.

The separate device-page mobile run scored 100 Performance, 100 Accessibility and 100 Best Practices, but 92 SEO because the initially hidden prepared-message anchor lacked an href. A real fallback URL was added, deployed and verified in production; the rendered page now has zero anchors without destinations. The validator now checks this for every page. Subsequent PageSpeed attempts returned “Unable to resolve” while direct HTTPS audits and browser visits succeeded, so a new post-fix device-page score is not claimed. [Initial device run](https://pagespeed.web.dev/analysis/https-www-quicktvpakage-uk-your-device/ig79ttlqvlbevub7h6n0lb?form_factor=mobile).

## More useful content and navigation

- Added `/blog/tv-streaming-buffering-checklist-uk/`: an original troubleshooting guide with comparison steps, a diagnostic table, a fault-report template and links to Ofcom guidance. It distinguishes connection, Wi-Fi, device, app and source problems without promising a universal speed or a guaranteed fix.
- Added a device enquiry builder to `/your-device/`. It validates a model entry, prepares a reviewable message, and opens WhatsApp only when the visitor chooses the link. It does not send a message automatically or assert compatibility.
- Added manufacturer-referenced model information for Fire TV, Samsung TV and Apple TV. No unverified hardware support list was invented.
- Added contextual troubleshooting/device links from Contact and FAQs. Related articles now use explicitly selected topical relationships rather than always choosing the first two entries.
- Linked article publisher bylines to About and explained how the guides use current listed prices and manufacturer/UK broadband references. No physical product-testing experience, credentials or endorsements were invented.
- Added internal section-link checks to the existing build validation, plus local font/license checks and syntax checking for the enquiry helper.

## Authenticated search observations

The aggregate Page indexing report initially showed **6 indexed / 7 not indexed**, with exclusions labelled **Crawled - currently not indexed**. Its report-date label was `12/11/26`; examples included crawl dates through 13 December. It is a delayed aggregate, not a real-time count. A later individual inspection already showed `/your-device/` as **URL is on Google** even though the aggregate had listed it among exclusions.

The Performance chart covered only **11–12 December 2026**:

| Filter | Clicks | Impressions | Average position |
| --- | ---: | ---: | ---: |
| All countries | 0 | 8 | 27.4 |
| United Kingdom | 0 | 7 | 30.9 |

Visible queries included `tv packages`, `pakage`, `tv cost per month` and `tv package`. This is far too small a sample to claim a ranking trend, meaningful search volume or an organic-traffic improvement from today's changes.

Google's live URL tests confirmed the new buffering guide, monthly-versus-yearly price guide and the substantially improved device page were available to Google, could be indexed and each had one valid breadcrumb item. Indexing requests were accepted into the priority crawl queue. This is not proof of indexing or first-page placement.

The sitemap was refreshed once after new pages were added. Search Console displayed **Success**, a 14 December submission/read date, **15 discovered pages** and **2 discovered videos**. The video structured-data report showed **2 valid items, 0 invalid items and no critical issues**. The separate Video indexing report still had no data, so actual video indexing is not claimed.

## Measurement improvements

- Disabled automatic outbound clicks, form interactions and unused site-search measurement. Kept consent-gated custom WhatsApp/phone contact events and ordinary supported measurement.
- Enabled query-key redaction for `text`, in addition to existing email redaction. Settings were checked after a reload. This helps avoid collecting prepared WhatsApp message content through URL parameters.
- Registered **Contact placement** (`link_placement`) and **Contact method** (`contact_method`) as event-scoped dimensions; both saved rows were verified.
- Connected the verified production Search Console property to the correct GA4 web stream. The integration displayed **LINK CREATED**. Its Search Console collection was already **Published to all**, with Queries and Google organic search traffic navigation visible.
- Initialised the empty GA4 Reports snapshot with the Marketing performance template.
- Added an exact production-host gate so localhost and preview/testing visits cannot load the production tag, even with saved consent. Verified zero Google tag elements after local acceptance, plus automated production/preview/look-alike-host cases. Historical test traffic remains in the account.
- Contact clicks measure intent, not a completed conversation or sale. Imported search reports and new dimensions may need processing time; populated results are not assumed.

## Technical validation and evidence

- `npm run build` and `npm run check`: all 15 pages, metadata, canonicals, structured data, prices, local assets, navigation, internal section targets, sitemap and analytics consent/event tests.
- Public HTTPS sitemap crawl: **15 pages, zero reported page/asset errors**, correct production canonicals and a genuine HTTP 404 for a missing URL.
- HTTP/HTTPS and www/apex entry points resolve to the canonical HTTPS www homepage.
- Device builder checked at 390px: no document overflow; whitespace-only models rejected; literal special characters remain text and are URL-encoded; editing invalidates the prepared result. No test enquiry was sent.
- IndexNow accepted the current 15-URL submission with HTTP 200. This is a receipt, not proof that a participating search engine has indexed the URLs.

Private account observations and crawl receipts remain beside the repository: `../seo-account-baseline-2026-12-14.json`, `../seo-live-audit-2026-12-14-extended.json`, `../seo-redirect-assets-2026-12-14.json` and `../indexnow-submission-2026-12-14.json`. They are not copied into the public `dist` directory.

## Next decisions, based on evidence

1. Let Google process the new sitemap and accepted requests. Repeating the same request does not accelerate the queue. Inspect individual URLs when a real status question arises, rather than trusting the delayed aggregate alone.
2. Review UK search queries/landing pages over a meaningful period. Prioritise relevant terms with impressions and a suitable page; assess qualified enquiries separately from clicks.
3. Keep the pricing page as the commercial destination; use the articles for buying, cost comparison, resolution and troubleshooting questions. Avoid near-duplicate city pages or multiple articles targeting the same question.
4. Add confirmed business identity, support email and complete service/privacy/refund information when genuine details are available. Current pages use only known facts. Do not invent offices, reviews, customer totals or content rights.
5. Build real reputation through legitimate relationships and accurate public profiles when applicable. No paid links, fabricated reviews, spam submissions or unsolicited outreach were performed.
6. Maintain existing content when prices, app instructions or requirements change. An update date should reflect a substantive change, not an automatic freshness refresh.

First-page placement remains a goal, not a promised outcome. Technical checks now pass strongly; relevance, business evidence, reputation and sustained useful content still matter.

The final browser regression check confirmed the cinema WebGL canvas, next-film selection, pause/resume and autoplay/loop/muted defaults on all four videos. Both static upload ZIPs were refreshed with 93 files and passed ZIP CRC checks. Page roles and future query decisions are mapped in [SEO-PAGE-MAP.md](SEO-PAGE-MAP.md).
