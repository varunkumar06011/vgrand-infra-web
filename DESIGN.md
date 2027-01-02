# V Grand Infra: design rules

Everything visual comes from the three projects.

**Colour** (`tailwind.config.js`)
- `night` #1b1d3a: text, menu, dark sections. `haze` #f5f6fb / #e8eaf4: page and band backgrounds.
- `rust` #b1441a, from Tripura's screens: primary buttons and "you are here" in the menu.
- `timber` #c58d4f, from Elite Homes' louvres: picture slats, accents on dark. `leaf` #1f7a48, from the hospital: success only.
- Skies: `.sky-morning`, `.sky-dusk`, `.sky-night`. Page headers use the morning sky.

**Type**: Anek Latin and Anek Telugu, one family for both scripts. Headlines are widened (`font-stretch: 116%`), body is regular.

**Shape**: square corners (3px on controls). Circles are for step numbers and control buttons. Ruled lists, not cards. No small labels above headings.

**Motion**: GSAP only on public pages, and only with a reason.
- Home: the scale model (`src/components/estate`), driven by scroll. One set piece; keep everything around it still.
- Menu: a lift. On a page change the car's doors shut, it rides to the new entry and the doors open; on phones two panels close and open (`LiftMenu.tsx`). Home is at the bottom.
- Page change: the new page comes down into view when riding up, and up when riding down (`RouteHandler.tsx`).
- Pictures: timber slats turn open once (`ui/LouvreImage.tsx`). Floor plan grows into a model (`walkthrough/PlanModel.tsx`).
- With reduced motion, data saver or no WebGL, the home page shows stills from `public/images/model`.

**Adding things**
- A page: add it to `src/data/nav.ts`; the menu and footer follow.
- A project hidden from lists: `UNLISTED` in `src/lib/mergeProjects.ts`.
- The scale model has exactly three buildings (`estate/buildings.ts`); they are illustrations, not survey models.
