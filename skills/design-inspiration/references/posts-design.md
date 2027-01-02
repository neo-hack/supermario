# posts.design Reference

A hand-picked gallery of real social posts from brands and their designers: launch posts, feature updates, carousels, launch videos, OG images, and X headers. Every reference names its posting account and represented brand separately. Updated daily.

Official agent guide: <https://posts.design/llms.txt>. Read it when you need MCP tools or full API details.

## Access

- Public, no account: gallery pages, search, item pages and `.md` versions, the first page of search (24 results) and gallery APIs.
- Signed out, `offset` or `cursor` past the first page returns `403`. Do not work around it.
- The full API (`/api/v1/search`, `/api/v1/posts`, keys) returns `401` without an API key. Use the public preview endpoints instead.
- If the host already has posts.design MCP connected, prefer it for deeper access: `search_references`, `get_reference`, `get_video_scenes`, `get_video_breakdown`, `get_scene_frames`. Never sign up, request keys in chat, or handle OAuth for the user; tell them what a free account or MCP unlocks and let them decide.

## Keyword search

```text
GET https://posts.design/api/post-search?q=<words>&sort=relevance|recent
```

Returns JSON with `items`, `total`, `access`, `clips`, and `interpretation`.

- `q`: words or phrase, such as `map`, `carousel`, `launch video`.
- `sort`: `relevance` (default) or `recent`.
- Each item carries `slug`, `title`, `format` (`single-image`, `multi-image`, `video-cover`, …), `visualStyle`, `postCategories`, `intent`, `primaryPattern`, `authorName`, `brandName`, `image.thumbSrc`, and `tiles` for carousels.
- Signed out: first 24 results only.
- Human search page: `https://posts.design/search?q=<words>`. It also lists matching clips with timestamps from launch videos.

```bash
curl -sS 'https://posts.design/api/post-search?q=map&sort=relevance' \
  | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d["total"], "matches"); [print(i["slug"], "|", i["title"], "|", i["format"], "|", i["brandName"]) for i in d["items"][:12]]'
```

## Galleries

Every public page has a Markdown version: add `.md` to the path, or send `Accept: text/markdown`. The Markdown shows the same first page a signed-out visitor sees.

| Gallery | Path |
| --- | --- |
| Recent posts | `/` |
| Top by recorded views | `/top` |
| Launch videos (filter by subject or length in the browser) | `/launches` |
| Most-viewed launch videos of 2026 | `/launches/best-2026` |
| Carousels slide by slide | `/carousels` |
| OG images | `/opengraph` |
| X headers | `/headers` |
| Live-action brand videos | `/live-action` |
| Brand photography | `/photography` |
| Brands | `/brands` |
| Categories by purpose | `/categories` |
| Subjects | `/subjects` |
| Trends and teardowns | `/trends` |
| Motion glossary | `/glossary` |
| Blog and data studies | `/blog` |

Gallery API: `GET https://posts.design/api/gallery/v2?path=/` accepts `/`, `/top`, `/categories/{category}`, `/subjects/{subject}`, `/trends`, `/carousels`. Signed out it serves the first page only.

### Categories

`launch`, `award`, `update`, `feature`, `deal`, `branding` (rebrand), `teaser`, `free-resources`, `content`, `contest`, `integration`, `poster`, `open-source`, `mcp`, `celebration`, `reward`, `milestone`, `redesign`, `ad`, `event`, `hiring`, `funding`, `charts`, `partnership`, `meme`

Use `/categories/{slug}`. `/categories/{slug}?subject=<subject>` filters by subject in HTML only (`.md` does not combine with `subject`).

### Subjects

`ai`, `crypto`, `finance`, `developer-tools`, `design`, `productivity`, `payments`, `hardware`, `video-creation`, `security`, `social-media`, `ai-video`, `gaming`, `cars`, `marketplaces`, `entertainment`, `legal`, `commerce`, `merch`, `health`, `military`, `robotics`, `space`, `fashion`

Use `/subjects/{slug}` or `?subject=<slug>` on category pages.

## Item pages

Open `https://posts.design/{slug}.md` (or the HTML page). The Markdown gives:

- caption and title
- kind (`post`), media type (video, image, images)
- posting account and handle, represented brand (when distinct)
- account link, original source link (usually an X post)
- categories, subjects, source publish date, captured date, recorded views
- full-size image URLs and dimensions, or the video poster
- for launch videos: named clips with timestamps and editing notes ("In the video" / "For your edit")
- for carousels: every tile as a separate image

The `slug` is the URL path; item pages are `https://posts.design/<slug>`.

## Media

### Images and carousels

The `.md` page lists full-size images:

```text
https://posts.design/images/posts/...webp
```

Download and view them. Carousels have `...-tile-1.webp`, `...-tile-2.webp`, and so on; inspect every tile that matters. Search JSON thumbnails are smaller and are useful only for shortlisting.

### Video

The `.md` page carries only the poster. The reference page HTML embeds the post's own video in JSON-LD under `contentUrl` (usually a `-detail.mp4`). Other `.mp4` URLs in the HTML belong to recommended posts, so match `contentUrl`, not the first `.mp4`.

```bash
curl -sS 'https://posts.design/{slug}' \
  | grep -oE '"contentUrl":"[^"]+"' | head -1
```

Download the URL, then extract frames with `ffmpeg`:

```bash
ffmpeg -y -i clip.mp4 -vf "fps=1/2" frame-%02d.jpg
```

For launch videos, use timestamps from the page's Clips list to seek to a named moment:

```bash
ffmpeg -ss 18 -i clip.mp4 -frames:v 1 still.jpg
```

### OG images and X headers

- OG images: `/opengraph.md` and individual pages; usually 1200×630.
- X headers: `/headers.md` for the preview, `/headers/x/{brand}.md` for one brand; images are around 1500×500 shown in X's 5:2 header frame.

## Attribution

Keep creator and brand distinct: the posting account is not always the represented brand, and the designer may differ from both. Cite the posting account, the represented brand, and the original source link. Study references, do not copy brand marks or artwork. See <https://posts.design/terms>.
