# Pokédex Field Guide
An original React + Vite educational field guide for the CodingBN React Phase assignment. Browse Pokémon, study type matchups, build a six-member team, compare base stats, and play an eight-round silhouette quiz.

## Run locally
Install a recent Node.js LTS (20.19+ or 22.12+ recommended). Open this folder in VS Code, then run:
```sh
npm install
npm run dev
```
Open the local URL shown by Vite. There are no API keys or environment variables.

## Routes
HashRouter makes direct URLs and refresh work on static hosts.
- `/#/` Field guide: live catalogue and offline sample, search, type, sort, page and view in URL.
- `/#/pokemon/25` Detail: stats, profile, evolution and training facts.
- `/#/team` Persistent team and type coverage analysis.
- `/#/compare?a=25&b=7` Compare two Pokémon with a Recharts radar chart and mirrored base-stat bars.
- `/#/quiz` Eight-round quiz with persistent best score.
- Other routes show a not-found screen.

## Architecture
- `src/App.jsx`: routing and navigation.
- `src/pages/`: route views.
- `src/StatRadar.jsx`: responsive six-axis Recharts comparison chart.
- `src/components.jsx`: reusable artwork, types, cards, stats, matchups and team controls.
- `src/state.jsx`: context, localStorage persistence and theme.
- `src/hooks.js`: asynchronous loading with cleanup and document title.
- `src/pokemon.js`: PokéAPI normalization, live catalogue and detail data.
- `src/filterRoster.js`: pure catalogue search, filtering and sorting.
- `src/typeChart.js`: type effectiveness, coverage, team analysis.
- `src/classroom-pokemon.json` and `public/pokemon/`: local fallback sample with 25 Pokémon.
- `test/logic.test.js`: Node automated tests, including the Session 52 cases.

## Theme
The green and blue light/dark theme uses the supplied Pokémon collage as a local background image in `public/background.png`.

## Data and artwork
Live data is served by [PokéAPI](https://pokeapi.co/) (no API key). Field guide queries the first 1,025 standard Pokédex entries and fetches cards for the visible page; direct detail URLs can access other records. The local fallback uses the instructor's original 25-entry classroom sample (Pokédex #001–025) and its original WebP artwork, retrieved from the [deployed reference project](https://codingbn-react.vercel.app/) on 25 December 2026. The JSON data is preserved, and our own adapter converts it to the app's internal format. Pokémon names, artwork and associated intellectual property belong to their respective owners. This is an unofficial educational project, not an official Pokémon product.
The instructor's permitted sample dataset and artwork are the only materials reused from the reference app; all application code and design remain independently authored.

## Test and production build
```sh
npm test
npm run build
npm run preview
```
Open the actual preview address printed in your terminal. See RELEASE-CHECKS.md for the remaining manual checks.

## Deploy to Vercel
1. Make a new public GitHub repository and push the contents of this project folder (do not commit node_modules or dist).
2. Sign in to Vercel with GitHub.
3. Import the repository with the Vite framework preset, project root, install command `npm install`, build command `npm run build`, and output directory `dist`.
4. Deploy. Replace the placeholder below with your production URL and push the updated README.
5. Run the release checklist against that address before submitting to the CodingBN portal.

Live URL: **[Replace with your actual Vercel URL after deployment]**
