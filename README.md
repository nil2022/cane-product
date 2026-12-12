# Cane. — Sweet by Nature

Cane. is a product website for fresh sugarcane juice. Its main experience is a scroll driven visual story that follows sugarcane through the press, the pour, the bottle, and the first sip. The page presents an introductory price of ₹60 and includes a contact form for product questions, bulk orders, café stocking, events, and feedback.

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
| Contact storage | Next.js Node.js route, JSON Lines file | Save local enquiries in `data/enquiries.jsonl` |

GSAP and ScrollTrigger are included as files in `public/`. They are loaded in order by `app/story-scripts.jsx` after React mounts the page.

## How the animation works

`public/story.js` creates a GSAP timeline linked to ScrollTrigger. Scroll position selects a frame of the product film and controls the chapter text, shading, and bottle price reveal. The scene is drawn on a `<canvas>` so it can track the current frame in either scroll direction.

Frames are packed into `public/sequence.bin` and `public/garden.bin`. The script reads the relevant byte range, decodes it with `createImageBitmap()`, and keeps a small nearby frame cache. `public/frames/5.webp` provides the first visible frame while the sequence loads. The canvas adjusts to screen size through `ResizeObserver`, with crop handling for portrait screens.

Wheel and touch input add momentum to the story navigation. Chapter buttons jump to specific points, and the replay button returns to the beginning. The script checks the visitor's reduced motion preference when choosing scroll behavior.

## Project files

- `app/index.html` contains the original page markup used by `app/page.jsx`.
- `app/layout.jsx` provides page metadata and the stylesheet.
- `app/story-scripts.jsx` loads the animation scripts after hydration.
- `public/story.js` contains canvas rendering, the animation timeline, navigation, and form behavior.
- `public/style.css` contains the responsive design.
- `app/api/contact/route.js` validates and saves enquiries locally.

## Contact form storage

The local API appends valid enquiries to `data/enquiries.jsonl`. That directory is ignored by Git. Duplicate submissions from the same email are limited for one minute within a running server process. A deployment needs persistent writable storage if enquiries must survive restarts or run across multiple server instances. The original ChatGPT Site uses its cloud database for enquiries.
