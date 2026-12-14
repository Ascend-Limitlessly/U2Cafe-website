# U2 Cafe — Scrollytelling Website

A static front end (HTML + CSS + vanilla JS). The motion runs on GSAP 3.12.5, ScrollTrigger and Lenis 1.1.13, all loaded from CDN.

```
index.html          the scrollytelling homepage
css/styles.css      all styles (colour tokens are at the top)
js/api.js           Django REST connection: set API_BASE_URL here
js/main.js          menu data, reviews, and all scroll animation
assets/             optimised images (WebP) and videos (MP4)
```

## Run it locally
```powershell
cd u2cafe
python -m http.server 5500
# open http://localhost:5500
```
Serve the folder from a local server. Opening the file directly may block the videos.

## Connect the Django backend (D:\feane-1.0.0\feane-backend)
1. In `js/api.js`, set `API_BASE_URL` to `http://127.0.0.1:8000` for local development, or your live API URL.
   While it is `''`, the forms run in **demo mode**: they show success and send nothing.
2. The page expects these endpoints:
   - `POST /api/bookings/` → `{ name, phone, email, date, time, guests, note }`
   - `POST /api/newsletter/` → `{ email }`
   Return `201` on success, or `400` with `{"field": ["message"]}`. The first error message is shown under the form.
3. `pip install django-cors-headers`, then add the site's origin to `CORS_ALLOWED_ORIGINS`.
4. These are public endpoints, so turn off session auth and CSRF on these two views (`authentication_classes = []`).

If your existing URL names are different, change the two paths at the bottom of `js/api.js`.

## Things to replace before launch
Search the project for `REPLACE`:
- Menu items, prices and tasting notes: the `MENU` array in `js/main.js`
- Reviews: the `REVIEWS` array in `js/main.js`. **Use real Google reviews only.**
- Signature drinks and their photos: the `#specials` section in `index.html`
- Address, phone and WhatsApp number (`wa.me/91XXXXXXXXXX`): the `#visit` section
- Map: the card links to Google Maps. On your own hosting you can swap it for a Google Maps `<iframe>` embed.
- Social links in the footer, and the JSON-LD address in `<head>`

## Re-encoding the hero video
Scroll-scrubbing needs every frame to be a keyframe:
```
ffmpeg -i source.mp4 -an -vf scale=1280:-2 -c:v libx264 -g 1 -crf 25 -preset veryfast -pix_fmt yuv420p -movflags +faststart assets/hero-espresso-scrub.mp4
ffmpeg -i source.mp4 -an -vf scale=1280:-2 -c:v libx264 -crf 24 -preset veryfast -pix_fmt yuv420p -movflags +faststart assets/hero-espresso-loop.mp4
```
Desktop uses the scrub file. Phones and reduced-motion users get the lighter looping file.

## Behaviour notes
- On screens of 900px and narrower, the horizontal chapters become a vertical stack, nothing is pinned, and the custom cursor and magnetic buttons are off.
- With `prefers-reduced-motion`, there is no smooth scroll, pinning or scrubbing, and the content is shown at rest.
- If the CDN scripts fail to load, the page still reads top to bottom without animation.
