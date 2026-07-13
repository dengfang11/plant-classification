# Design

## Intent
The product is a compact identification instrument dressed as a premium natural history archive. It should feel like a dark lacquered specimen desk with bright archival sheets, not like a generic green nature site.

## Color
Use OKLCH throughout.

- `--ink`: near-black botanical ink for body copy.
- `--bg`: pure white for content clarity.
- `--shell`: near-black for the application chrome and specimen-desk atmosphere.
- `--surface`: clean archival sheet white.
- `--surface-tint`: a faint green-tinted panel surface for grouped controls.
- `--primary`: moss green anchored near the impeccable seed hue.
- `--primary-dark`: deep conservatory green for active controls and strong accents.
- `--accent`: aged copper for evidence marks and specimen numbers.
- `--danger`, `--warning`, `--success`: semantic states used sparingly.

The page may use dark chrome around light working surfaces, but form fields and dense reading areas should stay light for legibility.

## Typography
Use local system font stacks only for offline reliability:

- UI and body: `ui-sans-serif`, `system-ui`, `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, sans-serif.
- Specimen codes and Latin names: `ui-serif`, `Georgia`, `Times New Roman`, serif.
- Measurements and score details: `ui-monospace`, `SFMono-Regular`, `Menlo`, monospace.

Product labels must stay readable and compact. Display styling is reserved for the title and specimen-like headings, not controls.

## Layout
Desktop layout uses a two-column workbench:

- Left: trait input panel with six fields, quick tokens, controls, and active query summary.
- Right: ranked results list, selected family detail, and taxonomy overview.

Mobile collapses into stacked sections with sticky search actions. Results always appear immediately after the input panel.

## Components
- Trait fields: labeled textareas with example chips and clear affordances.
- Result rows: ranked list with score, taxonomy, matched trait badges, and direct select action.
- Family detail: specimen sheet with Chinese name, Latin name, APG group, order, six trait sections, and special trait emphasis.
- Taxonomy navigation: compact filter chips for APG group and order.
- Utility controls: reset, sample query, export/copy evidence.

## Motion
Motion conveys state: result re-ranking, selected family changes, details opening, and active filters. Use 150-260ms transitions with easing. Respect `prefers-reduced-motion: reduce` by removing transform and long transitions.

## Accessibility
All controls require visible labels, focus rings, and keyboard operation. Form inputs must expose helper text. Results must announce count changes through an aria-live region. Maintain AA contrast and never depend on color alone for evidence.
