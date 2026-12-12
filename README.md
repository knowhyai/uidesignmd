# UIDesignMD

Bilingual design references, UI engineering labs, and pattern guides for `uidesignmd.com`.

- 84 MIT-licensed DESIGN.md files with a live Theme Studio and copyable prompts.
- 42 interactive examples across the Motion, Scroll, and VFX labs.
- 156 migrated design guides with live demos and English implementation prompts.
- Pro pricing, Waffo Pancake checkout, and self-service downloads.

## Local development

Use the Node version in `.nvmrc`.

```sh
npm ci
npm run dev
npm run build
npm test
npm run test:e2e
npm run test:e2e:r4b
npm run test:e2e:r5
npm run test:e2e:r6
npm run test:e2e:mcp-v5
```

The site builds to `dist/`. Static pages and datasets are served directly by Cloudflare Pages. Pages Functions handle only `/api/mcp` and `/api/waffo/*`. Playwright uses installed Chrome on macOS when available. Set `CHROME_EXE` for a custom binary or install the bundled Chromium with `npx playwright install chromium`. Set `SCREENSHOT_DIR` to override the screenshot output directory and `SCREENSHOT_SET=r2` to capture the eight R2 screenshots. Each verification script manages its own preview. The R4b suite exercises the Pages Function over local HTTP in both languages and themes. The R5 suite checks Theme Studio, homepage presets, and brand previews in both languages and themes. Set `SCREENSHOT_DIR` to save its six screenshots. The R6 suite starts Wrangler 4.172.1 and verifies the live Inspector against the Pages Function. Set `SCREENSHOT_DIR` to save its four screenshots.

## Agent endpoints and registry

`/mcp/` and `/zh/mcp/` document the Streamable HTTP endpoint and include a Tool Inspector with editable examples for all 32 tools. Use `npm run preview` for the static Inspector or run `npm run test:e2e:mcp-v5` after building to verify live calls through local Wrangler 4.

The v5 release exposes 32 read-only tools, 109 resources, and 7 slash prompts. The composable workflow has three core layers.

1. Start with `clarify_design_brief`. Answer its questions, take the suggested defaults, or submit a specific brief for an immediate routing plan.
2. Call the recommended surface tool with `nextCall.arguments`. Eleven specialists cover web, tablet, extension, desktop, slides, and social graphics. Each returns dimensions, layout rules, and an HTML/CSS starter.
3. Use `get_design_technique` to browse 12 reusable crafts by category or retrieve one by slug. Add craft slugs to the surface tool's `techniques` array to apply their tokens and CSS.

Use `designmd://surfaces/browser-extension-ui` and `designmd://techniques/frosted-glass` for the new references. Use `designmd://systems/linear` and `designmd://tokens/linear/tailwind-v4` for the existing design system and CSS resources. The 16 reference and engineering tools retain their existing arguments and response formats.

`/theme-studio/` and `/zh/theme-studio/` preview the original reference palette plus light and dark adaptations. The downloadable Tailwind stylesheet includes `@theme inline`. The shadcn stylesheet supplies semantic variables for an existing shadcn/ui setup.

The shadcn registry index is `/r/index.json`. Install an individual example with `npx shadcn@latest add https://uidesignmd.com/r/press.json`. Each example includes the lab's HTML, CSS, and JavaScript in a sandboxed React iframe so the demo keeps its own styles and state.

The [Taste collection](https://uidesignmd.com/motion-lab/#taste) provides eight original previews and standalone HTML copies. The concepts draw on [Leonxlnx/taste-skill v2.5.1](https://github.com/Leonxlnx/taste-skill/tree/v2.5.1) under the [MIT license](public/licenses/taste-skill.txt).

Call `get_browser_gate_checklist` with an industry and optionally `locale: "zh"` for the four-width review plan and Playwright script. The edge returns the checklist without executing the script. Use `audit_ui_code` to flag common source patterns and measure the built page in a browser.

In the Inspector’s Review & handoff section, try `review_ux_copy_and_a11y` for prioritized copy and accessibility fixes with bilingual examples. Use `generate_design_handoff_spec` for state, breakpoint and keyboard acceptance details. Its interactive playground includes live controls, prompt export and an offline HTML download.

Thanks to Anthropic’s open-source design and playground workflows for informing these tools. UIDesignMD implements the checks, text and templates in its own code. [Apache 2.0 attribution](public/licenses/anthropic-design-workflows.txt).

## Reference provenance

The vendored collection corresponds to the MIT-licensed files in [VoltAgent/awesome-design-md at revision 2f5d107](https://github.com/VoltAgent/awesome-design-md/tree/2f5d1079d7401716c2fc6f49a7fa4e0974c28e61). The MIT notice accompanies every full Markdown download. The CSS exports cite the source and its MIT notice. Each page links to the reference at that revision. The vendored metadata includes corrections for malformed fields and brand-name typos.

The build consumes the committed Markdown and index. Refresh the data explicitly with a local copy of the permitted upstream collection.

```sh
node scripts/ingest-design-md.mjs /path/to/design-md
```

## Checkout and ads

Configure `WAFFO_MERCHANT_ID`, `WAFFO_PRIVATE_KEY`, `WAFFO_STORE_ID`, and `WAFFO_PRODUCT_PRO` as server-side variables in the Cloudflare Pages production environment. Use a production Waffo API key. The SDK accepts single-line raw PKCS#8 Base64 and PEM with literal newlines or escaped `\n`. Set the `PAYMENTS_DB` binding to the database in `wrangler.toml`. Apply the migration before enabling checkout. Production credentials and the live database are for production only.

Register `https://uidesignmd.com/api/waffo/webhook` in the Waffo production store as a Raw HTTP webhook and select `order.completed`, `refund.succeeded`, and `chargeback.filed`. Waffo's production verification key is included in the SDK. The handler stores only fulfillment fields and revocation takes precedence over payment. For missing orders, the download endpoint queries Waffo using the receipt's `ORD_…` ID or the private checkout reference retained in the same tab. Both paths require the purchase email.

Local smoke testing uses a local D1 emulator and synthetic fixtures.

```sh
npx --yes --package=wrangler@4.172.1 wrangler d1 migrations apply uidesignmd-payments-live --local
npx --yes --package=wrangler@4.172.1 wrangler pages functions build --compatibility-date=2026-11-04 --compatibility-flags=nodejs_compat --outdir .wrangler/functions
npm run test:e2e:waffo  # Wrangler 4.172.1, local D1 and an offline RSA-verifying mock merchant
```

The site serves `ads.txt` and makes no advertising or analytics requests.

## Pro pack assembly

Run `npm run pack:pro` to assemble the private engineering pack in `.pro-pack/`, or supply a custom directory with `npm run pack:pro -- /path/to/output`. The pack contains the 84 vendored MIT DESIGN.md files and their token and agent-rule sets, the interaction component kit, and the 156-point audit. The build creates a deterministic ZIP encoded in an ignored server module, which the authorized download Function serves directly. The static output contains no ZIP.

The production build publishes Simplified Chinese under `/zh/` with matching
static English routes. To refresh the source dictionaries, run
`npx astro build && node scripts/build-localized-pages.mjs --extract`, then
translate `src/i18n/en.json` and `src/i18n/brands-en.json` with
`translate-i18n`. The CLI writes `zh.json` for either input. Use a separate
output directory for the brand run and copy its result to
`src/i18n/brands-zh.json`. Review the generated text before running `npm test`.
