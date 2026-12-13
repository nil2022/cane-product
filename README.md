# Cane. — Sweet by Nature

Cane. is a product website for fresh sugarcane juice. Its main experience is a scroll driven visual story that follows sugarcane through the press, the pour, the bottle, and the first sip. A product section follows the story before the contact form. Original Cane. has an introductory price of ₹49 per 200 ml. Lime Twist and Ginger Kick are marked as launching shortly.

This repository is the local Next.js version of the **Cane. Freshly Pressed** ChatGPT Site.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). For a production build, run `npm run build` and then `npm start`.

## Tech stack

| Part | Technology | Use |
| --- | --- | --- |
| App | Next.js 15 App Router, React 19 | Page rendering and the contact API |
| Styling | CSS | Responsive layout, typography, chapter overlays, and contact section |
| Animation | GSAP and ScrollTrigger | Map scrolling to the story timeline and animate text and overlays |
| Visual sequence | HTML Canvas 2D, WebP frames | Draw the sugarcane and bottle sequence as the visitor scrolls |
| Contact storage | Next.js Node.js route, Neon serverless PostgreSQL driver | Save enquiries in PostgreSQL |

GSAP and ScrollTrigger are included as files in `public/`. They are loaded in order by `app/story-scripts.jsx` after React mounts the page.

## How the animation works

`public/story.js` creates a GSAP timeline linked to ScrollTrigger. Scroll position selects a frame of the product film and controls the chapter text, shading, and bottle price reveal. The scene is drawn on a `<canvas>` so it can track the current frame in either scroll direction.

The product listing has its own ScrollTrigger reveal as its heading and cards enter the viewport. The “Our juice” menu button scrolls directly to this section.

Frames are packed into `public/sequence.bin` and `public/garden.bin`. The script reads the relevant byte range, decodes it with `createImageBitmap()`, and keeps a small nearby frame cache. `public/frames/5.webp` provides the first visible frame while the sequence loads. The canvas adjusts to screen size through `ResizeObserver`, with crop handling for portrait screens.

Wheel and touch input add momentum to the story navigation. Chapter buttons jump to specific points, and the replay button returns to the beginning. The script checks the visitor's reduced motion preference when choosing scroll behavior.

## Project files

- `app/index.html` contains the original page markup used by `app/page.jsx`.
- `app/layout.jsx` provides page metadata and the stylesheet.
- `app/story-scripts.jsx` loads the animation scripts after hydration.
- `public/story.js` contains canvas rendering, the animation timeline, navigation, and form behavior.
- `public/style.css` contains the responsive design.
- `app/api/contact/route.js` validates and saves enquiries in PostgreSQL.
- `db/001_create_enquiries.sql` creates the contact enquiry table and lookup index.
- `db/002_contact_rate_limit.sql` adds the sliding window limit and database function.

## PostgreSQL setup for the contact form

1. Connect a PostgreSQL database to the Vercel project. The API reads the pooled `DATABASE_URL` variable, or `POSTGRES_URL` when `DATABASE_URL` is absent. The other database variables listed by Vercel are not needed by this API.
2. Run `npm run db:migrate` with database credentials available. This applies `db/001_create_enquiries.sql` and `db/002_contact_rate_limit.sql` safely on repeat runs.
3. For local development, copy `.env.example` to `.env.local` and set `DATABASE_URL` to a valid connection URL. Keep the real URL out of Git.
4. Deploy the Next.js project after its database environment variables are available. Set `SITE_URL` to the deployed Next.js URL for correct canonical and social links.

The server validates the form data and uses a parameterized SQL query. The database atomically limits accepted enquiries to 3 per email in a rolling hour and 5 per IP in a rolling 10 minutes on Vercel. IP addresses are stored only as hashes in the rate limit table. A limited request gets HTTP 429 with a `Retry-After` header, and the form shows the approximate wait. A filled hidden honeypot field gets a generic success response without saving an enquiry. Contact details are not exposed through a public read endpoint. If the database is unavailable or the migration has not been run, the form reports a save failure rather than claiming success.

Run `npm run check:contact` to verify saving, both limits, and honeypot behavior against the configured database. It uses temporary enquiries and removes them afterward.
