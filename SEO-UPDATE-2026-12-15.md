# Search Console follow-up — 15 December 2026

## Current account observations

The Performance report currently contains data for **11–13 December**, with its last-update label showing **2.5 hours ago** when checked. These are the latest available reported figures, not visits occurring today.

| Filter | Clicks | Impressions | CTR | Average position |
| --- | ---: | ---: | ---: | ---: |
| All countries | 3 | 29 | 10.3% | 21.6 |
| United Kingdom | 2 | 19 | 10.5% | 28.8 |

The previous check covered only 11–12 December. The sample is too small, and the reporting periods differ, so these numbers do not establish an SEO trend or prove that a particular change generated the clicks.

The aggregate Page indexing report still shows **6 indexed / 7 not indexed**, with `Crawled - currently not indexed` and a stale `12/11/26` update label. Individual URL inspections during this follow-up showed both dedicated guide pages and yesterday's two new articles (`monthly-vs-yearly-tv-packages-uk` and `tv-streaming-buffering-checklist-uk`) as **URL is on Google / Page is indexed**. The aggregate is not a real-time count of all 15 public pages.

## Video finding and implemented fix

Video indexing now reports **0 indexed / 4 not indexed**, with the reason **Video isn't on a watch page**, last updated `12/14/26`. Examples include the homepage, the video collection and both dedicated guide pages. The homepage background video and equal-prominence collection are complementary content; their exclusion from video results does not mean those pages cannot appear as ordinary search results.

The dedicated watch pages needed a clearer focus:

- Moved the single primary video ahead of the long description and transcript.
- Reduced introductory spacing, added explicit Watch titles and sized the desktop player to fit the first viewport. At 1280×720, the package video's bounds moved from roughly **467–1029px** to **289–679px** vertically.
- Removed the primary player's scroll-reveal animation so it is visible without scrolling or an animation completing. Other site effects and video autoplay/mute/loop settings remain intact.
- Put the canonical HTTPS www media URL directly in the initial video HTML. Original upload dates and actual 24-second durations remain unchanged.
- Added accessible chapter links and real timestamp URLs such as `?t=6`. Browser playback began at approximately 6 seconds when that URL was loaded. Clicking a chapter also seeks the player in place; modified clicks retain normal link navigation.
- Added meaningful tests for metadata timing, invalid timestamps, bounds, seeking, link fallback, canonical media sources and video-before-description order.
- Updated the guide-page sitemap modification dates to 15 December, reflecting the real layout change.

The guides are **24 seconds long**. Google requires at least 30 seconds for `Clip`/`SeekToAction` key-moment eligibility, so these short videos retain normal `VideoObject` metadata and user-facing chapter links without key-moment markup. The build applies that duration guard to future videos too. No Google key-moment or video-indexing outcome is promised.

References: [Google video SEO guidance](https://developers.google.com/search/docs/appearance/video), [video structured-data requirements](https://developers.google.com/search/docs/appearance/structured-data/video).

## Content improvement from actual queries

The visible query list included questions about choosing a package for a home setup and family-friendly content. Added a concise household checklist to the existing UK buying guide: named viewing needs, controls to confirm on the actual app/device, and permitted simultaneous screens. These are questions to verify, not claims that every plan includes a particular channel, profile or control.

The article keeps its original 12 December publication date and shows an explicit **Updated 15 December** date. Its structured modification date and sitemap agree. The blog hub displays the update too. No near-duplicate article or city page was added.

## Validation and limits

- All 15 canonical pages passed the existing build checks, plus the new watch-guide behaviour tests and analytics consent/production-host checks.
- Local desktop and 390px mobile checks confirmed the prominent player, usable chapter controls and no mobile horizontal overflow. The temporary viewport override was reset.
- Production browser checks confirmed the video-first layout and working timestamp playback.
- Both MP4 files respond to a byte-range fetch with **HTTP 206** and `video/mp4`, so the media files are directly retrievable.
- Google's live tests of both guide pages reported that each page can be indexed, with one valid video item and one valid breadcrumb item. Both recrawl requests were accepted into the priority queue.
- No global video-issue validation was submitted: the background/collection examples are intentionally not dedicated watch pages. Improved presentation still requires Google's reassessment; it is not proof of video indexing.
- No new Lighthouse score, ranking guarantee, fabricated business details, fake reviews, paid links or unsolicited outreach is claimed.

Private account observations and HTTP audit artifacts remain beside the repository rather than in the public website output. Confirmed legal/controller details, a support email and complete business service/refund terms still require genuine owner information.

Final release check: the live sitemap audit covered all 15 canonical pages with zero reported page/asset errors and a genuine HTTP 404 for a missing URL. Both watch pages were fetched independently to verify the video-first HTML, four chapter links, actual 24-second duration and omission of short-video key-moment markup. IndexNow accepted the current 15-URL notification with HTTP 200; that receipt is not proof of indexing. Both static upload ZIPs now contain 94 files, match current dist byte-for-byte and pass CRC checks.
