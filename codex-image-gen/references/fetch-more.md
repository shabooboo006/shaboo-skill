# Long-tail prompt sourcing

The curated library covers common needs. For a niche category not present:

1. Fetch the category index from
   https://github.com/YouMind-OpenLab/awesome-gpt-image-2 (README links to
   per-category prompt files; raw form:
   `https://raw.githubusercontent.com/YouMind-OpenLab/awesome-gpt-image-2/main/<path>`).
2. Pick 1-3 prompts matching the user's intent.
3. Re-express them into the `prompt-library.md` block format
   (scene → subject → details → `Constraints:`), filling slots.
4. Do NOT bulk-copy the repo; take only what the task needs.
5. Network required. If offline, fall back to the closest curated template
   and tell the user it is an approximation.
