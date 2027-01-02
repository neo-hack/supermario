# recent.design Reference

Filters are URL parameters on the feed path: `?category=<slug>&tag=<slug>&sort=recent|staff|popular`. Use at most one category and one tag per request. Names are shown in the site's filter row; slugs are the lowercase name with hyphens.

## Feeds

| Feed | Path | Use |
| --- | --- | --- |
| Design | `/` | Interface, interaction, branding, illustration, poster, motion graphics |
| Websites | `/websites` | Full site look, landing pages, scroll behavior |
| App Screenshots | `/app-store-screenshots` | App UI, onboarding, paywalls, store screenshots |
| App Icons | `/app-icons` | Icon direction and craft |
| OG Images | `/og-images` | Social share cards |
| Launch Videos | `/launch-videos` | Product films, trailers, launch motion |
| Tools | `/tools` | Design tools, not visual references |
| Skills | `/skills` | Agent and design skills, not visual references |

## Categories by feed

**Design:** `web`, `interface`, `branding`, `motion`, `illustration`, `posters`, `print`

**Websites:** `ai`, `agency`, `portfolio`, `saas`, `ecommerce`, `startup`, `product`, `technology`, `finance`, `food-drink`, `music`, `art`, `photography`, `architecture`, `health`, `education`, `entertainment`, `web3`, `crypto`, `editorial`, `personal`

**App Screenshots:** `business`, `developer-tools`, `education`, `finance`, `games`, `graphics-design`, `health-fitness`, `lifestyle`, `music`, `photo-video`, `productivity`, `social-networking`, `travel`, `utilities`

**App Icons:** `books`, `business`, `developer-tools`, `education`, `entertainment`, `finance`, `food-drink`, `games`, `graphics-design`, `health-fitness`, `kids`, `lifestyle`, `music`, `photo-video`, `productivity`, `shopping`, `social-networking`, `sports`, `travel`, `utilities`, `weather`

**OG Images:** `ai`, `agency`, `portfolio`, `saas`, `ecommerce`, `product`, `technology`, `finance`, `music`, `art`, `education`, `community`

**Launch Videos:** `ai`, `developer`, `design`, `productivity`, `consumer`, `hardware`

## Design tags

### Style

`3d`, `3d-illustration`, `abstract`, `animation`, `big-background-image`, `black-and-white`, `clean`, `colourful`, `dark`, `editorial`, `experimental`, `geometric`, `glassmorphism`, `grid`, `high-contrast`, `illustrative`, `interactive`, `large-type`, `light`, `long-scrolling`, `minimal`, `organic`, `playful`, `retro`, `soft-ui`, `textured`, `typographic`, `vintage`

### Color

`black-white`, `dark`, `earthy`, `gradient`, `light`, `monochrome`, `muted`, `neon`, `pastel`, `vibrant`

### Interaction and motion

`carousel`, `cursor-effect`, `drag-and-drop`, `hover-effect`, `kinetic-type`, `loading-animation`, `microinteraction`, `page-transition`, `scroll-animation`, `scrolling-animation`, `transitions`

### Audience and type

`ai`, `consumer`, `design`, `developer`, `hardware`, `portfolio`, `showcase`, `startup`

### Website technology

Useful when the brief names a stack or effect: `next-js`, `nuxt-js`, `react`, `react-router`, `vue-js`, `gsap`, `motion`, `three-js`, `lenis`, `framer-sites`, `lottie`, `tailwind-css`, `webflow`, `pwa`.

The item page lists the exact tags for that work. Read them there instead of guessing when a brief uses an unlisted term.

## Item URLs and media

- Item pages use `/i/<id>-<slug>`; the short `/i/<slug>` returns 404.
- Item HTML lists media under `https://cdn.recent.design/items/<id>/...`.
- Design posts: `<slide>/poster/<size>.webp` and `<slide>/<WxH>.mp4`; pick the largest poster (`675`, `960`, or `1200`).
- Websites: `website/recording/poster/1280.webp` and `website/recording/<size>.mp4`.
- App icons: `app-store/icon/1024.webp`. Screenshots: `app-store/screenshots/<n>/poster/<size>.webp` and `.mp4` for animated ones.
- Multi-slide posts use `/0/`, `/1/`, … folders.

## Sorting

- `recent` — newest work, including unproven pieces
- `staff` — curated picks, the best starting point for quality
- `popular` — engagement signal, useful for proven patterns
