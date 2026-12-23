# Cards in the tour editor

- **Room card:** one general card. The agent picks the room from a list or types one. Rooms live in `src/lib/destinations.ts`.
- **Highlight cards:** features such as "Quartz Countertops" that can go in any room. They live in `src/lib/cardLibrary.ts`, with extra search words for each.

## Where the highlights come from

The selection is based on research Zillow has published, read in December 2026. No individual listings were collected. Natural Light, Light Fixture, Fireplace, Smart Home and The View have no Zillow figure attached.

| Used for | Source |
| --- | --- |
| Sale price figures | [March 2026](https://zillow.mediaroom.com/2026-03-24-Cottagecore,-customization-quartzite-Zillows-2026-home-features-that-sell-for-more), [March 2025](https://zillow.mediaroom.com/2025-03-25-Organic-modernism-goes-mainstream-Nature-inspired-design-helps-homes-sell-for-12,500-more), [April 2023](https://zillow.mediaroom.com/2023-04-04-She-sheds,-steam-ovens-can-help-sell-homes-for-up-to-17,400-more) |
| Listing mentions | [October 2025](https://zillow.mediaroom.com/2025-10-15-Zillows-2026-home-trends-Color-drenched,-whimsical-and-resilient) |
| Buyer interest | [April 2026](https://zillow.mediaroom.com/2026-04-16-The-Zillow-Buzz-Index-reveals-the-home-features-buyers-cant-resist-right-now) |
| Searches and buyer survey | [Zeitgeist 2026](https://www.zillow.com/learn/zeitgeist-2026/), [Buyers report 2026](https://www.zillow.com/research/buyers-housing-trends-report-2026/) (read from search summaries, not the full pages) |

The figures are national and show what goes along with a feature, not what it adds to one home. Only the agent sees them.
