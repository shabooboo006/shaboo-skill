# Curated Prompt Library

Random-access templates. Pick the closest, fill `{slots}`, then apply
`prompting.md` augmentation. For niche needs see `fetch-more.md`.

## Use Cases

### Icon — web / favicon (cutout-ready)
```
A single clean web app icon representing {concept}, modern flat design with
subtle depth, simple memorable symbol, crisp vector-clean edges, even frontal
lighting, centered with generous even margin, NO drop shadow. Rendered on a
perfectly uniform solid chroma-key background #00B140 (pure flat green) for
clean cutout. Constraints: exactly one icon, no text, no scenery; backdrop is
a single flat color with no gradient/vignette/shadow; the symbol itself must
NOT contain the backdrop green (use #FF00FF magenta backdrop instead if it
must); square 1:1.
```

### Icon — generic app icon (cutout-ready)
```
A single polished application icon for {app purpose}, bold simple glyph,
smooth modern gradient or flat fill, rounded-square silhouette, sharp clean
edges, even studio-flat lighting, centered, generous margin, NO cast shadow.
Rendered on a perfectly uniform solid chroma-key background #00B140 (pure
flat green) for clean background removal. Constraints: one icon only; no
text unless requested; flat single-color backdrop, no gradient/shadow/vignette;
glyph must not use the backdrop green (else use #FF00FF magenta); 1:1.
```

### Icon — iOS app icon (cutout-ready)
```
A single iOS-style app icon for {app purpose}, iOS superellipse "squircle"
silhouette, refined depth, soft internal gradient, premium minimal symbol,
crisp edges, centered, even margin, NO external drop shadow. Rendered on a
perfectly uniform solid chroma-key background #00B140 (pure flat green) for
clean cutout. Constraints: one icon; no text; no on-icon Apple/3rd-party
logos; backdrop a single flat color, no gradient/shadow/vignette; icon art
must not contain the backdrop green (else #FF00FF magenta); 1:1.
```

### Icon — Android adaptive / material (cutout-ready)
```
A single Android material-style adaptive app icon for {app purpose}, bold
geometric foreground symbol, vivid material palette, clean flat or subtle
long-shadow material style, centered safe-zone framing, generous margin, NO
external drop shadow. Rendered on a perfectly uniform solid chroma-key
background #00B140 (pure flat green) for clean cutout. Constraints: one icon;
no text; flat single-color backdrop only; foreground must not contain the
backdrop green (else #FF00FF magenta); 1:1.
```

### Icon — PC / desktop app icon (cutout-ready)
```
A single desktop application icon for {app purpose} (Windows/macOS quality),
detailed but legible at small size, modern semi-realistic or flat-depth
style, distinctive silhouette, crisp edges, centered, generous margin, NO
cast shadow. Rendered on a perfectly uniform solid chroma-key background
#00B140 (pure flat green) for clean background removal. Constraints: one icon;
no text; flat single-color backdrop, no gradient/shadow/vignette; artwork must
not contain the backdrop green (else #FF00FF magenta); 1:1.
```

### Profile / Avatar — illustrated character portrait
```
Illustrated avatar portrait of {character description}, centered bust
framing, soft studio rim light, clean neutral background, friendly expression,
bold legible colors, slight painterly texture. Constraints: single character
only; no busy background; no text; face clearly readable at small circular
crop; 1:1.
```

### Profile / Avatar — professional LinkedIn headshot
```
Professional headshot photo of {person description}, smart-casual attire,
natural off-white or soft gradient backdrop, soft even key light, confident
relaxed expression, shoulder-and-up framing. Constraints: no logos; no text
overlays; neutral background only; no heavy retouching; 1:1.
```

### Social Media Post — Instagram square product reveal
```
Instagram-ready square lifestyle shot featuring {product} on a clean
{color} surface, styled with minimal complementary props, soft natural side
lighting, brand palette {palette}. Constraints: leave top-left quadrant
clear for caption overlay; no watermarks; no competing focal points; 1:1.
```

### Social Media Post — Twitter / X announcement card
```
Bold announcement card for {topic}, striking typographic focal point reading
exactly "{headline}", minimal geometric background in {brand color}, high
contrast black or white text. Constraints: text must read exactly "{headline}";
no stock-photo texture; keep 16:9 safe zone margins; 16:9.
```

### Social Media Post — Instagram Story CTA
```
Vertical Instagram Story for {brand}, vibrant gradient background
{gradient colors}, large centered CTA text "{cta}", brand logo area top
center, swipe-up arrow at bottom. Constraints: text "{cta}" spelled exactly;
no clutter in lower 15%; 9:16.
```

### YouTube Thumbnail — high-CTR face + bold text
```
Bold close-up of {subject} with an exaggerated expression, vivid complementary
background, large 3-5 word headline "{headline}" in heavy condensed sans-serif,
strong rim light, high contrast, saturated palette. Constraints: text spelled
exactly "{headline}"; no clutter; leave right third clear for a face.
```

### YouTube Thumbnail — dramatic split-reveal
```
Split-panel thumbnail: left half shows {before state}, right half shows
{after state}, bold graphic dividing line down center, text "{label}" in
heavy condensed font at top, high contrast. Constraints: text "{label}" exact;
two panels only; no more than three words per panel; 16:9.
```

### Infographic — clean exploded diagram
```
Exploded-view technical poster of {subject}, labeled callouts with thin leader
lines, clean high-tech 3D render, top-down balanced layout, soft studio
lighting, restrained 2-color accent palette. Constraints: render labels
verbatim {labels}; no decorative noise; flat readable typography.
```

### Infographic — step-by-step process flow
```
Clean step-by-step process infographic for {process}, numbered icons 1-{n},
connected by thin arrows, flat icon set, white background, brand accent color
{color}. Constraints: labels read exactly {step labels}; no more than
{n} steps visible; portrait orientation.
```

### Comic / Storyboard — 4-panel gag strip
```
Four-panel comic strip featuring {characters} in {setting}, expressive
cartoon style, bold black outlines, speech bubbles reading "{dialogue}",
clean panel gutters, vibrant flat color fills. Constraints: panels in
left-to-right reading order; dialogue spelled exactly "{dialogue}";
no adult content; landscape 16:9.
```

### Comic / Storyboard — cinematic storyboard panel
```
Single storyboard panel of {scene action}, pencil-sketch style with light
gray wash, camera angle {angle}, subject {subject} clearly blocked,
action arrows indicating movement direction. Constraints: no final shading;
rough sketch aesthetic; include direction arrow; 16:9.
```

### Product Marketing — hero lifestyle shot
```
Hero lifestyle photograph of {product} in use by {user persona} in a
{setting}, golden-hour warm light, brand color {color} accent in background,
aspirational mood, shallow depth of field on product. Constraints: product
must be sharpest element; no competing brand logos; no text overlays; 16:9.
```

### Product Marketing — feature highlight flat lay
```
Overhead flat-lay of {product} with {2-3 complementary props}, clean
{background color} surface, careful geometric arrangement, even diffused
daylight, shadow-free look. Constraints: product centered; no human hands;
no text; 1:1.
```

### E-commerce — white-background product
```
Catalog product shot of {product} centered on seamless pure-white backdrop,
crisp studio softbox lighting, gentle contact shadow, true-to-life color,
sharp focus edge to edge. Constraints: no props; no text; no reflections
beyond a subtle floor shadow.
```

### E-commerce — 360 ghost mannequin apparel
```
Ghost-mannequin product photo of {garment}, seamless white background,
collar and shoulders filled to show shape, even shadowless lighting,
color-accurate fabric texture. Constraints: no visible mannequin parts; no
model face; no props; consistent white backdrop; 1:1.
```

### Game Asset — 2D sprite item
```
Single 2D game item sprite of {item name}, top-down or isometric view,
pixel-art or hand-painted style, bold readable silhouette, saturated palette,
clean transparent outline. Constraints: isolated on transparent-style white;
no background scenery; icon-like legibility at 64x64; 1:1.
```

### Game Asset — environment concept art
```
Environment concept art for {game genre} game: {location description},
dramatic atmospheric perspective, rich detail foreground-to-background,
painterly style, mood color {palette}. Constraints: no UI overlays; no text;
16:9 widescreen; cohesive lighting direction.
```

### Game Asset — character concept sheet
```
Character concept sheet for {character name}, front / side / back three-
view poses, flat-color fill with clean outlines, annotations with
{material labels}, neutral gray background. Constraints: three views aligned
horizontally; no background scenery; labels read exactly {material labels};
landscape orientation.
```

### Poster / Flyer — music event gig poster
```
Gig poster for {artist} at {venue} on {date}, psychedelic or bold graphic
style, headline "{artist}" in display font, supporting text "{venue} · {date}",
rich saturated background illustration. Constraints: text spelled exactly
"{artist}", "{venue}", "{date}"; portrait A3 proportions; no QR codes.
```

### Poster / Flyer — movie-style one-sheet
```
Movie one-sheet poster for "{title}", central hero figure {character}, dramatic
backlit composition, title "{title}" in cinematic font at bottom, billing block
placeholder strip, moody atmospheric lighting. Constraints: title text exact;
no real actor likenesses; portrait 2:3.
```

### App / Web Design — mobile onboarding illustration
```
Friendly onboarding screen illustration for {app name}, centered hero artwork
of {concept}, soft pastel gradient background, plenty of white-space below for
CTA button, rounded modern style. Constraints: no UI chrome; no text labels;
9:16; artwork must not bleed to edges.
```

### App / Web Design — dashboard hero banner
```
Hero banner graphic for a {industry} SaaS dashboard, abstract data-
visualization motif ({charts/nodes}), clean gradient {color A} to {color B},
minimal geometric accents, wide letterbox crop. Constraints: no real data;
no text overlays; 16:9; vector-clean look.
```

## Style

### Photography — golden-hour portrait
```
Natural-light golden-hour portrait of {subject}, warm backlighting, soft
bokeh background of {environment}, skin tones rich and even, 85mm perspective.
Constraints: no studio lighting; no text; natural unretouched look; 3:4.
```

### Cinematic — anamorphic key art
```
Cinematic key frame of {scene}, anamorphic widescreen, shallow depth of field,
volumetric backlight, teal-and-orange grade, film grain, dramatic mood.
Constraints: no on-image text; natural skin tones; avoid lens-flare overuse.
```

### Anime / Manga — shonen action splash
```
Shonen manga splash page of {character} mid-action, dynamic perspective,
speed lines radiating from focal point, bold ink outlines, halftone dot
shading, high-energy composition. Constraints: no adult content; clean
speech bubbles if any; 3:4 portrait.
```

### Anime / Manga — slice-of-life panel
```
Soft slice-of-life anime panel of {character} doing {activity} in {setting},
pastel color palette, natural window light, warm relaxed mood, clean line art.
Constraints: no violence; friendly atmosphere; 16:9 landscape.
```

### Illustration — children's book spread
```
Children's picture-book double-page spread of {scene}, gouache-like soft
texture, rounded friendly character shapes, warm limited palette, generous
white border. Constraints: no scary elements; age-appropriate; no text in art;
landscape 2:1.
```

### Illustration — editorial spot illustration
```
Editorial spot illustration for an article about {topic}, conceptual visual
metaphor, flat graphic style, 2-color ink palette, centered composition.
Constraints: metaphor must be legible without caption; no photographs; 1:1.
```

### Sketch — pencil concept rough
```
Rough pencil sketch of {concept}, loose exploratory lines, light cross-
hatching for form, minimal detail, white paper texture. Constraints: rough
aesthetic only—no clean linework; no color; 4:3.
```

### Sketch — marker design sketch
```
Marker-pen industrial design sketch of {product}, Copic-style gray tones,
bold outline, quick render highlights, perspective 3/4 view. Constraints:
no photorealism; marker bleed texture; white background; 4:3.
```

### Comic — superhero ink page
```
Superhero comic book page featuring {hero name}, dynamic panel layout,
bold black ink, Ben-Day dot coloring, action scene showing {action}.
Constraints: dialogue bubbles if included must read exactly "{dialogue}";
no adult content; US portrait comic format 2:3.
```

### 3D Render — product visualization
```
Photorealistic 3D render of {product}, studio three-point lighting, subtle
caustic reflections, clean white or gradient background, hyperdetailed surface
materials. Constraints: no human figures; no text overlays; 1:1 or 16:9.
```

### 3D Render — abstract geometric sculpture
```
Abstract 3D sculptural form of {shape concept}, smooth reflective surface,
matte base, dramatic museum-style single overhead spot, pure white
pedestal, minimal shadows. Constraints: one primary form; no text; 1:1.
```

### Chibi — cute character Q-version
```
Chibi Q-version of {character description}, oversized round head, tiny body,
large sparkling eyes, soft pastel color scheme, clean white background,
simple drop shadow. Constraints: 2.5:1 head-to-body ratio; no weapons;
friendly expression; 1:1.
```

### Isometric — city district diorama
```
Isometric low-poly diorama of a {district type} city block, clean geometric
buildings, tiny figures, pastel palette, even flat lighting, floating-island
cutout base. Constraints: strict 30° isometric projection; no perspective
distortion; no text signs; 1:1.
```

### Isometric — room interior scene
```
Isometric cozy interior scene of {room type} decorated in {style}, detailed
furniture and props, warm soft lighting, rich color fill. Constraints:
true isometric grid; no UI elements; 1:1 or 4:3.
```

### Pixel Art — character sprite sheet
```
16-bit pixel art sprite sheet of {character}, multiple frames: idle /
walk / jump / attack, transparent background, bold limited palette of
{n} colors, clean pixel edges. Constraints: no anti-aliasing; exact
pixel placement; label each frame; landscape orientation.
```

### Pixel Art — scene background
```
Pixel art scene background of {location}, detailed parallax-ready layers,
dusk or {time of day} lighting, 32-bit color palette, seamless horizontal
tile edges. Constraints: no animated frames; tileable left-right; 16:9.
```

### Oil Painting — classical still life
```
Classical oil painting of {objects} arranged on a dark wooden table,
Dutch Golden Age chiaroscuro lighting, rich impasto brushwork, warm amber
ground, deep shadow vignette. Constraints: no modern objects; no text;
portrait 3:4.
```

### Oil Painting — impressionist landscape
```
Impressionist oil painting of {landscape setting} at {time of day},
Monet-style loose brushstrokes, dappled light, complementary color vibration,
thick paint texture. Constraints: no figures unless requested; no signage;
landscape 4:3.
```

### Watercolor — botanical illustration
```
Delicate watercolor botanical illustration of {plant species}, translucent
washes, wet-on-wet blooms, fine ink line detail, white paper grain visible,
natural history plate style. Constraints: single specimen centered; Latin
name label if requested; portrait 3:4.
```

### Watercolor — urban sketch
```
Plein-air watercolor sketch of {city location}, loose wet wash backgrounds,
ink outlines for key architectural elements, vibrant accent splashes,
white paper preserved for highlights. Constraints: loose style only;
no photo-realistic detail; landscape 4:3.
```

### Ink / Chinese — brush landscape
```
Traditional Chinese ink brush landscape of {mountain/river scene}, varied
ink wash gradations from dense to pale, minimal composition with generous
negative space, rice paper texture. Constraints: monochrome or bi-tonal
only; no Western shading; portrait 2:3.
```

### Ink / Chinese — botanical gongbi
```
Gongbi fine-line ink and watercolor painting of {flower or bird}, precise
outlines, transparent mineral color fills, gold-leaf accent, cream silk
background texture. Constraints: classical subject only; no modern style;
3:4.
```

### Retro / Vintage — 1950s travel poster
```
Vintage 1950s travel poster for {destination}, WPA screen-print style, bold
flat color blocks, heroic landscape, stylized lettering reading "{destination}",
warm mid-century palette. Constraints: text reads exactly "{destination}";
portrait 2:3; limited 6-color palette.
```

### Retro / Vintage — 80s VHS aesthetic
```
VHS-era retro photo of {subject}, scan-line overlay, chromatic aberration
fringe, faded tape-transfer colors, center title text "{title}" in glowing
neon font. Constraints: text reads exactly "{title}"; 4:3; subtle noise
grain; do not over-apply glitch.
```

### Cyberpunk — neon city night
```
Cyberpunk nightscape of {location}, rain-slicked reflective streets, dense
neon signage in {language}, towering holographic ads, dramatic upward camera
angle, teal-magenta palette. Constraints: no real brand logos; no legible
real-world text; 16:9; cinematic crop.
```

### Cyberpunk — hacker portrait
```
Cyberpunk close-up portrait of {character}, face lit by multiple screens,
circuit-board tattoos, neon underlighting, dark background, glitch artifact
overlay. Constraints: keep face readable; no photographic likenesses;
no real brand logos; 1:1.
```

### Minimalism — flat geometric
```
Minimalist flat composition of {subject}, large negative space, 2-3 flat
colors, simple geometric shapes, no gradients, balanced asymmetry.
Constraints: no texture; no text; vector-clean edges.
```

## Subjects

### Portrait — editorial headshot
```
Editorial headshot of {person}, 85mm look, soft window key light, neutral
seamless backdrop, natural skin texture, calm confident expression.
Constraints: keep identity neutral/generic; no logos; no text; no heavy retouch.
```

### Portrait — environmental storytelling
```
Environmental portrait of {person} in their {workspace/environment},
occupation-specific props in background, natural available light, wide enough
to show context. Constraints: subject must dominate frame; no posed studio
look; no text overlays; 3:2.
```

### Character — fantasy hero full-body
```
Full-body character illustration of {character name}, {race/class}, heroic
standing pose, detailed armor/costume, painterly concept-art style, neutral
studio-fog background. Constraints: complete figure head-to-foot; no scenery
objects overlapping silhouette; no NSFW; portrait 2:3.
```

### Character — villain menacing silhouette
```
Dramatic silhouette illustration of {villain character} backlit by {light
source}, imposing stance, minimal color detail, high-contrast atmosphere.
Constraints: face mostly obscured; no text; 2:3 portrait; only 2 accent
colors.
```

### Product — luxury hero render
```
Luxury 3D hero render of {product}, dark dramatic background, caustic
reflections on polished surfaces, single spotlight, brand accent color
{color} glow. Constraints: no text; no human; isolated product; 16:9.
```

### Product — lifestyle context shot
```
Lifestyle photo of {product} in {environment}, in use by {user persona},
natural warm light, aspirational but authentic feel. Constraints: product
must remain in sharp focus; no competing brands visible; no text overlays;
16:9.
```

### Food — hero restaurant dish
```
Overhead flat-lay of {dish name} plated on {plate style}, garnished with
{garnish}, soft diffused natural light from upper-left, condensation on
glassware, rich vibrant color. Constraints: no hands; no text; food fills
70% of frame; 1:1.
```

### Food — rustic farm-table spread
```
Rustic overhead food spread featuring {dishes}, linen napkins, wooden
cutting board, scattered fresh herbs, warm window light, earthy palette.
Constraints: no product logos; no text; 4:3; avoid over-styling.
```

### Fashion — editorial runway look
```
High-fashion editorial photograph of {model description} wearing {outfit
description}, bold graphic backdrop, dramatic single strobe key light,
strong pose, avant-garde styling. Constraints: no real brand logos on garments;
no text overlays; full-length 2:3.
```

### Fashion — street-style candid
```
Street-style fashion photo of {subject} on {city street}, motion blur in
background, sharp subject, vibrant urban environment, natural light.
Constraints: no studio look; authentic environment; no text; 3:4.
```

### Animal — wildlife action shot
```
Wildlife action photograph of {animal} in {habitat}, motion freeze at peak
action, shallow depth of field, golden-hour back light, authentic natural
behavior. Constraints: no humans; no props; no text; 3:2.
```

### Animal — cute pet portrait
```
Studio portrait of {pet species} with {coat color/breed details}, clean
pastel background, catchlight in eyes, sharp facial focus, friendly
expression. Constraints: no props unless requested; no costumes; no text;
1:1.
```

### Vehicle — automotive glamour shot
```
Automotive glamour photo of {car make/model} in {color}, low-angle 3/4 front
view, dramatic studio lighting with twin rim lights, dark reflective floor,
deep shadow. Constraints: no brand badges altered; no text overlays;
hyperrealistic materials; 16:9.
```

### Vehicle — sci-fi spaceship concept
```
Concept art of a {spaceship type} spacecraft in orbit above {planet}, detailed
panel lines and engine glow, scale indicated by astronaut figure, cinematic
lighting. Constraints: no text; 16:9; hard vacuum space environment.
```

### Architecture — modern building exterior
```
Architectural visualization of {building type}, glass-and-steel facade,
golden-hour sky reflection, people for scale, professional wide-angle
perspective correction. Constraints: no brand signage; accurate structural
proportions; no text; 16:9.
```

### Architecture — dramatic interior space
```
Interior architectural photograph of {space type}, abundant natural light
through {window type}, monumental scale, clean minimal furnishing,
slight upward tilt. Constraints: no people unless for scale; no decorative
clutter; no text; 3:2.
```

### Landscape — epic mountain panorama
```
Epic mountain landscape panorama of {mountain range/region}, dramatic storm-
cloud sky with golden light break, foreground interest of {element},
hyperdetailed. Constraints: no human figures; no text; 3:1 ultra-wide.
```

### Landscape — misty forest mood
```
Atmospheric misty forest of {forest type}, shafts of volumetric morning
light through canopy, damp mossy ground, muted emerald palette, 50mm
neutral perspective. Constraints: no people; no wildlife unless requested;
no text; 3:2.
```

### Cityscape — aerial drone view
```
Aerial drone shot of {city name or type} at {time of day}, geometric grid
of streets, leading lines converging to horizon, warm vs cool building-
light contrast. Constraints: no identifiable private residences; no text;
16:9.
```

### Cityscape — golden-hour skyline
```
Golden-hour skyline of {city} reflected in waterfront, silhouetted skyscrapers,
warm orange-blue gradient sky, subtle lens flare on tallest tower.
Constraints: no copyrighted architectural shapes; no text; 16:9.
```

### Diagram — annotated cross-section
```
Scientific cross-section diagram of {subject}, color-coded internal layers,
labeled callouts for {components}, clean white background, technical line-
drawing style. Constraints: label text reads exactly {components}; no
decorative illustration; portrait or square.
```

### Diagram — network / flow chart
```
Clean network diagram showing {system name} with nodes labeled {node labels},
directional arrows, color-grouped clusters, white background, geometric
sans-serif typography. Constraints: node labels exact; no decorative
elements; landscape orientation.
```

### Text / Typography — typographic poster
```
Bold typographic poster with primary text "{quote}" in {typeface style},
complementary secondary text "{byline}", limited 2-color palette, strong
baseline grid, generous margin. Constraints: primary text exact "{quote}";
secondary text exact "{byline}"; no photographic elements; portrait 2:3.
```

### Text / Typography — neon sign lettering
```
Neon sign style lettering of "{text}" in {neon color}, glowing tube light
effect, dark background, soft halo bloom, authentic glass-tube curves.
Constraints: text exact "{text}"; no other decorative elements; 16:9.
```

### Abstract — fluid pour painting
```
Abstract fluid acrylic pour painting in {color palette}, organic cell
formations, metallic shimmer accents, macro close-up, high gloss finish
suggestion. Constraints: no recognizable objects; no text; 1:1.
```

### Abstract — generative geometric
```
Generative art abstract of {pattern type} pattern, precise mathematical
symmetry, {color A} to {color B} gradient fills, fine line grid, white
background. Constraints: no figurative elements; no text; 1:1 or 4:3.
```
