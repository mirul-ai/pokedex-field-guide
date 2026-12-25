# Release checks

## Verified in development environment
- `npm test`: 7 pass, 0 fail.
- `npm run build`: succeeded.
- Production bundle loaded in a simulated DOM with PokéAPI intentionally unavailable: fallback notice appeared, 12 cards displayed, search found Pikachu, team persisted to localStorage, direct Pikachu route displayed evolution, team page showed member, compare swapped URL parameters and the two radar series, keyboard quiz selection advanced to round two, theme switched and persisted, unknown route showed 404. No page runtime errors observed.
- 25 original instructor-sample WebP artwork files and data entries included.

A real Chromium binary was unavailable in this execution environment. The following browser, live-network, phone and deployed checks must be performed by the student; no claim is made that they have been completed.

## Required final manual checks
Preview URL: ____________________
Vercel production URL: ____________________

| Action | Expected | Actual |
|---|---|---|
| Load field guide with network allowed | 12 live cards, no console errors | |
| Search pika, then clear | Pikachu; restore first page | |
| Choose Electric | Only Electric Pokémon | |
| Choose sample | Notice and 25 results with 12 per page | |
| Block pokeapi.co then refresh | Sample notice and working page | |
| Add one Pokémon, refresh | Team count and Pokémon persist | |
| Fill team and try adding seventh | Team full, cannot add | |
| Remove member; clear team | Analysis updates; confirm before clearing | |
| Open /#/pokemon/25 directly, refresh | Pikachu details and evolution | |
| Open /#/pokemon/26 directly, refresh (online) | Raichu live detail | |
| Open /#/pokemon/999999 and /#/login | Appropriate missing screens | |
| Compare Pikachu with Squirtle and swap | URL, radar chart, legend and bars reflect pair | |
| Play all eight quiz rounds | Correct answer, streak, accuracy, best score | |
| Play again | New randomized rounds | |
| Toggle light/dark and refresh | Theme persists | |
| Navigate using Tab and Enter | Visible focus, skip link, route navigation | |
| Resize each page to 390px | No horizontal page overflow | |
| Test GitHub and Vercel links in private window | Both public, no sign-in required | |
