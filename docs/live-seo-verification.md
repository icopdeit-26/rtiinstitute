# Live production SEO verification
For Hostinger Web Apps production, configure the actual environment (not the local example):
- NEXT_PUBLIC_SITE_URL=https://rtiinstitute.id
- RTI_PUBLIC_INDEXING=1
- RTI_INGRESS_MODE=managed (only for managed hosting, not a custom trusted reverse proxy)
- CMS maintenanceMode=false

Redeploy and confirm the settings are present at runtime. Do not expose credentials or weaken API/admin security. Staging remains non-indexable by default; an explicit 0 must remain honored.
Run `npm run test:seo:live` from a network with access to the deployed website. This checks HTTP 200, canonical origin, robots, sitemap, noindex headers/meta, and public HTML for several user-agent strings. It cannot verify actual crawler IP access or inclusion in any index. Review Hostinger/CDN firewall logs for verified Googlebot, Bingbot, and OAI-SearchBot; allow legitimate search crawler traffic on public pages without bypassing private-route security. Check apex/www DNS and HTTPS and redirect www to the canonical origin if configured.

After the checks pass, verify the domain in Google Search Console and Bing Webmaster Tools, submit https://rtiinstitute.id/sitemap.xml, and request indexing for the homepage and key landing pages. Check URL Inspection and crawl errors. Index inclusion is not guaranteed.
