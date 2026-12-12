# Media sources and licences

No Magnific tools or paid stock were used.

## Free stock footage

1. **Mountainous area in the Alps**, Mixkit item 4132.
   - Item: https://mixkit.co/free-stock-video/mountainous-area-in-the-alps-4132/
   - Downloaded rendition: https://assets.mixkit.co/videos/4132/4132-720.mp4
   - Website use: `dist/assets/videos/alps-landscape.mp4`, hero TV scenery.
2. **Fog on the heights of the snowy mountains**, Mixkit item 4396.
   - Item: https://mixkit.co/free-stock-video/fog-on-the-heights-of-the-snowy-mountains-4396/
   - Downloaded rendition: https://assets.mixkit.co/videos/4396/4396-720.mp4
   - Website use: `dist/assets/videos/snowy-mountains.mp4`, experience section scenery.

Both item pages explicitly identify the **Mixkit Stock Video Free License** and permit commercial and personal use. Licence reference: https://mixkit.co/license/. Verified 8 December 2026. Both clips are trimmed to 10 seconds, muted and compressed for web delivery. Poster frames are extracted from these clips. The footage illustrates a viewing atmosphere; it is not proof of available channels or a demonstration of the service's playback resolution. No affiliation with Mixkit or the creator is implied.

## Original information guides

`choose-your-package.mp4` and `before-you-order.mp4` are original motion graphics rendered locally from `scripts/render-guides.py`. They contain this project's prices, text and geometric shapes. They are not stock downloads or AI video generations. No audio or third-party branding is used. Scripts, English captions and transcripts are included.

## Other assets

- Landscape photos retained from the initial website: Unsplash IDs `photo-1464822759023-fed622ff2c3b` and `photo-1500530855697-b586d89ba3ee`.
- Website favicon, share image and guide posters: created for this project.
- Fonts: Google Fonts DM Sans and Manrope on the website; Windows Segoe UI used to render the information guides.
- Original CSS template: https://github.com/uisual/freebies, MIT; licence retained.


## Cinema movie artwork (8 December 2026)

Actual film posters downloaded from TMDB's image CDN; no AI recreations or stock stand-ins. Artwork remains copyrighted by its respective film rights holders. This is a movie inspiration showcase; inclusion does not assert subscription availability.

| Local file | Source |
| --- | --- |
| dune.jpg | https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg |
| interstellar.jpg | https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg |
| barbie.jpg | https://image.tmdb.org/t/p/w500/iuFNMS8U5cb6xfzi51Dbkovj7vM.jpg |
| oppenheimer.jpg | https://image.tmdb.org/t/p/w500/ptpr0kGAckfQkJeJIt8st5dglvd.jpg |
| inception.jpg | https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg |
| batman.jpg | https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg |
| spiderverse.jpg | https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg |
| avatar.jpg | https://image.tmdb.org/t/p/w500/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg |
| interstellar-wide.jpg | https://image.tmdb.org/t/p/w1280/xJHokMbljvjADYdit5fK5VQsXEG.jpg |
| inception-wide.jpg | https://image.tmdb.org/t/p/w1280/s3TBrRGB1iav7gFOCNx3H31MoES.jpg |

Reference recording reviewed at 10 frames per second (one frame every 0.1 seconds). The cinema block now uses a 3D poster deck with angled side cards, animated selection transitions, pause/resume, an automatically rotating featured title, title-specific WhatsApp enquiries, and a compact collection shelf. Reduced-motion settings disable automatic motion.


## Football emblem (9 December 2026)

`assets/football-emblem.svg` is original code-drawn artwork: a football, pitch and shield in the QuickTV lime palette. It does not use a club or competition logo.


## League logos (9 December 2026)

Actual identification artwork; respective league/UEFA trademarks are retained.
- Premier League: https://en.wikipedia.org/wiki/File:Premier_League_Logo.svg — original SVG https://upload.wikimedia.org/wikipedia/en/f/f2/Premier_League_Logo.svg
- UEFA Champions League starball: https://commons.wikimedia.org/wiki/File:UEFA_Champions_League_logo_no_text.svg — original SVG https://upload.wikimedia.org/wikipedia/commons/d/d1/UEFA_Champions_League_logo_no_text.svg


## 360-degree movie ring and particles (9 December 2026)

Adapted the owner's standalone `C:/Users/Hp/Downloads/Technoai/hardware-ring-sample/index.html` twisted-band geometry and pointer-reactive dot field into the QuickTV cinema section. The original TechnoAI sample remains unchanged. The movie ring uses local actual film posters, a navy background, lime edges and lime orbiting dots. The eight titles repeat around sixteen slots to keep the band open while preserving portrait poster proportions.

Three.js is served locally from `assets/vendor/three.module.js`; its MIT license is retained as `assets/vendor/THREE-LICENSE.txt`. No runtime CDN dependency. The ring loads only near the cinema section and stops rendering offscreen or in a hidden tab. Pause/resume and reduced-motion settings are supported; DOM poster controls remain available when WebGL is unavailable.


## Logo-first sharing image

`assets/quicktv-share-v2.png` (1200 x 630) is original QuickTV brand artwork. The established play icon and wordmark are centred within a square-safe area for WhatsApp previews. Regenerate with `npm run render:share`. All eight pages use this versioned image URL in Open Graph and Twitter metadata.


## Favicon set and background optimization (12 December 2026)

The ICO, PNG and Apple/Android icons reuse the original QuickTV play-mark, generated by `scripts/render-icons.py`. `mountains.webp` is a format-optimized copy of the existing local `mountains.jpg`, with the original source/rights unchanged. No new stock or generated movie artwork was introduced.
