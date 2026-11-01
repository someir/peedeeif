# peedeeif: Design Brief (v1, proposed palette: change before Stage 1 UI work if desired)

**Feel:** calm, fast, trustworthy. A utility, not a marketing site.
**Users:** people on laptops and phones who want a quick PDF job done.

## Colours
| Name | Hex | Use |
|---|---|---|
| Ink | #0F172A | Body text, headings |
| Paper | #F8FAFC | Page background |
| Teal | #0F766E | Main buttons, links, active states |
| Teal Dark | #115E59 | Button hover |
| Amber | #F59E0B | Small highlights only, never body text. Text on amber is Ink. |
| Border | #E2E8F0 | Lines, card borders |
| Success | #15803D | Done messages |
| Danger | #B91C1C | Errors |
Text and buttons must meet WCAG AA contrast.

## Fonts
- Inter for everything. Body 16px minimum on phones.
- JetBrains Mono for file names, commit IDs and code.
- Load both with next/font, not from a CDN.

## Components
| Element | Rule |
|---|---|
| Buttons | Teal, rounded, one main button per screen. Secondary buttons are outlined. |
| Upload zone | Large dashed box, icon, "Drop PDFs here or choose files". Highlights on drag. Progress bar under each file. |
| Forms | One field per line, labels above, large inputs, errors under the field. |
| Tool grid | Four cards: icon, name, one sentence. |
| Logo | Text wordmark "peedeeif", lowercase, top left on every page. No icon in v1. |
| Layout | Phone first. Max content width about 960 px. Light mode only in v1. |
| Icons | lucide-react only. |
| Motion | Minimal. Respect "reduce motion". |

## Words on screen
Plain and direct: "Merge PDFs", "Choose files", "Download". Errors say what
happened and what to do next.

**Privacy wording must be true:** on the tool screens say "Processed on your
device." On any step that uploads a file (Save, Commit), say so plainly before
the user confirms.

## Accessibility
Keyboard reachable, visible focus, labelled inputs, upload zone works without a
mouse, status messages announced to screen readers.
