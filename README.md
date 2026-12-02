# NorthStar Web Studio — Frontend

Simple, fast business website built with plain HTML5, CSS3, and vanilla JavaScript.

## Run Locally

```bash
cd frontend
npm install
npm run dev
```

Also start the backend server in another terminal (`cd ../backend && npm run dev`) so the contact form can talk to the API on `http://localhost:5001`.

---

## How the Contact Form Works (Frontend → Backend)

1. **User fills the form (`index.html`):**
   - Fields: `name` (required), `email` (required), `phone` (optional), `message` (required, max 2000 characters), plus a hidden `website` honeypot field to catch bots.
2. **Client-side validation & request (`js/script.js` + `js/config.js`):**
   - `js/script.js` checks every field before sending and shows inline errors if anything is invalid.
   - `js/config.js` sets `API_BASE_URL`:
     - Uses `http://localhost:5001` when running the separate frontend dev server (`npm run dev`).
     - Uses `''` (same origin) when served directly by Express (`http://localhost:5001`) or in production.
   - Sends a JSON `POST` request using `fetch()` to:
     ```text
     POST /api/contact
     ```
   - Disables the submit button (`Sending Request...`), shows the server's success/error message, and resets the form on success.
3. **Backend API & database (`backend/`):**
   - **Rate limiter (`middleware/rateLimiter.js`):** Allows max 10 requests per 15 minutes per IP.
   - **Controller (`controllers/contactController.js`):** Blocks requests if the hidden `website` honeypot field is filled, strips HTML tags, validates inputs, and saves the lead.
   - **Database (`models/Contact.js`):** Stores `{ name, email, phone, message, status, source, createdAt, updatedAt }` in MongoDB (`northstar_web_studio.contacts`).
   - **Response:** Returns `201 Created` JSON `{ success: true, message, data: { id, status, createdAt } }` (or `400` / `500` on error).
   - **Admin APIs (require `x-admin-key` header):**
     - `GET /api/contact` — lists saved submissions (supports `?status=new|contacted|archived&limit=50`).
     - `PATCH /api/contact/:id` — updates lead status.

---

## How SEO Is Working

All SEO is baked directly into static HTML so search engines read everything immediately:

- **Title & Meta Description (`index.html`):**
  - `<title>` (58 chars) starts with the main keyword `Web Design Company in Delhi`.
  - `<meta name="description">` (155 chars) includes the keyword and a clear call to action.
- **Clean Heading Structure:**
  - Exactly one `<h1>` in the Hero section containing the main keyword, followed by `<h2>` for sections and `<h3>` for cards (no skipped heading levels).
- **Semantic HTML:** Uses `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, and `<footer>` with `lang="en"` and mobile `viewport`.
- **Structured Data & Social Tags:**
  - JSON-LD (`LocalBusiness` + `ProfessionalService`) gives Google your Delhi address, phone, email, hours, and service area.
  - Open Graph (`og:*`) and Twitter Card (`twitter:*`) tags format link previews when shared.
- **Speed & Images:**
  - Zero framework bloat, deferred JS (`defer`), explicit `width` & `height` on images (prevents layout shift), `fetchpriority="high"` on `hero.jpg`, and `loading="lazy"` on below-the-fold images with descriptive filenames and `alt` text.
- **Crawlability (`robots.txt` & `sitemap.xml`):**
  - `robots.txt` allows search engines (`Allow: /`) and links to `sitemap.xml`.
  - `<link rel="canonical">` and `sitemap.xml` point search engines to your main homepage URL (update `https://www.northstarweb.in` to your live domain before deploying).
