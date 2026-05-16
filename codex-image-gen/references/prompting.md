# Prompt Augmentation Rules

Compose, do not invent. Add only detail the user implied; never introduce new
creative elements (mascots, brands, subjects) the user did not ask for.

Order every prompt: **scene → subject → details → constraints**.

1. Classify into a `prompt-library.md` category (Use Case / Style / Subject).
2. Take the closest template; fill every `{slot}` from the user's request.
3. Make implied detail explicit (e.g. "landing hero" ⇒ "wide negative space
   on one side for a headline"). Do not exceed what is implied.
4. Quote any in-image text **verbatim** in double quotes; for tricky words add
   "spell exactly: H-E-L-L-O".
5. Always end with a `Constraints:` line: what to keep, what to avoid
   (no watermark / no extra text / no clutter unless requested).
6. For refine rounds: restate invariants every time ("keep composition and
   palette; change only the marked region: <note>").

## Cutout-bound assets (icons / logos / stickers / single objects)

Icon generation (web, favicon, app icon, iOS, Android, PC desktop) is a
high-frequency request and these outputs are almost always background-removed
(抠图) afterward. For ANY icon/logo/sticker/single-object-for-cutout request,
DEFAULT to:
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
