export const BRAND_COLOR = '#ded14f';
export const BRAND_COLOR_RGB = '222, 209, 79';
export const DOWNLOAD_COUNT = 26003;

// JetBrains Marketplace rating for plugin 21289, rounded to one decimal. Read it
// from the listing or the search API
// (https://plugins.jetbrains.com/api/searchPlugins?search=aicommit), not from
// /api/plugins/21289/rating: `meanRating` there is the mean of the whole
// Marketplace. The aggregateRating JSON-LD must match the rating and the star
// counts shown on the home page (components/home/sections.tsx).
export const MARKETPLACE_RATING = 4.5;
export const MARKETPLACE_RATING_COUNT = 15;

// Bump when the page's substantive content changes. Feeds the JSON-LD
// `dateModified`. The "Last updated" lines in the agent files (llms.txt,
// llms-full.txt, index.md, ai-agent.json) are hand-maintained, not derived
// from this constant — bump them to match when content changes.
export const LAST_UPDATED = '2026-12-29';
