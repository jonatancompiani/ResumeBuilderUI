// Public URL of the site, used for metadata, sitemap and share links.
// Set NEXT_PUBLIC_URL at build time to use a custom domain.
export const SITE_URL = (process.env.NEXT_PUBLIC_URL || "https://blue-glacier-0c481cb0f.3.azurestaticapps.net").replace(
  /\/+$/,
  "",
)
