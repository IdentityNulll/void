# VOID / FORM — design notes

## The one idea
**Conservation of mass.** Void and form are a single quantity split two ways. Whatever you give
to one, you take from the other. The site is built as an exhibition in five rooms, and every
interaction is a variation on that exchange: pointer position moves weight between two words,
the cursor bends space, the visitor erodes letters, and at the end the lights go out and only
the visitor's own light is left.

## Identity
| | |
|---|---|
| Ink | `#080808` almost black, the default ground |
| Paper | `#F0F0EC` off-white, used for inverted rooms and interruptions |
| Violet | `#6038C8` used sparingly: the axis, one interruption per room, active state |
| Lavender | `#A99AD8` secondary annotation colour, never as a fill |

**Type**
- *Anybody Variable* (wdth 50–150, wght 100–900): the "form". It is treated as a material,
  with width and weight driven live by the pointer.
- *Instrument Serif* (roman + italic): the curator's voice, used for wall-label titles and asides.
- *IBM Plex Mono*: the instrument. Coordinates, catalogue numbers, measurements.

**Motif: the slash.** The `/` in the title sets one angle (62°). It is reused as the line that
masks transitions, the hairline that leads into each room, and the wipe on the index overlay.

## Rooms
| Room | Name | Composition | Primary interaction |
|---|---|---|---|
| 00 | Antechamber | Two words in diagonal tension across a visible grid, with technical annotations at the edges | Pointer x moves mass from VOID to FORM through the width and weight axes; letters go hollow on hover |
| I | Fragments | Five exhibits hung at different heights and widths, each with a museum wall label | Lines bent by gravity, a dithered letter you erode, glyphs that rearrange, an echo tunnel, an empty frame |
| II | Distortion | Pinned, inverted (paper ground); the whole room is one typographic field | Lens magnifies and displaces letters; scroll adds a shear wave; a click sends a shockwave |
| III | Composition | Editorial spread: overlapping serif and sans, a violet block interrupting the grid | Layers scroll at different speeds so their overlaps change; keywords open marginal footnotes |
| IV | Exit | The lights dim; the visitor's cursor becomes the only light | A flashlight reveals the closing wall text and a ticket that measures the visit |

## Choreography
1. Loader (about 1.6 s, skippable): a counter and a registration mark, then a horizontal slit opens onto the room.
2. Intro: letters rise through masks; the width axis breathes from 50 to its live value; annotations decode.
3. Scrolling out of the antechamber pulls VOID and FORM apart, and the slash stands upright to become the hairline of Room I.
4. Each fragment enters through a clip-path wipe along the slash angle.
5. Room II is revealed by a diagonal mask and pins while the field moves under scroll.
6. Room III uses parallax layers. Room IV dims in stages.

## Hidden details
- Type `void` to invert the whole exhibition.
- Click the slash three times.
- Stay idle in the antechamber and the form begins to decay.
- The empty frame in Room I eventually thanks you for looking.
- The exit ticket counts your visits, time, clicks and the metres your cursor travelled.
- There is a message in the console.

## Architecture
```
src/lib        pointer store, environment flags, visitor stats, palette, smooth scroll
src/hooks      useCanvasLoop (DPR-aware resize, runs only while in view), useScramble
src/components cursor, loader, HUD, index overlay, magnetic, scramble text, wall label
src/sections   Intro, Fragments, Distortion, Composition, Exit
src/fragments  LineField, Erosion, IndexOfForms, Echo, Silence
```
Three.js is deliberately left out. The concept is typographic and planar, so a 3D object would
only be decoration.
