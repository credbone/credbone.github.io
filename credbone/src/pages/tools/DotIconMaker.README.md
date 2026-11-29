# Dot Icon Maker

Draw icons on a 16×16 dot grid in three dot sizes (or start from a pre-designed icon), watch them in a floating live preview, and export them as SVG or raw dot data.

Route: `/Tools/DotIconMaker`

## Where it's registered

| Place | File |
|---|---|
| Route | `pages/tools/index.tsx` (`<Route path="DotIconMaker" element={<DotIconMaker />} />`) |
| Tools list | `pages/tools/toolData.ts` (listed as "Icon Creator", `new:""`) |
| Search | `pages/search/routesData.ts` |
| Page title | `components/TitleUpdater.tsx` ("Dot Icon Maker", header "Icon Maker") |
| Sitemap | `public/sitemap.xml` |

## Files

| File | Role |
|---|---|
| `pages/tools/DotIconMaker.tsx` | The page. Owns every setting and passes it to the editor as props: pencil/eraser, dot size, guides, symmetry, animation. Layout: one scrolling column (title + description, `DotToolControls`, dotted separator, editor) plus a floating bottom toolbar and the floating preview. |
| `template/dotDisplayEdit.tsx` | The editor (`forwardRef`). Grid, drawing, import modal and the export functions. Also exports `DotToolControls` (the Pencil/Eraser pill in Simple Paint's style plus the S/M/L size pill), `DotEditorMenu` (the "…" menu items), the types `CursorSize` / `EncodedDot`, and `DotDisplayEditHandle`. |
| `template/useDotSprings.ts` | Spring motion for the grid: hover bounce, paint pop, erase collapse and the wave that pushes neighbors. Writes straight to the circles' `transform` (no React re-renders) and sleeps once everything is at rest. Tuning constants are at the top. Turned off with the Animation setting. |
| `template/dotDisplay.tsx` | Read-only dot icon (`activeIndexes` for a preset set, or `activeDots` for the live map). `size` is a number or `"fit"`. Used by the preset strip, the preview card and the tool thumbnails. |
| `pages/tools/dotIcon.ts` | Preset dot sets (`arrow`, `sun`, `gear`, `moon`, `mail`, plus many more used elsewhere, e.g. the tool thumbnails). |
| `components/FloatingPip.tsx` | Reusable floating picture-in-picture card. The preview card uses it. See below. |
| `pages/tools/PathBuilder/Panel.tsx` | Home of `SheetCloseButton` (the button that ends a bottom sheet), imported from there. |

## Dot format

- Index `row * 16 + col`, 0–255. The viewBox is 160 (`CELL = 10`).
- A dot's size rides on the number: `index` is medium (r 4), `index.2` is small (r 2), `index.3` is large (r 6). Example: `115.2, 131.2, 71`.
- Presets in `dotIcon.ts` are `Set<number>`s in that format. The page turns them into the string form with `encodeSet` and passes it as `predefinedEncodedDots`.
- **Import** (modal, "…" → Import) takes the same comma-separated list. **Copy Matrix** (Export) writes it.

## Data flow

```
DotIconMaker (page state)
   ├─ settings ─► DotDisplayEdit props (isEraserActive, cursorSize, showGuides, isSymmetry, isAnimated)
   ├─ preset pick ─► encodedDots ─► predefinedEncodedDots (cleared for a tick so the same preset reloads)
   ├─ editorRef (DotDisplayEditHandle) ─► newIcon / downloadSVG / copySVG / copyRawData / openImport (toolbar)
   └─ activeDots ◄─ onDotsChange ─ editor ─► preview card (DotDisplay activeDots)
onNewIcon / onStartEdit ─► selected = -1 (no preset highlighted once you edit)
```

## Page layout

- **Header:** title "Draw and Export Dotted Icons" (hero, `data-text-clamp="36"`) and a short description. Then `DotToolControls`, a dotted separator and the editor.
- **Floating toolbar** (bottom center, Path Builder's frame): New · Export | Pre-designed · Preview | "…". Icons at size 20, stroke 1.5: `Plus`, credIcons `IconShare`, `IconShapes`, `IconEye` / `IconEyeOff` (shows the preview's current state), `Ellipsis`. Tooltips are off while their popover is open (`toolbarOpen`). Opening one popover closes the others (`setToolbarItemOpen`). A 70px spacer under the column keeps the editor clear of the toolbar.
- **Popovers.** All become bottom sheets on mobile devices (the Popover's `isMobile` check, not width).
  - Export and "…" go through `renderToolbarItem` (menu frame: `data-space="5"`, radius 20, 240 wide, MenuItem list, a **Close** `SheetCloseButton` in the sheet).
  - **Pre-designed** is written out inline (its own `Popover` block). Its frame has no padding of its own (`data-space="0"` plus `bottomsheetProps={{ "data-space": "0" }}`). The content sets it: top/bottom 15 on desktop and 20 in the sheet, sides 20 on the header and the Done button. The preset strip runs edge to edge and scrolls sideways (`Scroll`, wheel enabled, arrows hidden) with its own 20 inset.
  - The strip's sliding selection background (`data-name="grid-indicator"`, transition in `navigation.css`, `main-alpha-15`) is measured from the strip (`popoverGrid` callback ref, because the strip only mounts while the popover is open). Picking a tile scrolls it to the center.
- **"…" menu** (`DotEditorMenu`): Guides, Symmetry, Animation, Import. Symmetry and Animation confirm with a snackbar in the snackbar demo's "settings" format (name at 60%, On/Off bold). Each has its own source (`dot-symmetry`, `dot-animation`), so a new message replaces that setting's last one.
- **Preview card:** a `FloatingPip` over the page (every width). It shows a 150-wide card with "Preview", a line of text, the live `DotDisplay`, and an **Invert Colors** button. Invert flips between `text` and `context` colors: `data-background` and `data-color`, plus the `data-backdrop="20-text"` / `"20-context"` blur (75% tint, `control.css`, flips with the theme). Inverted is the default.

## FloatingPip

- Absolutely positioned over its nearest positioned parent (`data-contain` or `data-position="relative"`). Free drag anywhere, kept `inset` (20) from every edge. `insetBottom` (100 here) sets the default distance from the bottom to clear the toolbar. It starts bottom-right.
- **Throw:** on release it coasts with the pointer's speed (`VELOCITY_WINDOW` 80ms, `FRICTION` 0.85 per 16ms, `MAX_SPEED` 2.5, `MIN_SPEED` 0.05 px/ms). An edge stops that axis. Pressing mid-glide catches it (and that press isn't a tap). Skipped under `prefers-reduced-motion`.
- **Position** is kept as a distance from the nearer side on each axis (`PipPlacement`), so a card near the right edge stays there when the parent resizes.
- **Pointer capture starts only once a drag passes 5px** (`DRAG_THRESHOLD`), so buttons inside the card still get their clicks.
- `onTap` is optional. Without it the card isn't focusable and has no button role. The Dot Icon Maker doesn't use it: inverting is on the button inside.
- Hidden (`data-opacity="0"`) until the parent and the card are measured (ResizeObserver on both).

## Interactions

- **Draw:** one pointer handler for mouse, touch and pen. A stroke walks every cell between moves (Bresenham), so fast strokes leave no gaps. Pencil strokes paint, eraser strokes erase.
- **Click a same-size dot with the pencil:** removes it, applied on release and cancelled if the pointer moves to another cell (`strokeRef.toggle`).
- **Symmetry:** also paints the mirrored cell (left/right). Hover shows a lighter mirrored ghost.
- **Size buttons (S/M/L)** switch back to the pencil. **New** clears the grid and switches back to the pencil.
- **Preview:** drag or throw it anywhere. Invert Colors flips it. The toolbar eye shows or hides it.

## Saved settings (localStorage)

Each one is saved only when you change it, never on load, and all are cleared by the global reset in `pages/settings.tsx` (`handleReset`).

| Key | Value | Default until changed |
|---|---|---|
| `dotEditor_preview` | `"on"` / `"off"`, the toolbar eye | off up to 600px wide, on above |
| `dotEditor_previewPosition` | JSON `PipPlacement`, saved when a drag or throw ends | bottom-right (20 from the right, 100 from the bottom) |
| `dotEditor_animation` | `"on"` / `"off"`, "…" → Animation | on |

Guides, symmetry, tool and dot size aren't saved.

## Known issues / TODO

1. **Restyle the S/M/L size pill** to match the new Pencil/Eraser pill (Simple Paint style). Only the tool pill was converted.
2. **Header and tool row width.** They span the full content width (max 1200) while the canvas is narrower. Consider capping them so they line up with the canvas.
3. **`SheetCloseButton` lives in `PathBuilder/Panel.tsx`** but is now used by Dot Icon Maker, Avatar Maker, Pattern Maker, Blob Generator and Color Mixer. Move it to `components/` (e.g. `components/inputs/`).
4. **`IconMoreHoriz` in `credIcons.tsx` draws vertical dots.** Rename it (the toolbar uses lucide `Ellipsis` instead).
5. **Naming mismatch:** the tools list calls it "Icon Creator", the page title "Dot Icon Maker", the header "Icon Maker".
6. **Preset reload hack:** `handleClick` clears `encodedDots` and sets it again on a `setTimeout(0)` so picking the same preset twice reloads it. A key or an explicit "load" call on the handle would be cleaner.
7. **Preset strip only shows 5 of the sets** in `dotIcon.ts` (`buttonData`). The others are used for thumbnails; add more here if wanted.
8. **Preview card copy.** The line is still "Your edits and icons update here live." Suggested replacements: "Live Preview" / "Every dot, as it'll look." or "Actual Size" / "How your icon reads small."
9. ~~Dead attribute on the strip indicator~~ Fixed (2026-11-29): the undefined `data-pointer-events="none"` was removed; `data-pointer-event="none"` stays.
10. **Type-check:** `npx tsc --noEmit` fails on `tsconfig.json`'s `"moduleResolution": "bundler"` with TypeScript 4.9. Use a standalone config with `"node"` resolution (see the Path Builder README, item 8).
