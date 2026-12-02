<div align="center">

<img src="./images/header-banner.svg" alt="NorthStar Web Studio Animated Banner" width="100%" />

<br /><br />

<img src="./images/typing-tagline.svg" alt="Animated project highlights" />

<br /><br />

<img src="./images/tech-stack.svg" alt="HTML5, CSS3, JavaScript, Node.js, Express, MongoDB, SEO Ready" />

<br /><br />

<a href="https://github.com/Aman-kumar-git12/Assignment_seo_Backend">
  <img src="./images/backend-repo-badge.svg" alt="Backend Repository: Assignment_seo_Backend" />
</a>

</div>

---

## ⚙️ How the Website Works

The website has two simple flows:

### 🙋 User Flow

Any user can visit the website, fill out the contact form, and submit their details or message.

```text
User → Contact Form → API → Backend → Request Saved
```

- **Frontend Form:** Collects `Name`, `Email`, `Phone` (optional), and `Message` with instant client-side validation.
- **API Request:** Submits via `fetch()` as `POST /api/contact` without reloading the page.
- **Backend & Database:** Sanitizes input, blocks bots via a hidden honeypot field + rate limiting, and saves the request to MongoDB Atlas.

---

### 🔐 Admin Flow

There is no separate admin account. Any person with the **Admin Key** can access all submitted requests.

The Admin Key is stored in the backend `.env` file. The admin sends a `GET` request with the correct key, and the backend returns all submitted requests.

```text
Admin → GET Request + Admin Key → Backend → All Requests
```

> [!IMPORTANT]
> If the Admin Key is incorrect or missing, the backend responds with `401 Unauthorized` and the requests are not returned.

- Click **Get Request** in the navbar (or visit `/admin` / `/admin/requests`) and enter the `ADMIN_KEY` to view, search, and update lead statuses (`new`, `contacted`, `archived`).

---

### 🔄 Overall Flow

```text
User  → Contact Form      → Backend → Save Request
                                    ↓
Admin → GET + Admin Key   → Backend → View Requests
```

---

## 🔍 SEO

The website also has built-in SEO to help search engines like Google understand and discover the website.

### 🚀 SEO Flow

```text
Website
   ↓
SEO Metadata + Structured Data
   ↓
robots.txt + sitemap.xml
   ↓
Google Crawlers
   ↓
Google Index
   ↓
Google Search Results
```

### ✅ What is Included

| Feature | Purpose |
| :--- | :--- |
| 🏷️ **SEO-friendly page title & meta description** | Keyword-first title (`58` chars) and CTA description (`155` chars) |
| 🧱 **Proper `H1`, `H2`, and `H3` structure** | One `<h1>` with main keyword and clean heading hierarchy |
| 🔗 **Canonical URL** | Prevents duplicate-URL indexing issues |
| 📍 **Local SEO keywords** | Natural Delhi NCR business & service keywords |
| 🧩 **JSON-LD business structured data** | `LocalBusiness` / `ProfessionalService` schema for Google |
| 📣 **Open Graph & Twitter Card metadata** | Clean previews when shared on social media & messaging apps |
| 🖼️ **SEO-friendly image `alt` text** | Descriptive filenames, `alt` text, `width`/`height`, and `loading="lazy"` |
| 🤖 **`robots.txt`** | Guides search engine crawlers and links to the sitemap |
| 🗺️ **`sitemap.xml`** | Helps Google discover and index the site faster |

> [!TIP]
> After deployment, **Google Search Console** can be used to submit `sitemap.xml`, inspect your live URL, and check whether Google has crawled and indexed the website.

---

## ⚡ Quick Run Commands

```bash
# 1. Start Backend (with nodemon)
cd backend
npm install
npm run dev

# 2. Start Frontend (in a second terminal)
cd frontend
npm install
npm run dev
```


