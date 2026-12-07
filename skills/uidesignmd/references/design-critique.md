# UI critique vocabulary

Choose the verb that matches the request. Begin with the affected flow and its locked design direction.
Run `audit_ui_code({code, framework})` on the relevant source and `check_color_contrast` on actual
foreground/background pairs or a bounded CSS token set. Inspect the rendered state to verify the result.

| Command | Scope | MCP calls and evidence |
| --- | --- | --- |
| `critique` | Explain anything that weakens hierarchy, comprehension, or completion. | Use `audit_ui_code` and `check_color_contrast` as evidence. Rank findings by task impact and point to the screen or control. |
| `audit` | Find reproducible accessibility, layout, and implementation defects. | Run `audit_ui_code` on the component and `check_color_contrast` for each relevant theme. Give the line, rendering conditions, and fix. |
| `polish` | Refine spacing, focus, press feedback, and small state transitions. | Use `audit_ui_code` for motion and focus patterns and `check_color_contrast` for state colors. Recheck keyboard, reduced motion, and layout stability. |
| `bolder` | Strengthen the primary action or content hierarchy using existing tokens. | Check new pairings with `check_color_contrast` and the changed section with `audit_ui_code`. Compare reading order at desktop and 375 px. |
| `quieter` | Reduce competing accents, shadows, and motion without hiding important signals. | Recheck subdued colors with `check_color_contrast` and use `audit_ui_code` for focus and motion. Verify selected and error states remain distinct. |
| `de-slop` | Replace stock-looking choices that obscure product-specific content. Accept `anti-slop` as an alias. | Use `audit_anti_ai_slop` for relevant rules, `audit_ui_code` for affected markup, and `check_color_contrast` for changed pairs. |

## Visual checks

| Pattern | What to inspect | Candidate fix |
| --- | --- | --- |
| Generic purple glow and glass behind text | Readability over the entire hero at both widths | Use the reference's surface and one action accent |
| Repeated nested cards and pills | Whether extra contours communicate grouping or state | Flatten layout and align related content |
| Symmetric grid for unlike content | Which item should be read or used first | Give the primary item appropriate space and type weight |
| Vague claims and filler badges | Whether each line explains a real action or capability | Use the product's actual terminology and inputs |
| Unlabelled icons and focus hidden under hover styles | Keyboard and touch affordances | Name actions and give each visible focus and pressed states |
| Always-on movement or changing button width | Reading stability, focus, and reduced motion | Animate feedback in a reserved footprint with a static reduced-motion state |

For review-only requests, return findings and suggested changes. When implementation is requested,
preserve application behavior, then rerun the checks on the changed route and record the browser evidence.
