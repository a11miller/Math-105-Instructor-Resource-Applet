# Accessibility

**Target:** WCAG 2.2 Level AA. Version 1.0.0, checked 2026-12-10.

## What the app does

- Every chart has a "Show as table" view, an SVG title and description, and a one-sentence text summary that is announced when results change.
- Groups, series, parties, and players are told apart by labels, letters, shapes, line or border styles, and patterns, never by color alone.
- Every input has a visible label and accepts typing; no action requires dragging. The District Grid is fully keyboard-operable (arrow keys move, number keys assign a district, 0 clears), and each square's name starts with its visible text.
- Nothing moves on its own: simulations run only when asked, the Moving Knife is a table of stop points, and there are no timers.
- Projector mode uses large text (at least 28 px on common classroom resolutions) and large targets; arrow keys move between slides, R reveals answers, and Escape returns to Instructor mode.
- Pages reflow at 320 CSS pixels and at 200% zoom; wide tables scroll inside their own region.
- A skip link is the first stop on every page, and focus moves to the main content after navigation. No element uses a positive tabindex.
- Formulas are shown as MathML with a plain-text version.
- If the browser blocks storage (for example inside some embedded frames), the app still works; changes are kept for the session.

## How it was checked (release audit, 2026-12-10)

| Check | Scope | Result |
|---|---|---|
| axe-core 4.14.1, WCAG 2.0, 2.1, and 2.2 A and AA rules | 92 views: all 35 lessons, student handouts, Projector slides, combined plans, all 8 tools, 13 presets, and the other pages | 0 violations |
| Reflow at 320 CSS pixels | 22 views, including every tool | No horizontal scrolling |
| 200% zoom (1280 × 720 window: 640 × 360 CSS pixels at 2× scale) | 22 views | No horizontal scrolling; header controls on screen |
| Keyboard | Skip link, lesson tabs (arrow keys), Projector (←, →, R, Escape), District Grid, answer reveal (Enter) | All pass |
| Projector readability | 1024 × 768, 1280 × 720, 1920 × 1080 | Smallest slide text 29 px; no color-contrast violations |
| Storage blocked | Six views with every localStorage access throwing an error | Views render; no script errors |
| Embedded in a frame | Blackboard embed code with `title` | axe frame-title rules pass |

## Known limitations and pending manual checks

- Some archive files are scanned or handwritten; the Resource Explorer marks them "image-only", and lessons name an accessible alternative.
- Screen-reader testing (NVDA and VoiceOver) and a check on a real classroom projector are still to be done by a person; they are on the release checklist.
- Automated tools cannot judge everything (for example, whether every text alternative is meaningful). Report any barrier you find.

To report a barrier, contact the Math 105 coordinator through the instructor Blackboard page.
