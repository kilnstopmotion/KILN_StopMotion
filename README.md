# KILN StopMotion Website

Official GitHub Pages site for **KILN StopMotion**, developed by **KILN** (formerly KILN Motion).

## Pages
- `index.html` — homepage
- `download.html` — dedicated KILN StopMotion download page
- `product.html` — product / workflow overview
- `features.html` — eight interactive feature demonstrations
- `developer.html` — KILN and developer page
- `styles.css` — shared visual system
- `app.js` — VI/EN language switch, release data and hidden Buy Me a Coffee flag
- `motion.css`, `js/motion/` — optional cinematic scroll layer for the homepage, product and developer pages

## Motion and accessibility

`site-redesign.css` and `site-redesign.js` provide the new shared look and depth effects. The existing workflow and media interactions remain available. Scrolling uses the browser's native behavior. Motion has a reduced-motion fallback and product videos still require a viewer action. The 1.5s muted logo intro plays once per tab on the first ordinary homepage visit. Phones load the 9:16 edit; desktop loads the original 16:9 web cut. Skip or Escape goes straight to the page. Reduced motion, data saver, hash links and history restores bypass playback.

For local review, serve the repository root with an HTTP server and check all seven pages on desktop and mobile. Also check VI/EN, keyboard navigation, current and archive download links, and reduced motion. GSAP continues to be optional for the pre-existing effects.

## Updating releases
Edit the `RELEASES` array in `app.js`.
Each entry supports version, date (`YYYY-MM-DD`), Installer URL, Portable URL, file sizes and bilingual release notes.

## Buy me a coffee
The section is already in the source but hidden. It is controlled by:

`SITE_CONFIG.coffeeEnabled = false`

Change it to `true` only when the section is ready to be public.

## Images / logo
Current logo, app screenshots and profile imagery are intentional placeholders so they can be replaced with official assets later.

## Deployment
GitHub Pages deploys from the `main` branch at the repository root.

### Download background video

The dedicated download.html page shows the product name, one download action and the Windows/version line. Release data comes from RELEASES in app.js; the HTML also includes a working fallback link for visitors without JavaScript. Keep that fallback link and version in sync when updating a release.

Until a clip is supplied, the background uses the existing product-frame-4.webp screenshot. To replace it, upload a compressed MP4 (H.264) or WebM under assets/videos/ and set data-video-src on .download-film in download.html to its relative URL (for example assets/videos/download-loop.mp4). Leave it empty to avoid any video requests. Adjust object-position in download.css to suit the clip.

The clip loops silently with a play/pause control, pauses in a background tab, and retains the image if media fails. Reduced-motion visitors see the still image until they choose to play. The final uploaded clip still needs visual and playback verification. All Download links lead to download.html; the old index.html#download address redirects there too.

## Interactive feature lab

`features.html` provides in-browser educational simulations; it never requests physical camera access. Keep the existing public pages, translations, screenshots, download links and release history intact. The site uses native scrolling and observes reduced-motion preferences.


## Frame Lab v2
- The homepage Studio uses a scroll-linked 3D inspection of actual app screens; native wheel, touch and keyboard scrolling are never intercepted.
- The Lạc excerpt uses 48 consecutive source stills at 12 fps. A locally served WebP atlas maps scroll position to the exact frame in either direction; reduced motion keeps manual access.
- The Shot Planner estimates frames and poses in-browser. The latest verified installers are represented separately from unavailable platforms.
