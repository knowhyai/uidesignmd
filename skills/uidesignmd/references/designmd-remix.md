# DESIGN.md remix recipes

Pick one recipe for the product. Fetch its two named references using the canonical slugs below.
The base owns type, color, spacing, and component state tokens. Use the secondary reference
only for the listed influence. Export tokens for the base and test any adjustments in both themes.

| Recipe | Product fit | Base DESIGN.md | Secondary influence | Type and palette | Motion ID |
| --- | --- | --- | --- | --- | --- |
| Precision workspace | Issue trackers and operations tools | [`linear.app`](https://uidesignmd.com/design-md/linear.app/DESIGN.md) | [`vercel`](https://uidesignmd.com/design-md/vercel/DESIGN.md) for compact command and shortcut presentation | Compact grotesk and code mono, near-black surfaces and a focused indigo action | `press` for quick control feedback |
| Ledger clarity | Finance dashboards and billing | [`mercury`](https://uidesignmd.com/design-md/mercury/DESIGN.md) | [`stripe`](https://uidesignmd.com/design-md/stripe/DESIGN.md) for grouping totals and details | Clean sans with tabular numerals, blue on pale cool surfaces | `number-ticker` for a user-triggered KPI reveal |
| Editorial library | Research portals and knowledge bases | [`notion`](https://uidesignmd.com/design-md/notion/DESIGN.md) | [`wired`](https://uidesignmd.com/design-md/wired/DESIGN.md) for headline and rule hierarchy | Readable sans, paper surfaces with ink and sparing indigo | `spring-accordion` for supplementary passages |
| Product discovery | Booking and product catalogs | [`airbnb`](https://uidesignmd.com/design-md/airbnb/DESIGN.md) | [`apple`](https://uidesignmd.com/design-md/apple/DESIGN.md) for media framing and whitespace | Friendly sans, white surfaces and a single coral-red action | `morphing-dialog` for a detail preview |
| Sports launch | Athletic campaigns and collections | [`nike`](https://uidesignmd.com/design-md/nike/DESIGN.md) | [`playstation`](https://uidesignmd.com/design-md/playstation/DESIGN.md) for sequencing hero imagery and related titles | Condensed display type, black and white with a sparse brand accent | `blur-word-stagger` for a one-time headline entrance |
| Developer handbook | API references and integration guides | [`mintlify`](https://uidesignmd.com/design-md/mintlify/DESIGN.md) | [`supabase`](https://uidesignmd.com/design-md/supabase/DESIGN.md) for grouping setup steps and code | Neutral sans and code mono, ink on white with teal for action | `copy-morph-button` for snippet confirmation |
| Calm insights | Wellbeing tools and personal reports | [`oura`](https://uidesignmd.com/design-md/oura/DESIGN.md) | [`claude`](https://uidesignmd.com/design-md/claude/DESIGN.md) for quiet supporting notes | Editorial serif with readable sans, warm paper and a restrained blue | `morph` for stable save-state feedback |
| Curated storefront | Catalog shops and maker marketplaces | [`shopify`](https://uidesignmd.com/design-md/shopify/DESIGN.md) | [`pinterest`](https://uidesignmd.com/design-md/pinterest/DESIGN.md) for photo-led discovery | Grotesk display and neutral body, black on ivory with muted accents | `toast` for add-to-cart confirmation |

For the chosen recipe, call `get_design_md({slug, mode: "full"})` for both slugs,
`export_theme_tokens({slug: base, format})` for the implementation stack, and
`get_interaction_snippet({id})` for the motion ID. Pair motion with a real task and support reduced motion.
If you include source Markdown in the deliverable, retain its [MIT notice](https://uidesignmd.com/design-md-license.txt).
