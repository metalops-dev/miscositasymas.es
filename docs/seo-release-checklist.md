# SEO release checklist

Preferred site name: `miscositasymas`. Display brand: Mis Cositas y Más.

## Before deployment

- Merge the social preview PR and replace the default image with the approved banner.
- Confirm the reverse proxy forwards the original Host header to Next.js; verify staging returns X-Robots-Tag: noindex, nofollow. Password-protect staging if possible. Any additional preview hostname needs equivalent protection.
- Validate live robots.txt and both XML sitemaps. All canonicals must use https://miscositasymas.es.
- Compare the WordPress URL and image inventory with the migrated site; verify preserved URLs, permanent redirects, status codes and absence of redirect chains.
- Verify HTML metadata and JSON-LD on the homepage, creation, post, archive, category and search.
- Run formatting, lint, TypeScript checks, integration tests and the production build.
- Submit production sitemaps in Google Search Console and measure mobile Core Web Vitals.

## Subsequent work

- Add optional SEO title, description and image fields to Works through a reviewed Payload migration and regenerate Payload types and migration snapshot.
- Review imported alt text against actual photographs; do not invent descriptions.
- Add editorial category descriptions, related creations and visible breadcrumbs before corresponding structured data.
- Evaluate legacy pagination and category redirects against historical URLs before retiring any routes.
- Verify production indexing, rankings, search demand and performance; none can be proven from source alone.
