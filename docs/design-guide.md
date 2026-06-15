# Weekly Report Design System

## 1. Visual Theme

This product should feel like a professional government reporting workstation, not a marketing page and not a consumer app. The visual direction is:

- Reference HTML as the layout mood baseline: blue business header, pale workbench background, white paper preview, compact form editing.
- IBM-style enterprise discipline for chrome: restrained accent use, stronger structure, less decorative noise.
- Airtable-style operational clarity for editor surfaces: dense but readable controls, obvious grouping, practical spacing.

The emotional goal is "serious, efficient, trustworthy, export-ready".

## 2. Core Principles

- Prioritize clarity over ornament.
- Keep the editor visually dense, but never cramped.
- Treat the preview area as a document artifact, not a generic phone mockup.
- Use color to signal hierarchy and action, not as decoration everywhere.
- Preserve a strong distinction between:
  - app chrome
  - editing workspace
  - exported document preview

## 3. Color System

### Light Theme

- Primary blue: `#1e3a8a`
- Primary blue bright: `#2563eb`
- Page background: `#eef2f6`
- Workspace background: `#f6f8fb`
- Card background: `#ffffff`
- Subtle panel background: `#f8fafc`
- Border: `#d8dee8`
- Text strong: `#162033`
- Text secondary: `#556074`
- Success: `#059669`
- Warning/export PDF: `#f97316`
- Danger: `#dc2626`

### Dark Theme

- Page background: `#0b1220`
- Workspace background: `#0f172a`
- Card background: `#111c31`
- Deep card background: `#09111f`
- Border: `#22304a`
- Text strong: `#e8eef9`
- Text secondary: `#9fb0c9`
- Primary blue bright: `#4f8cff`

## 4. Typography

- Use a modern Chinese sans serif with a stable gov-tech feeling.
- Page title: 17-18px, semibold.
- Section titles: 14-16px, semibold.
- Body text: 13-14px.
- Field labels: 11-12px.
- Meta badges: 10-11px.

Rules:

- Avoid oversized display typography in the editor.
- Keep labels compact and aligned.
- Use stronger contrast for editable titles than for helper text.

## 5. Shape and Depth

- Corners should be restrained: mostly `10px` to `14px`.
- Main work cards may use `16px` to `20px`.
- Avoid overly pill-shaped large containers except for small badges and segmented controls.
- Shadows should be soft and shallow in light mode.
- In dark mode, prefer contrast through borders and tonal layers over large glows.

## 6. Layout Rules

### App Shell

- Top navbar stays compact and premium.
- Three-column editor layout remains:
  - left TOC/navigation
  - center editor
  - right preview/export

### TOC Sidebar

- Behave like a navigation rail plus structured tree.
- Strong background separation from editor.
- Active item should be obvious through fill and text contrast, not only border.

### Editor Column

- Header tools should read like a toolbar, not a pile of buttons.
- Report header card should feel like a form header block.
- Section cards should stack with stable spacing and minimal visual chaos.

### Preview Column

- The preview wrapper should feel like a paper staging zone.
- Export buttons belong to the tool area, not the document itself.
- The document preview should stay brighter than the surrounding workbench in both themes.

## 7. Component Rules

### Buttons

- Primary save/export actions use filled color.
- Secondary actions use subdued dark/light neutrals.
- Destructive actions should never look primary.
- Keep icon + text spacing tight and consistent.

### Inputs

- Inputs must look clearly editable.
- Input fill should be slightly distinct from surrounding cards.
- Focus state uses blue border/ring, never heavy glow.

### Cards

- Use 3 surface tiers only:
  - base workspace
  - standard card
  - muted inset panel

Do not invent extra glassy layers unless necessary.

### Tags and Progress

- Progress chips should be compact and data-like.
- Color badges should be informative, not candy-like.

## 8. Preview Content Styling

- Section title bars should be cleaner and more document-like than app cards.
- Level 1 headings should feel official.
- Level 2 and 3 blocks can use pale tinted backgrounds, but keep them subtle.
- Keep document content readable first; decorative gradients are limited to the top banner.

## 9. Do Not

- Do not mix too many accent colors in app chrome.
- Do not let editor cards become bright white islands in dark mode.
- Do not use overly playful gradients inside the editor workspace.
- Do not make the system feel like a slide designer or poster generator.
- Do not let spacing vary wildly between similar controls.

## 10. Specific Recommendations For This Project

- Move the visual language closer to "IBM shell + Airtable editor + reference HTML preview".
- Reduce roundedness in toolbar and editing controls slightly.
- Reduce the number of competing button styles in the editor header.
- Strengthen the distinction between default sample content and user data areas.
- Consider giving the preview paper a more formal A4/briefing-paper staging feel instead of a strong mobile-device feeling.

## 11. Future Change Filter

Any new UI change should pass these checks:

1. Does it improve reporting efficiency?
2. Does it look professional in both light and dark modes?
3. Does it preserve document seriousness?
4. Does it reduce visual noise instead of adding novelty?
5. Would this still feel appropriate for a government weekly briefing workflow?
