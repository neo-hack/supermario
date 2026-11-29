---
name: make-icon
description: Use for mascot logos and app icons with an ambiguous style or a request for flat black-and-white mascots, retro CRT screens, minimalist symbols, tactile mascots, hand-drawn ink objects, translucent card layers, modular toy bricks, or skeuomorphic objects.
disable-model-invocation: true
---

# Make Icon

Choose one route. A local route uses its own reference directly. A delegated route uses exactly one downstream skill.

**DOWNSTREAM SKILLS:**

- `ip-as-logo` — [s1dashu/ip-as-logo-skill](https://github.com/s1dashu/ip-as-logo-skill)
- `pebble-logo` — [war3shenzuo/pebble-mascot](https://github.com/war3shenzuo/pebble-mascot)

If the selected skill is unavailable, tell the user which repository is required and ask them to install or enable it. Do not imitate an unavailable skill from this routing summary.

## Route

| Observable request signal | Select |
|---|---|
| Retro CRT monitor with a dark curved screen displaying a glowing scanline glyph, symbol, or mascot | [Retro CRT](references/retro-crt.md), directly |
| Flat black-and-white mascot (such as a white silhouette or bold white contour on black), or the Recent Mascot Logo Collection reference | [Flat black-and-white mascot](references/flat-monochrome-mascot.md), directly |
| Thick, imperfect ink contours; plain light ground; a recognizable object simplified with a few curved divisions | [Hand-drawn ink object](references/hand-drawn-ink-object.md), directly |
| Paper clay, cut paper, paper fiber, handmade tactility, shallow relief, soft contact shadows | `pebble-logo` |
| App-icon family, pose-aware face, side/profile crop, several crop modes | `pebble-logo` |
| Brand IP, logo-like symbol, extreme simplification, geometric compression, two subject colors, 32 px recognition | `ip-as-logo` |
| Dominant character filling the square and emerging from the lower-left or lower-right | `ip-as-logo` |

Generic words such as *cute*, *rounded*, *mascot*, *avatar*, and *app icon* do not distinguish the styles.

When signals conflict, identify which requested property defines the visual identity:

- Select the retro CRT route when the screen and housing frame the mark, even when the screen shows an existing mascot.
- Explicit tactile material usually selects `pebble-logo`; pass simplicity and small-size legibility as constraints.
- Explicit flat black-and-white mascot styling selects the local monochrome route ahead of generic brand-symbol cues.
- Explicit near-flat brand-symbol treatment usually selects `ip-as-logo`; do not add a clay rendering merely because the user also says “soft.”
- If tactile material and flat graphic treatment are both explicit and neither is clearly secondary, ask which should define the result.

Read the selected local reference or downstream skill and execute it. Preserve the user's subject, palette, quantity, crop, and platform requirements.

## Optional Style References

After selecting one downstream skill, read at most one of these optional references when the user requests that material language:

- [Layered translucent cards](references/layered-translucent-cards.md) — a small hierarchy of offset glass and opaque planes.
- [Classic skeuomorphic object](references/classic-skeuomorphic-object.md) — a recognizable physical object compressed into a polished icon with realistic material, shallow depth, and studio lighting.
- [Flocked plush mascot](references/flocked-plush-mascot.md) — a full-bleed abstract rounded character covered in dense ultra-short fur with recessed facial marks; not for concrete objects.
- [Interlocking toy-brick symbol](references/interlocking-toy-brick-symbol.md) — one compact icon mark assembled from a strict budget of large modular bricks, sparse studs, flat two- or three-level isometric color blocking, and deliberate negative space.

The selected downstream skill remains the structural base. The reference changes only shape finish, material, depth, and composition where it explicitly says so. Never combine multiple references unless the user asks for a hybrid.

## Ask Once When Ambiguous

If no decisive signal exists, ask one question in the user's language:

> 你更想要哪种方向：极简、接近品牌符号的图形，还是带纸黏土／剪纸触感的 App icon？

Map the first choice to `ip-as-logo` and the second to `pebble-logo`. Do not start a broader branding questionnaire at the routing stage. After the answer, route immediately; let the selected skill perform any discovery it requires.

## When the User Forbids Questions

If the request concerns the current product, inspect read-only product context first: README, product docs, manifests, design tokens, existing icons, and screenshots.

- Choose `ip-as-logo` for a minimal, utility-like, brand-system direction.
- Choose `pebble-logo` for a warm, lifestyle, companion-like, editorial, or handmade direction.
- If context remains neutral, default to `ip-as-logo` as the less material-specific treatment and briefly disclose the assumption.

## Handoff Contract

State the selected direction in one short sentence, then execute it. If the user names a route, use it without asking unless the request is internally contradictory.

## Common Mistakes

- Loading both downstream skills and negotiating between incompatible color, composition, batch, or retry rules.
- Asking the user to choose when “paper clay” or “extreme brand-symbol simplicity” already answers the question.
- Treating “App icon” as automatic evidence for `pebble-logo`.
- Silently discarding an explicit material request to satisfy generic words such as “minimal.”
- Asking multiple rounds of style questions before routing.
