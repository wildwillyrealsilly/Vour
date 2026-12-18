# Tour styles

Agents pick a style when they create a tour (and can change it later under **Manage tours → Tour style**). A style sets the colours, headline and body fonts, and the card shape (corner roundness, tilt, shadow, outline) that visitors see. Words, icons and the order of cards never change.

The styles take their cue from the interior design directions leading designers are working in for 2026: warm earth tones and organic modern rooms, quiet Japandi minimalism, mid-century graphics, coastal blues, moody jewel-tone "colour drenching", joyful maximalism, and the return of soft pinks and lilacs.

| Style | Feels like | Colours | Fonts | Cards |
| --- | --- | --- | --- | --- |
| **Vour Original** | The deck's Wrapped look. Loud and joyful, great for open houses | Electric blue, tangerine, sunflower, aqua, magenta | Bricolage Grotesque / Lato | Rounded, tilted, shadowed |
| **Warm Earth** | Organic modern: plaster walls, warm wood, linen | Terracotta, wheat, sage, caramel, umber on oat | Fraunces / DM Sans | Very rounded, slight tilt |
| **Japandi Calm** | Quiet, minimal, Japanese-Scandinavian | Oat, ash wood, sage, charcoal, clay | Cormorant Garamond / Inter | Nearly square, straight, thin charcoal outline, no shadow |
| **Mid-Century Modern** | Retro and graphic, 1950s–60s | Mustard, teal, burnt orange, olive, teak on cream | Josefin Sans (all caps) / Lato | Medium round, playful tilt |
| **Coastal Chic** | Breezy beach or lake house | Navy, sea glass, sand, crisp white, blue-green | DM Serif Display / DM Sans | Rounded, gentle tilt |
| **Moody Jewel** | Dark and dramatic, luxury listings | Merlot, deep teal, plum, brass on near-black | Playfair Display italic / Lato | Sharp corners, straight, brass outline |
| **Maximalist Pop** | More is more: clashing brights, curvy furniture | Chartreuse, pink, cobalt, tangerine, turquoise | Bricolage Grotesque / DM Sans | Pillowy corners, big tilt |
| **Soft Blush** | Romantic and gentle, "soft kitchen" palette | Dusty pink, lilac, butter yellow, mauve, aubergine | Fraunces italic / DM Sans | Very rounded, slight tilt, flat |

Every text and background pair passes the WCAG AA contrast ratio of 4.5:1 (checked by `tests/themes.test.ts`), so visitors can read cards in bright rooms.

## Where the influences come from

- Earthy terracotta, clay, caramel and sage palettes, and moody merlot / oxblood / deep teal rooms: [Luxe, interior design color trends 2026](https://luxesource.com/trends/interior-design-color-trends-2026/)
- Coastal chic, curves and waves, soft kitchens in blush, edible browns, hue drenching: [Homes & Gardens, interior trends 2026](https://www.homesandgardens.com/interior-design/interior-design-trends-2026)
- Designers' signature directions (organic modern warm woods; restrained dark editorial palettes; kaleidoscopic polychrome; joyful maximalism): [Hunker, big names in interior design](https://www.hunker.com/2337735/big-names-interior-design-inspiration-2027/)

## Adding a style

Add an entry to `THEMES` in `src/lib/themes.ts`. If it needs a new Google font, add it in `src/app/layout.tsx` and to `FONT_VARS`. Run `npm test` to check its contrast.
