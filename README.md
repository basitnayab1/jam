# QuickTV Pakage

A static UK TV-package website for https://quicktvpakage.uk/, with ten editable homepage blocks, five dedicated navigation pages, two original video guides, free stock scenery and SEO metadata.

## Run locally

- `npm start` — preview at http://127.0.0.1:4173.
- `npm run build` — assemble HTML, guide pages, schema, robots and sitemap from source.
- `npm run check` — verify JavaScript, metadata, headings, schema, assets and package prices.

No Node dependencies need to be installed. Deploy the complete contents of `dist/` to static hosting. Hosting/DNS and Search Console configuration are not included in a Git push.

## Vercel deployment

The root `vercel.json` selects the Other framework preset, runs `npm run build` and publishes only `dist/` as static files. Keep the Vercel Root Directory at the repository root. The local `server.cjs` is a preview server and is not needed in production. If an earlier deployment shows `FUNCTION_INVOCATION_FAILED`, deploy the commit containing this configuration; an old deployment will keep its original settings.

## Edit block by block

Each homepage section has its own file in `src/blocks/`. Dedicated page templates are in `src/pages/`, with their URLs and SEO metadata in `src/pages.json`. The order and SEO metadata are defined in `scripts/build.mjs`. Shared navigation/footer are in `src/shared/`. Run `npm run build` after editing source.

- `src/blocks/plans.html`: package copy and prices. Keep offer schema, video scripts and the comparison table consistent when changing prices.
- `src/videos.json`: video titles, descriptions, dates and full transcripts.
- `dist/style.css` and `dist/blocks.css`: theme and responsive layouts.
- `dist/app.js`: filters, mobile menu, WhatsApp links and scenery playback.
- `dist/assets/videos/`: committed MP4s, thumbnails and WebVTT captions.
- `SEO.md`: implemented checks, launch dependencies and next steps.
- `MEDIA-SOURCES.md`: footage sources and licences.

The four plans are £16/1 month 4K, £45/6 months 4K, £60/12 months 4K and £80/12 months 8K. WhatsApp orders go to +44 7754 271228. There is no payment-processing backend.

## Video assets

The two landscape clips are free Mixkit stock footage, trimmed and compressed for website use. No Magnific service or paid asset was used. The separate 24-second information guides are original locally rendered motion graphics, with captions and transcripts.

Generated media is already committed. To regenerate the information guides, use Python with Pillow and FFmpeg (`imageio-ffmpeg` is an optional fallback), then run `npm run render:videos`. This also refreshes guide captions/posters and the social preview. See `scripts/render-guides.py`.

## Template attribution

Started from https://github.com/uisual/freebies (MIT). The original template CSS is retained as `dist/template-base.css` and restyled by the custom CSS. Licence retained in `LICENSE` and `dist/LICENSE.txt`. Original example folders remain local and are excluded from the project tree. Service reference: https://www.quicktvpackages.co.uk/; its code, tracking, logos and customer claims are not reused.


## Navigation pages

- /tv-packages/
- /video-guides/
- /your-device/
- /how-it-works/
- /faqs/

These are distinct static pages with unique titles, descriptions, H1 headings, canonicals and breadcrumb schema. The sitemap contains eight pages including the homepage and two video-detail pages.


## Motion and header

Shared effects are in dist/motion.css and dist/motion.js. The header is sticky and includes reading progress and a back-to-top button. Cards use CSS perspective for mouse tilt and glow on desktop; the hero uses subtle parallax. Sections reveal as they enter the viewport. Touch screens do not use pointer tilt, and reduced-motion preferences disable the entrance/hover motion. Content remains visible when JavaScript is unavailable. No animation library or extra runtime dependency is required.


## Stacking scroll sections

On the homepage, comparison, device checks, viewing experience and ordering steps form a stack of panels. On screens at least 768px wide, sections pin while the following section slides over them; earlier panels gently scale and dim. Panel offsets are measured from actual content height so tall sections can scroll before pinning. On smaller screens or when reduced motion is requested, the sections use normal document flow. No wheel interception or scroll snapping is used.


## SEO and favicon maintenance

The site now builds 11 static HTML pages, including `/blog/` and two buying guides from `src/articles.json` and `src/articles/`. Production canonical URLs use `https://www.quicktvpakage.uk/`. Run `npm run render:icons` to regenerate the favicon files. Run `python scripts/audit-live.py ../seo-live-audit-2026-12-12.json` after deployment to check public pages and icons; see `SEO.md` for the scope and remaining Search Console work.
