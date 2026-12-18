# ICG Pharma – information still required

The company site (icg-pharma.com) was unreachable during development (TLS certificate mismatch) and the Facebook page exposed only the name, so **nothing below is verified**. Placeholders appear on the site highlighted in yellow. Edit `tools/config.mjs`, then run `node tools/build.mjs`.

- Registered legal name, founding year, company history/milestones
- Official phone number (hidden until provided) and a general enquiries email (placeholder shown until then). Address and careers email (hr@icg-pharma.com, careers page only) are set in tools/config.mjs
- Verified statistics (`site.stats`)
- Products: none for now (Products section removed)
- Certifications / regulatory approvals / manufacturing capabilities (none are claimed)
- Approval of mission, vision, values and all "draft" copy
- Form endpoint (`site.formEndpoint`) – forms validate but cannot send until connected
- 1200x630 social share image (`site.ogImage`)
- Open job vacancies
- Arabic translations (CSS is RTL-ready; no Arabic pages yet)
- Logo note: the supplied logo tagline reads "YOUR WELLNEES, OUR PASSION" – likely a typo of "WELLNESS"; confirm.
- Brand colors were taken from the supplied logo (blue ~#1a4fa0, magenta ~#e44cff); darker magenta #a21caf is used for text/buttons to meet contrast.

## Dev
- `node tools/build.mjs` regenerates all pages, sitemap.xml and robots.txt.
- `node tools/serve.mjs` serves the site locally on :4173.
