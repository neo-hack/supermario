---
name: design-inspiration
description: "Find and analyze real design references on recent.design and posts.design for a product, page, launch post, brand, icon, or motion task. Use when asked for design inspiration, references, examples, moodboards, or launch and social post references, or to browse recent.design or posts.design. Inspect the actual work and return concrete design moves, not a link dump."
disable-model-invocation: true
---

# Design Inspiration

Find work on recent.design and posts.design that answers a specific design question, look at it, and report what to borrow. Both are curated galleries, not pattern libraries.

A pick is only useful once you have seen it and can say what to take from it.

## Choose the source

| Source | What it holds | Strongest for |
| --- | --- | --- |
| [recent.design](https://recent.design/) | Curated visual design feed: interfaces, websites, branding, motion, illustration, posters, app icons, screenshots, OG images, launch videos | Product UI, visual craft, web and motion references, icons and app store screenshots |
| [posts.design](https://posts.design/) | Real social posts from brands and designers: launches, feature updates, carousels, launch videos, OG images, X headers, with keyword search | Launch and announcement posts, social and carousel design, brand posting style, launch video structure |

Use one source when the brief names it. Otherwise recent.design is the default for product and visual work; posts.design is the default for launch, social, and marketing posts. When both fit — for example, launching a map feature — search both and label each pick by source.

- recent.design filters and tags: [recent.design reference](references/recent-design.md)
- posts.design search, galleries, and media: [posts.design reference](references/posts-design.md)

## Frame the brief

Write one line before browsing: the surface, who it serves, the feeling or problem, and any constraint. Infer it from the user's request, the current task, and the project's `PRODUCT.md` or `DESIGN.md`. Do not ask a style questionnaire. If the request has no subject at all, pull staff picks or top posts from the most likely source and offer three directions.

If the user asks for trends, recency matters. If they ask what works, start with curated picks. If they ask for a proven pattern, popularity is a signal, not proof of quality.

## Search recent.design

Recent has no keyword search. Use the feed's taxonomy through URL parameters and combine at most one category with one tag:

- `sort=recent` (default), `staff`, or `popular`
- `category=<category-slug>`
- `tag=<tag-slug>` — one tag per request; repeat passes for another tag

```text
https://recent.design/?category=interface&tag=dark&sort=staff
https://recent.design/websites?category=portfolio&tag=minimal&sort=popular
https://recent.design/app-icons?category=finance
```

Pick the category and tag that best match the brief, then make two or three passes: the narrow match, an adjacent tag or the unfiltered feed, and another sort order. Sponsored `/go/...` links are ads, not references.

When the host has web search, `site:recent.design <keywords>` supplements filters for subjects without a matching category or tag, such as "map" or "onboarding". Use the full `/i/<id>-<slug>` link from the result; the short slug alone returns 404.

Listings are client-rendered pages with the links in the HTML. When a fetch tool returns no links, use the shell:

```bash
curl -sL 'https://recent.design/?category=interface&tag=dark&sort=staff' \
  | grep -oE '/i/[a-z0-9]+-[a-z0-9-]+' | awk '!seen[$0]++'
```

Open each shortlisted item page for the title, description, creator and source link, category, style/color/type/interaction tags, and media URLs. The title and description are not enough to judge the work.

## Search posts.design

Posts.design has keyword search, Markdown pages, and JSON. The public preview needs no account.

```bash
curl -sS 'https://posts.design/api/post-search?q=map&sort=relevance' \
  | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d["total"], "matches"); [print(i["slug"], "|", i["title"], "|", i["format"], "|", i["brandName"]) for i in d["items"][:12]]'
```

- `q` takes words or phrases; `sort` is `relevance` (default) or `recent`. Signed out, the API serves the first 24 results; later offsets need a free account. Do not try to bypass the limit.
- The gallery pages are also browsable: `/` recent, `/top`, `/launches`, `/launches/best-2026`, `/carousels`, `/opengraph`, `/headers`, `/brands`, `/categories`, `/subjects`, `/trends`. Add `.md` to any page URL for Markdown.
- `/search?q=<words>` is the human search page. It also shows matching clips and moments from launch videos, which is useful when the idea is a specific visual technique.
- Open `https://posts.design/{slug}.md` for the caption, kind and media type, posting account, represented brand, categories and subjects, dates, recorded views, original source, and curated stills. Launch video pages also carry named clips with timestamps and editing notes. Read the page before shortlisting.

posts.design limits what a signed-out visitor sees to the first page. If the host already has posts.design MCP tools connected, use them for deeper access (`search_references`, `get_reference`, video scenes and breakdowns). Never create an account, request credentials in chat, or handle sign-in yourself; if a result needs a free account, tell the user what it unlocks and let them decide.

## Look at the work

Download media to a scratch directory such as `$(mktemp -d)` and view it with an image-capable tool. Leave files in the project only when the user asked for a saved board.

**recent.design.** Item HTML lists media under `https://cdn.recent.design/items/<id>/...`:

```bash
curl -sL 'https://recent.design/i/<slug>' \
  | grep -oE 'https://cdn\.recent\.design/items/[^"\\ ]+' | sort -u
```

Take the largest image, not a fixed size: design posts may top out at `675.webp` or `960.webp`; websites use `website/recording/poster/1280.webp`; icons use `app-store/icon/1024.webp`; screenshots use `app-store/screenshots/<n>/poster/<size>.webp`. Multi-slide posts have `/0/`, `/1/`, … folders; inspect every slide that matters.

```bash
curl -sL 'https://recent.design/i/<slug>' \
  | grep -oE 'https://cdn\.recent\.design/items/[^"\\ ]+\.webp' \
  | grep -E '/(poster|icon|screenshots)/[0-9]+\.webp$' \
  | awk -F/ '{print $NF"\t"$0}' | sort -n | tail -1 | cut -f2-
```

**posts.design.** The `.md` page lists full-size images as `https://posts.design/images/...webp`; carousels list every tile. For videos, the `.md` page carries only the poster. The reference page's JSON-LD has the video file under `contentUrl`; other `.mp4` files on the page belong to recommended posts, so do not grep for the first `.mp4`.

```bash
curl -sS 'https://posts.design/{slug}' \
  | grep -oE '"contentUrl":"[^"]+"' | head -1
```

**Motion.** For video posts on either source, download the MP4 and extract frames when motion or interaction is the point: `ffmpeg -y -i clip.mp4 -vf "fps=1/2" frame-%02d.jpg`, then view the frames. Launch video `.md` pages list clip timestamps; seek to those moments with `ffmpeg -ss <seconds> -i clip.mp4 -frames:v 1 still.jpg`. If `ffmpeg` is unavailable, open the reference page in a browser or fall back to the poster and say motion was not inspected. When the item's source link is the work itself and the host has a browser, open it for live behavior that stills cannot show.

## Extract design moves

For each finalist, observe the one to three things that answer the brief. Choose from what the work actually shows:

- hierarchy and composition
- type scale, pairing, and copy density
- color, contrast, material, and texture
- imagery, illustration, or icon style
- motion, interaction, and feedback
- for posts: the format, how the visual pairs with the caption, and the opening or end card
- the central idea that makes the piece memorable

Then write three things: what the piece does, why it fits this brief, and how to apply the mechanism to the user's surface. Name a concrete move — "the live map is the seat picker, so the grid stays a quiet secondary control" — not "clean and modern". If a strong reference does not translate to the product, say what to leave out.

Borrow the mechanism, not the signature. Do not propose copying a creator's logo, illustration, brand identity, or near-identical layout. Combine moves from more than one reference into a direction that fits the product's own character, and credit every source.

## Return a direction

Lead with a recommended direction: one short paragraph that combines two or three references and names the specific moves for this surface. Then list the picks. Match the user's language.

```markdown
## Direction: <name>
<What to make and how the references combine, in two or three sentences.>

### 1. <Title> — <Creator or posting account / brand>
[Reference](<item or post URL>) · <source / feed or format / tags>
<poster or extracted frame, stored locally or embedded when the host shows images>

- **Take:** <the mechanism the work uses>
- **Apply:** <how to use it here>
- **Leave:** <what not to carry over, when needed>
```

For posts.design, keep the posting account and the represented brand distinct and link the original source. For recent.design, name the creator and link the item page. Close with the first concrete next step, such as which direction to prototype. Do not edit product code unless asked.

## When a board is requested

If the user asks for a moodboard, reference board, or saved output, keep the finalists' posters or frames next to a short `moodboard.html` grid: image, title, creator or brand, source link, source label, and one-line takeaway. Use relative image paths and no build step. Show it when the host can preview HTML, otherwise give the file path and the summary in the reply.
