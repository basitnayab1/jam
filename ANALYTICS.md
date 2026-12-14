# GA4 implementation — 12 December 2026

## Production configuration

- Account: QuickTV Pakage.
- Property: QuickTV Pakage UK, property ID `569420046`.
- Reporting time zone: United Kingdom Time; currency: GBP.
- Business: Arts & Entertainment, 1–10 employees (confirmed by owner).
- Objectives: Generate leads; Understand web and/or app traffic.
- Website stream: QuickTV Pakage Website, `https://www.quicktvpakage.uk`, stream ID `16536408180`.
- Measurement ID: `G-0YS8Z9LZGE`. This public tag identifier is not an API secret.
- The owner approved the Google Analytics and Data Processing agreements; the onboarding flow reached completed account/property creation before stream setup continued.
- Optional email communications were left unchecked. No Measurement Protocol secret, Ads link or advertising conversion import was created.

## Website behaviour

`src/analytics.json` holds the public stream identifiers. The build renders `src/analytics.js` into `dist/analytics.js` and includes the local script, stylesheet, consent notice and Cookie settings button on all thirteen public pages (also on the custom 404).

No Google tag is fetched before acceptance or after a saved rejection. Acceptance loads one `gtag.js` instance. Advertising storage, ad user data and ad personalisation consent remain denied, and Google signals/ad personalisation options are disabled in the tag configuration. This follows Google's basic consent-mode approach rather than sending pre-consent cookieless pings.

Consent choice is remembered in localStorage for 180 days. After expiry, a new choice is requested. Cookie settings in the shared footer reopens the choice. Withdrawing consent sets the GA disable flag, expires `_ga` cookies on applicable host/parent-domain variants, and reloads the page to unload the Google library. Other cookies are preserved. A withdrawal in another tab also triggers a reload of an already running analytics tab.

The cookie notice describes the actual analytics implementation and links to Google's information-use notice. It is not a substitute for the business's complete privacy policy, controller details or confirmed service/refund terms, which remain owner-dependent.

## Events

| Event | Trigger | Key-event configuration |
| --- | --- | --- |
| `page_view` | One initial view after consent, or on a new document with valid saved consent | Ordinary event |
| `whatsapp_click` | Website link to `wa.me` | Key event, once per session, no default monetary value |
| `phone_click` | Website `tel:` link | Key event, once per session, no default monetary value |

Contact events contain `contact_method`, `link_placement` and `page_path`. They do not include a WhatsApp message, payment information, personal phone number or customer identifier. Page-view location/referrer parameters omit query strings and fragments. Google enhanced measurement retains page views, scrolls, supported video engagement and file downloads. Automatic outbound clicks, form interactions and site search were disabled on 14 December 2026. Contact intent is measured with the sanitised custom events instead, preventing an automatic outbound event from collecting a prepared WhatsApp URL. Stream-level email redaction remains enabled and URL query-key redaction now includes `text`. These saved settings were checked after reloading the stream page. Contact clicks indicate intent; they do not prove that a message was sent, a call connected, a lead qualified or a sale completed.

## Validation evidence

- `npm run check` passed for thirteen pages and the analytics checks.
- `scripts/check-analytics.mjs` verifies no Google load before consent or after rejection, a single tag/page-view on acceptance, saved and expired decisions, withdrawal, preservation of unrelated cookies, advertising denial and sanitised contact-event payloads.
- Browser checks on localhost and production confirmed no Google script before consent; acceptance loaded the correct production tag. Rejection after acceptance reloaded the page with no Google script.
- The consent notice was reviewed at 390px width, with no horizontal overflow.
- A consented production visit followed by navigation to another page loaded one tag and retained the choice without showing the banner again.
- GA4 Realtime displayed `page_view` and `whatsapp_click` events, including the production Contact/About page titles. A single controlled About-page navigation added one page view. Test activity also included a localhost visit; do not treat these initial counts as organic visitors or genuine sales.
- Both custom event names appeared in GA4's Key events table after registration. No telephone call was placed as part of testing.
- The Realtime key-event totals card still showed no data at the final check, while the ordinary event table showed the WhatsApp events. Key-event registration is confirmed; a populated key-event total is not yet claimed.

## Maintenance

After changing the measurement ID, rebuild with `npm run build`, run `npm run check` and deploy. Keep only one analytics loader. Recheck consent and withdrawal if scripts, cookie domains or the consent wording change. Standard reports may lag Realtime; do not diagnose a fresh property as broken solely because its Home summary is still processing.

References: [Google basic consent mode](https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic), [Google's use of information on partner sites](https://policies.google.com/technologies/partner-sites).

## Extended SEO session — 14 December 2026

- Registered event-scoped custom dimensions **Contact placement** (`link_placement`) and **Contact method** (`contact_method`). Both rows were verified in Custom definitions. Placement uses five fixed values rather than customer text. New values may take up to 48 hours to become available in standard reports; registration does not populate historical dimension data.
- Linked the verified `https://www.quicktvpakage.uk/` Search Console property with web stream `16536408180`. GA4 displayed **LINK CREATED**, and the link appeared in the integration table. The Search Console report collection is **Published to all** and exposes Queries / Google organic search traffic navigation. A populated imported report is not yet claimed.
- The device enquiry helper processes device model/software entries in the browser. Its prepared message is put into a WhatsApp link only after validation; it is not a compatibility test or an automatic message sender. Neither custom contact event includes those entries.
- Public technical crawl now covers **15 canonical pages**. See `SEO-EXTENDED-2026-12-14.md` for the current validation and performance results.

References: [Enhanced measurement](https://support.google.com/analytics/answer/9216061), [Data redaction](https://support.google.com/analytics/answer/13544947), [Event parameters](https://developers.google.com/analytics/devguides/collection/ga4/event-parameters), [Search Console integration](https://support.google.com/analytics/answer/10737381).

Production analytics now loads only on the exact `www.quicktvpakage.uk` and `quicktvpakage.uk` hostnames. Localhost, the Vercel preview hostname and look-alike unrelated hostnames cannot load the production tag, even with saved consent. The consent controls remain usable for local UI testing. This was checked in the browser after local acceptance and in automated host-gate tests. Earlier test traffic already collected is not retroactively removed.

The previously empty Reports snapshot was initialized with the **Marketing performance** template. Its traffic-acquisition table and source/medium breakdown were visibly available. Initial counts are a tiny sample and can include setup testing; they are not evidence of growth.
