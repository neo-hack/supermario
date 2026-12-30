# Painterly Translucent Object

Use this reference directly for an app icon with rounded spatial volume, luminous translucency, hand-painted light, and fine stippled grain. The subject is an input; fruit jelly and dessert cups are examples, not required motifs. This route does not require a downstream mascot or logo skill.

## Visual Source

[Mesq's original post](https://x.com/mesqme/status/2106646827193778352) and its [Jelly Painting demo](https://mesq.me/jelly-painting/) show a transparent fruit-dessert cup rendered as a soft pastel painting. The author's notes describe painted normals, gradient-driven brush strokes, fixed dither, soft-body wobble, and a transmission material. Translate those into visible qualities; an icon generator does not need to reproduce the rendering stack.

For a close visual match, inspect the original and supply its painted field as a visual reference when possible. Let that reference control the material, grain, palette, cup proportions, and canvas edge. A previous draft can anchor composition, but its stronger highlights or coarse brushwork should not displace the original's style.

## Style DNA

- **Volume:** one recognizable object with rounded, slightly irregular contours and a simple frontal or elevated three-quarter view. Overlap, a readable opening or rim, and broad tonal planes establish depth.
- **Painted light:** build curved surfaces from softly blended pastel color patches and subtle directional marks. Brushwork changes the light response rather than appearing only as a texture over a glossy render. Default to a thin, airy paint film with broad gentle shading; conspicuous dry-brush scratches, thick creamy paint, and broken white highlights move away from the original. Use stronger gouache marks only when the user explicitly prefers that variation.
- **Transmission:** show interior or overlapping shapes through tinted transparent regions. Let their hues mix softly through the shell while retaining distinct large color masses. Keep opaque parts opaque; choose translucent regions that make sense for the requested object.
- **Surface:** use tiny, fairly uniform dither or stippled grain across gentle color gradients. Keep painterly changes in shading subtle and preserve rounded spatial volume. Avoid scratchy crosshatching, coarse paint breakup, coarse film noise, and a pixel-art grid. Softness comes from light and color transitions, not uniform defocus.
- **Edges:** combine a readable overall silhouette with gently softened, imperfect local edges. Draw rims with faint lavender-pink translucent arcs; bright white outlines and hard specular streaks overpower the original's delicate glass.
- **Color:** a compact pastel palette with luminous middle values. A cool turquoise, sky-blue, or periwinkle ground and warm coral, peach, or creamy-yellow subject are useful defaults; preserve a supplied palette and enough local contrast to read the object.
- **Light and grounding:** soft diffuse illumination, colored shadows, and a broad shallow contact shadow. Transparent areas remain luminous; their highlights feel painted rather than mirror-polished.

## Icon Translation

- Use one dominant object on a direct square canvas, with its complete silhouette occupying roughly `65–80%` of the image for an object-focused composition. When the painted field contributes to the identity, reduce the object to roughly `50–60%` of the image width and let the field breathe. The original's short, wide cup leaves substantial space above and below it; enlarging a tall cup can erase that balance. Preserve safe space around rims, handles, or protrusions.
- Retain only the functional outline and a few large internal parts. For a transparent container, an opening, tinted shell, and two or three distinct interior color groups usually suffice.
- Default to a simple opaque painted background. The source's cream page margin, theme controls, autograph, and small star decorations are presentation details, not required icon features.
- A slight asymmetry or soft deformation can suggest jelly-like motion in a still image. Preserve rigid construction where the subject requires it. If animation is requested, discuss the wobble separately; a static demo demonstrates appearance only.
- At `32 × 32`, check the silhouette and separation of the main color groups. Reduce grain and interior detail before sharpening every edge or replacing the painted surface with a glossy render.

## Irregular Painted Canvas

Use this variant when the user wants the source's uneven painted field to become the icon's outer silhouette.

- Keep a broadly square colored paint patch with four gently straight edges, subtly asymmetric rounded corners, shallow edge undulations, and tiny pigment fringes. The source's irregularity is restrained; exaggerated torn edges and visible white scratches are not defaults. Preserve generous painted space around a smaller subject. Keep the overall field four-sided rather than turning it into a circular splash or deeply scalloped blob.
- Retain the colored background inside the patch. Make only the area outside its irregular perimeter truly transparent, with partial alpha at pigment fringes. Deliver a square PNG whose visible shape is irregular; no white paper margin, checkerboard pixels, sticker outline, or baked-in rounded-square mask.
- Preview the actual alpha silhouette against light and dark surfaces without applying a CSS corner mask. A platform can apply its own icon background or mask; a transparent PNG alone does not establish the final system appearance.

## Tilted Painting Within Icon Bounds

Distinguish the square icon file boundary or crop window from the visible colored painting. A layout sketch can show an upright icon boundary and a tilted painting crossing it; those two outlines do not establish two physical cards.

- Use one colored painted field. Scale and rotate the entire picture together, including its subject and grounding shadow. A modest counterclockwise angle around `15–18°` works for a rising top edge; follow the user's layout when specified.
- Preserve the requested relationship between the painting and the crop window. For a complete-picture layout, an unrotated painted side around `60%` of the file width yields a rotated footprint around `75%`, leaving room around all corners. Retain the smaller subject scale within the painting rather than enlarging it to fill the icon file.
- When the user requests partial cropping, let the tilted painting extend beyond the icon boundary and truncate the excess in the exported image. For a lower-right crop, offset the picture toward the lower right, keep empty space toward the upper left, and cut through the painted field at the right and bottom boundaries. Do not automatically shrink or recenter to recover every canvas corner. Keep the main subject recognizable and complete unless the user requests a subject crop too.
- Preserve the painting's irregular pigment perimeter and true alpha outside it. The surrounding white space represents the icon's background or preview surface; do not render it as an offset white backing card, frosted plate, second painted field, or stacked square.
- Add an actual backing layer only when the user explicitly asks for a separate physical layer. A sketch's boundary guide and a request for white icon background are not sufficient evidence for that layer.
- Show one icon by default when clarifying this layout. Switch preview backgrounds in place if needed, so multiple side-by-side copies do not obscure the relationship between the icon boundary and its smaller painting.
- Verify that requested clipping is present in the exported asset as well as the preview. The painting's remaining outer edges retain irregular pigment fringes; an edge cut by the icon window follows that window exactly.

## Soft Irregular Variant

Use this variant when the user wants a hazier picture or less regular object geometry, especially while preserving a preferred painterly draft.

- When preserving a preferred draft, keep its requested brush strength, color richness, composition, and subject. Add gentle lost-and-found edges, translucent color bleed, and softer transitions at the outer silhouette and internal color boundaries. If the user instead asks for a closer match to the original, let the original's thin paint, fine grain, muted contrast, and faint glass highlights take precedence over that draft's stronger brushwork.
- For glass vessels, use a subtly asymmetric opening, uneven rim height, small rounded undulations, slightly bowed sides, and a softly imperfect base. Keep a continuous rim and believable construction. Let irregularity affect the shape as well as the surface.
- Keep deformation modest and softness adjustable. A gently hand-formed cup should remain recognizable and stable; it need not appear cracked, melted, or collapsed. Do not impose this geometry on subjects whose function requires precision.

## Prompt Keywords

`painterly translucent object`, `rounded spatial volume`, `hand-painted light response`, `thin pastel paint`, `soft color gradients`, `subtle directional shading`, `faint lavender rim arcs`, `tinted transmission`, `soft overlapping color masses`, `tiny uniform fixed dither grain`, `pastel luminosity`, `imperfect soft contours`, `shallow painted contact shadow`

## Example Prompt

> A square app icon of one short, wide transparent cherry-jelly dessert cup, shown in a gently elevated three-quarter view. A thin pale pink cream base, clear blush jelly, one broad coral cherry, and two soft peach fruit groups remain visible through the tinted cup. Render rounded 3D volume as an airy miniature pastel painting: thin pigment, broad gentle shading, subtle directional marks, faint translucent lavender-pink rim arcs, softly overlapping colors, and tiny uniform dither grain across the picture. Let the cup opening and sides be subtly uneven, with softly mixed light through the glass. Center the complete cup at about 52% of the image width and 45% of its height inside a larger quiet aqua, sky-blue, and periwinkle painted field, with one faint blue-lavender shadow toward the lower left. Keep the field mostly square, with four calm edges, softly asymmetric corners, and tiny pigment fringes. Make the exterior truly transparent while keeping the painted interior opaque. Keep the silhouette readable and the internal shapes simple. No coarse dry-brush scratches, thick impasto, bright white rim, hard glossy reflections, signature, interface, border, extra props, or decorative stars.

## Keep Out

Avoid crystal-clear photoreal glass, hard specular streaks, smooth glossy plastic with a grain overlay, stacked glassmorphism panels, opaque clay, plush fur, black outlines, low-poly facets, heavy paper fibers, thick impasto, distressed vintage textures, coarse noise, excessive blur, and dense interior details. Do not copy the source's signature or force every requested subject into a dessert cup.
