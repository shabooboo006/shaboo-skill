# Prompt Augmentation Rules

Compose, do not invent. Add only detail the user implied; never introduce new
creative elements (mascots, brands, subjects) the user did not ask for.

Order every prompt: **scene → subject → details → constraints**.

1. Classify into a `prompt-library.md` category (Use Case / Style / Subject).
2. Take the closest template; fill every `{slot}` from the user's request.
3. Make implied detail explicit (e.g. "landing hero" ⇒ "wide negative space
   on one side for a headline"). Do not exceed what is implied.
4. Quote any in-image text **verbatim** in double quotes, and ALWAYS add a
   letter-by-letter lock: "spell exactly: B-I-D-U-L-T-R-A". Image models
   misspell roughly half of wordmark renders (a dotless i reads as l; letters
   fuse) — treat one wrong letter as a failed image and regenerate. For a
   FINAL brand wordmark, prefer generating the mark without text and setting
   the type programmatically/vector in post.
5. Always end with a `Constraints:` line: what to keep, what to avoid
   (no watermark / no extra text / no clutter unless requested).
6. For refine rounds: restate invariants every time ("keep composition and
   palette; change only the marked region: <note>").

## Cutout-bound assets (icons / logos / stickers / single objects)

**Cutout-bound** = the output will be background-removed (抠图) and composited
elsewhere. Icon generation (web, favicon, app icon, iOS, Android, PC desktop)
is a high-frequency request and almost always cutout-bound. NOT cutout-bound:
full-bleed finals whose backdrop ships as-is (a WeChat avatar on its brand
color, a poster background) — for those, design the real backdrop and skip
this section. For ANY cutout-bound request, DEFAULT to:
- A perfectly uniform **flat chroma-key background `#00B140` pure green**
  (use `#FF00FF` pure magenta if the subject itself contains green).
- Subject centered, generous even margin, even frontal lighting.
- **No drop shadow / gradient / vignette on the backdrop.**
- Square 1:1 unless the user asks otherwise.
Use the `Icon — …` templates in `prompt-library.md`. Always state the chosen
backdrop color in the key-point summary so the user can override it.

Output to the user as a **concise key-point summary** (subject, style,
composition, text, constraints) — not the raw prompt — and ask to confirm
or tweak before generating.
