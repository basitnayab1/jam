# SEO follow-up — 14 December 2026

## Outcome

The site now has fourteen public canonical pages and three original buying guides. This pass improves price-comparison content, discovery links, publication-date accuracy and the homepage's mobile image payload. It does not establish a first-page ranking or a new Google indexing count.

## Findings and implemented changes

| Priority | Finding | Change |
| --- | --- | --- |
| Medium | No dedicated explanation of monthly versus yearly package costs | Added `/blog/monthly-vs-yearly-tv-packages-uk/`, an original guide with a price table, monthly equivalents and worked comparisons using the supplied business prices. Renewal-price assumptions are explicit; no competitor prices, channel entitlement or refund terms were invented. |
| Medium | New content needed clear commercial entry points | Linked the guide from the pricing and ordering pages, the article hub and the existing articles' related-reading sections. Each article now links to two other guides. |
| Medium | Blog dates were hardcoded to 12 December | Visible card/byline dates now come from the individual article metadata. The new article displays 14 December, while existing publication dates remain 12 December. Blog sitemap lastmod follows the latest actual article date rather than a fixed value. |
| Medium | Mobile downloaded the full desktop hero background | Added a 90,926-byte mobile WebP variant of the same artwork, versus the 273,964-byte desktop asset (66.8% smaller). CSS and matching media-qualified preloads select it at widths up to 800px, avoiding an unconditional desktop preload on mobile. |

## Validation

- The before-change live audit checked thirteen pages with no page/asset errors and a genuine missing-page HTTP 404.
- `npm run check` passed for fourteen pages, including metadata, canonicals, links, schema, pricing, assets, sitemap and analytics consent/event behaviour.
- At 390px browser width, the new article had no document overflow, the correct publication date and two related guides. Its comparison table can scroll within its own wrapper.
- Mobile homepage inspection selected `mountains-mobile.webp`; only the mobile preload's media condition matched. The viewport override was reset afterwards.
- The new article's production URL, title, canonical, publication date and related links were verified in the browser.
- The final HTTP audit is recorded in `../seo-live-audit-2026-12-14.json`. The IndexNow response is recorded separately in `../indexnow-submission-2026-12-14.json`; HTTP receipt must not be described as indexing.
- No new Lighthouse score or field Core Web Vitals pass is claimed. The image improvement is a measured byte reduction, not a measured ranking improvement.

## Search intent and remaining work

A limited public search-result review for UK TV packages found broad comparison intent alongside device/resolution questions. This was not a UK-localised rank tracker, keyword-volume study or fresh Search Console query export. The new guide targets the narrower monthly-versus-yearly cost question using first-party pricing calculations; it is not a claim of search demand or keyword difficulty.

Google indexing, impressions, clicks and actual query positions should guide the next content decisions once account reports provide enough data. Assess the new guide separately from the pricing page: one answers a cost-comparison question, the other presents the actual purchase options. Keep meaningful pages indexed and avoid adding near-duplicate city/keyword pages just to increase page count.

Business trust information still depends on confirmed legal identity, support email and service/refund details. Existing About/Contact pages use only known facts. Genuine mentions from relevant organisations or partners require real relationships and explicit outreach instructions; no outreach, paid link placement or fabricated reviews were performed.

Public result context reviewed: [Which? package-selection guide](https://www.which.co.uk/reviews/tv-providers-and-services/article/how-do-i-get-the-best-tv-package-aW33K5h69TxR), [Choose UHD/HD guide](https://www.choose.co.uk/tv/guide/best-hd-tv/). Their copy and pricing were not reused in the new article. The search fetcher could not open the live site, so site availability and implementation conclusions use direct HTTPS audits and browser inspection.
