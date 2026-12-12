---
name: uidesignmd
description: Design or refine real web interfaces with UIDesignMD's MIT DESIGN.md catalog, tokens, motion snippets, icons, and UI audits. Use when choosing a visual direction, building a responsive page, or responding to critique, audit, polish, bolder, quieter, or de-slop requests.
---

# UIDesignMD

Carry a single visual direction from product intent through implementation and browser review.
On existing products, keep working routes, content, and interaction contracts unless the task changes them.

## Connect

Use the UIDesignMD Streamable HTTP MCP server at `https://uidesignmd.com/api/mcp`.
The [connection guide](https://uidesignmd.com/mcp/) includes configuration for Claude Code, Codex, and Cursor.
Installing the skill and connecting MCP are separate actions. Use an existing connection or configure it when requested.
When a client supports tools but lacks resource browsing, use `get_design_md` with `mode: "full"`.
Without MCP, open the public [DESIGN.md catalog](https://uidesignmd.com/design-md/), use its downloadable references,
and review the implementation locally. Record which automated checks could not run.

Call the names returned by `tools/list` on the connected server.
The v3 operations for exporting tokens and retrieving motion components are
`export_theme_tokens` and `get_interaction_snippet`.

## Read on demand

- [Taste and direction](references/taste-direction.md) for direction selection and browser checks.
- [UI critique vocabulary](references/design-critique.md) for a requested review or refinement.
- [DESIGN.md remix recipes](references/designmd-remix.md) when a single reference needs a defined secondary influence.

## Step 1 · Lock the visual direction

Identify the primary user, their main task, the surface they work on, and what the interface
needs to convey. For an existing product, inspect its working screens and tokens first.

1. Search with `search_design_systems` using a concrete product category, palette, or type signal.
2. Choose one catalog reference or one named recipe. Retrieve the selected reference with
   `get_design_md({slug, mode: "full"})` or `designmd://systems/{slug}`.
3. For a recipe, record its base and the single role assigned to the secondary reference.
   The base owns the token system. Apply the secondary reference at that named boundary.
4. State how the choice changes typography, spacing, color, and feedback on this particular screen.

Use the 84 MIT references from the UIDesignMD catalog as design sources.
References provide design guidance. Obtain any fonts, photography, or marks under their own terms.
Keep the reference slug and preserve its notice if you include the original document in a deliverable.

Write a short direction note before coding. Include the first action on the screen, the first
thing a visitor should notice, and one deliberate design trade-off. Tie each visual choice to
the flow, such as numeric readability in a ledger or comfortable line length in a documentation page.
If the brief already supplies a reference, use it to resolve the choice quickly within the catalog.

Derive the hierarchy from the product's content. Generic purple glow, glass panels, and an
unexamined Inter preset are poor defaults when they obscure the product's own visual grammar.

## Step 2 · Assemble tokens, layout, motion, and icons

Keep one set of semantic tokens for surface, text, action, border, and focus. Map each role
in both appearances and apply it through the project's existing styles or design system.

- Call `export_theme_tokens({slug, format})` for `tailwind-v4`, `shadcn`, or `css-vars`.
  Merge the result into the project's real token structure and record any substitutions.
- Use `generate_section_layout({section, designSystem, stack, appearance})` for a concrete section.
  Available sections include hero, bento, pricing, dashboard, auth, and docs.
- Use `compose_ui_blueprint({goal, designSystem, stack, interactions, guides})` when a flow needs
  a shared implementation brief. Give it a task and realistic content constraints.
- Use `search_icons({query, set, limit})` for a meaningful action or status. Keep a coherent icon
  family and preserve its license. Give icon-only controls an accessible name.
- Use `get_interaction_snippet({id})` for a selected motion pattern or search with `query`.
  Adapt the snippet to the project's actual state, event handling, and reduced-motion behavior.

A sample section provides structure. Replace sample copy, sample data, and sample links with
project content or the project's existing empty states. Connect actions to real application behavior.
Choose feedback according to frequency and purpose. Common keyboard actions should respond
immediately. State feedback should preserve element size and reading position.

Reserve space for media, fonts, copy feedback, and async content. Keep the layout stable
while content resolves. Match the project's dependency choices when integrating a snippet.

## Step 3 · Review and refine

Read the [critique vocabulary](references/design-critique.md) for the requested mode.
Begin with findings tied to a screen, control, or line of code.

1. Send the relevant HTML, JSX, or CSS to `audit_ui_code({code, framework})`.
   Limit the excerpt to the affected component and omit secrets and private data.
2. Run `check_color_contrast` on real text and surface pairs or on a small CSS token set.
   Include theme, focus, selected, error, and disabled states as relevant to the flow.
3. Treat tool findings as leads. Reproduce the visible issue and rank it by impact on the task.
4. Apply the chosen refinement when edits are requested, then repeat the affected checks.
5. Call **get_browser_gate_checklist** with an industry (software, tech, gaming, product,
   service, or place) and locale (en or zh). Run the returned Playwright script against
   the built preview at 1440, 1024, 768, and 390 px. Record physical tablet and phone checks
   separately. Keep live WebGL contexts at four or fewer and use static media on touch,
   narrow layouts, and reduced motion.

The code audit also flags common placeholder contact details, redundant figure captions,
competing hero headings or primary actions, and WebGL fallback clues. Measure runtime
behavior in the browser before marking the gate complete.

- Use `review_ux_copy_and_a11y` with `code`, optional `format` (auto, html, jsx, or text) and `locale` (en or zh) for line-level microcopy and accessibility findings. Use `strict: true` to also review explicit focus styling. Keep the broader engineering audit for layout, motion and runtime clues.
- Use `generate_design_handoff_spec` with `target` (modal, form, data-table, navigation, checkout, card-grid, or interactive-playground), optional `brandSlug` and `locale`. Verify the eight interaction states, breakpoint behavior and keyboard acceptance. For the playground, save the returned HTML and verify that changing controls updates both the specimen and exported prompt.
- 微文案与无障碍联合评审支持中英示例。研发交接规范支持选用 MIT 参考设计变量，交互实验可离线预览和导出 Prompt。感谢 Anthropic 的开源设计与交互实验工作流。[Apache 2.0 attribution](https://uidesignmd.com/licenses/anthropic-design-workflows.txt)

Use `critique` to explain where the hierarchy breaks down. Use `audit` to track verifiable issues.
Use `polish` for details such as focus, pressed feedback, and alignment. Use `bolder` to make the
primary decision easier to see. Use `quieter` to reduce competing emphasis. Treat `anti-slop`
as an alias for `de-slop` and check for a specific visual pattern before changing it.

Record the contrast pair and ratio for any color finding. If a calculated pair sits on a translucent
surface or a photograph, inspect the composed pixels in the actual browser state as well.

## Step 4 · Verify in the browser

Render the real route at desktop size and at 375 px. In each size, check light and dark themes.
Capture an initial view and the changed state when it demonstrates the user journey.

- Run the primary task with realistic content. Check the first action, result, and recovery.
- Check document overflow at 375 px. Inspect menus, dialogs, and long labels after interaction.
- Tab through the route. Check visible focus, keyboard operation, and focus restoration.
- Test pointer and touch press feedback. Confirm the control and surrounding content stay in place.
- Measure layout shifts from navigation through settled fonts and assets. Target zero unexpected CLS.
- Repeat relevant motion checks with reduced motion enabled.
- Read the console and record errors or blocked dependencies.

If a browser is unavailable, report that limit with the source-level checks you completed.
Finish with the chosen reference or recipe, the implemented routes or components,
and the viewport, theme, and interaction evidence.

## Check the connection

An HTTP client can verify read-only discovery without an account:

```sh
curl -fsS https://uidesignmd.com/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  --data '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

Check for `audit_ui_code`, `check_color_contrast`, and `annotations.readOnlyHint`.
Use this discovery response to confirm spelling and argument schemas before a tool call.

## Credits

Workflow inspiration from [taste-skill](https://github.com/Leonxlnx/taste-skill) (MIT),
[impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0), and
[awesome-claude-design](https://github.com/rohitg00/awesome-claude-design) (MIT).
