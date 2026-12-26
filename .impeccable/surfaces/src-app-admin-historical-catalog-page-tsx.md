---
version: 4
slug: "src-app-admin-historical-catalog-page-tsx"
primary_target: "src/app/admin/historical-catalog/page.tsx"
related_targets: ["src/components/features/historicalCatalogMapLibre.tsx","src/components/layout/app-shell.tsx","src/components/layout/top-bar.tsx","src/components/layout/app-sidebar.tsx","src/components/features/catalogSearch.tsx","src/components/features/mapLayersControl.tsx","src/components/features/earthquakeListPanel.tsx"]
---

# Surface brief: Pagsubay shell and Historical Catalog

- **Scope:** every signed-in screen, meaning the shell (top bar and sidebar) for /admin, /super-admin and /user. That covers the Historical Catalog map (the primary surface), User Management, KYC Management, Settings and the title-only pages, plus Login and Registration.
- **Mode:** Operate.
- **Audience and job:** PHIVOLCS staff and invited partners find a month's earthquakes around a region, open a quake's felt reports, and compare an epicenter estimate with the published epicenter. Super admins also review accounts and KYC.
- **Constraints:**
  - Pagsubay's colours, Roboto and the PHIVOLCS logo stay.
  - HazardHunterPH layout and feel (pinned by the user).
  - Routes, behaviour, data and facts don't change.
  - Title-only pages stay title-only.
  - The GEM credit stays on the map.
- **Open decisions:** none.

## Direction contract (round 2, 2026-12-26)

Round 1 put the page links in the top bar and every map tool in the left sidebar. The user didn't like that sidebar and header. Round 2 is a layout change inside the same visual world (DESIGN.md's colours, type, section bars and quake token are unchanged).

In the user's words: "return the options to the sidebar and instead make the dropdowns like the active faults, population and soil types … have the reports on the right side, leaving only the controls on the left sidebar … have the regions and the months and the radius and the search bar on the header like the previous design".

The user's answers to the layout questions:
- **Layout:** "Pages left, controls on top". The sky top bar holds the region search, radius, month and Confirm; the left sidebar lists the pages, then the map layers as dropdowns.
- **Dropdowns:** "One dropdown per layer". Each layer is one row with its own on/off checkbox; its arrow expands its description and legend, like HazardHunterPH's rows.
- **Right panel:** "List, then report". The panel shows the month's earthquakes; clicking one opens its report in the same panel, with a Back button and the < > arrows.

## Round 3 changes (2026-12-26), on top of round 2

In the user's words: "Make the historical catalog sa dropdown containing a display options dropdown containing all display options on radion buttons return the user profile at the bottom of the left sidebar and make a closing option for the right sidebar and remove the color of the header".

The user's answer to the radio question: "One layer at a time". Active faults, Population, Soil types and None are one radio group; choosing Population or Soil types hides the fault lines.

- **Top bar:** white with a slate hairline, not sky. The brand block's right edge continues the sidebar's border. The search fields take the standard input look (Outline Slate border, Focus Sky border and 20% ring on focus). Confirm is a secondary (outlined) button while nothing waits and turns Survey Sky primary while a typed radius waits. The account menu leaves the top bar.
- **Left sidebar, map page:** "Historical Catalog" (the current page) is a dropdown. Inside it, "Display options" is a dropdown holding the radio group (None, Active faults, Population, Soil types) and the chosen layer's description and legend. Both start open. The layer choice is kept while moving between pages. On other pages Historical Catalog is a plain link.
- **Left sidebar foot:** Settings and Log out, then the user's profile (initials, name, role) as the last thing in the sidebar.
- **Right panel:** its top section bar carries a collapse button at the right end. Closed, the map takes the room, and an "Earthquakes" control at the map's top-right brings the panel back. Opening a pin or a place reopens it.

## Round 4 changes (2026-12-26), on top of round 3

In the user's words: "Can we give the headers a transparent background? and also the right panel should cover the whole length".

The user's answers: the headers are the panel's section bars ("Panel section bars"), and the panel covers the whole length as "Full height, top to bottom".

- **Section bars:** no fill. The same 13px bold capitals, in Ink Slate on the panel's white, marked out by hairlines: one under a panel's title bar, one above and one below a group's bar. They run the panel's full width; the 6px frame around the old sky bands goes. Back and the close button turn slate: a Wash Slate hover, a Hairline Slate press, the sky focus outline.
- **Panel title bar:** 56px from 1024px, so its line carries on the top bar's; 44px below that.
- **Right panel:** from 1024px a column the whole height of the window at its right edge. The top bar (brand block and search) spans only the sidebar and the map, and runs the full width while the panel is tucked away. Below 1024px the panel stays under the map.
- **Search fields:** laid out by the room the bar gives them, not by the window: one line from 620px of bar (where the region field still gets 200px), two pairs below that; field icons and the wider radius and month from 960px. With the panel open, the fields pair up on two lines from 1024px to about 1195px. A region name the field cuts short shows in full on hover.
- **Pages without the panel** (finish review): from 1024px the top bar is just the brand block, heading the sidebar, and the slate page runs to the top of the window; an empty white band no longer crosses the top.
- **Management tables on a phone** (finish review): only Manage stays pinned while a table scrolls sideways; Status joins it from 640px.

**THESIS:** HazardHunterPH's working map, in Pagsubay's sky and red. You ask in the top bar, read on the right, and navigate and set layers on the left. The map stays the whole middle of the page. It refuses the floating-card dashboard where controls hover over the map.

**OWN-WORLD:** unchanged from round 1. See DESIGN.md.

**STORY:**
1. In the top bar, pick a region, set a radius and a month, and press Confirm (a region or month applies at once; Confirm applies a typed radius). While a typed radius waits, Confirm keeps its one-word label (so the fields beside it never shift) but turns from outlined to Survey Sky primary, the map chip says "Press Confirm to search within 40 km.", and the button's accessible name is "Confirm 40 km".
2. Read the month's quakes in the right panel, as a list under a month pager, and as pins on the map.
3. Open one: its report replaces the list, and Back returns to it.
4. From the report, explore its intensities or the estimate, and Back returns to the report.
5. Switch pages, or choose the map layer, from the left sidebar.

**FIRST VIEWPORT (1024px and up):**
- **Top bar:** white with a hairline, over the sidebar and the map only. The brand block as wide as the sidebar (256px at 1024, 288px from 1280), then the search (region, radius, month, Confirm). 56px while the fields fit on one line; with the panel open up to about 1195px they take two lines (105px).
- **Sidebar:** the page links, Historical Catalog opening into Display options (the radio group None, Active faults, Population, Soil types, then the chosen layer's description and legend); at the foot Settings, Log out and the profile.
- **Map:** in the middle, with square zoom controls top-left and a dark hint chip top-centre naming the next step; while the panel is tucked away, an "Earthquakes" button top-right brings it back.
- **Right panel:** a column the whole height of the window, 320px at 1024, 360px from 1280. Its title bar (56px, a hairline under it, Back at the left end where there is one, the close button at the right) carries on the top bar's line. The EARTHQUAKES list under a month pager, or the report, location details or intensity map in its place. Groups inside it are headed by transparent bars between hairlines.
- **Primary action:** Confirm.

**ADAPTATION (below 1024px):**
- The search fields drop to a row under the top bar: one line where the bar has 620px, and narrower than that region and radius, then month and Confirm.
- The sidebar becomes a drawer opened from the top bar's Menu button, covering the map and the panel.
- The right panel docks under the map, sharing the height with it 45 to 55, with a 44px title bar; its close button tucks it away downward, and the map takes the room without its content moving. The "Earthquakes" button that brings it back is 44px tall and shows only its icon on a phone.

**FORM:** seed: none (pinned). Signature move unchanged: the quake token, drawn the same way on the pin, the list row and the report header, with hover and selection linked between list and map.

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
