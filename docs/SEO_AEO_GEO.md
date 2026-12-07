# SkillKoder: SEO, AEO and GEO playbook

## What changed

| Area | Change |
|---|---|
| Course pages | All 8 courses (Data Analytics, Data Science, Generative AI, Azure Data Engineering, Power BI, Data Analytics for Beginners, Data Science with Python, Prompt Engineering) render from one template and one data file: `frontend/src/content/courses.json`. Each has: quick answer, at-a-glance facts, pain points, benefits, who it is / is not for, curriculum, tools, projects, careers, how it works, program comparison, FAQ, related links, CTAs. |
| URLs | The Data Analytics, Data Science and Azure Data Engineering canonical URLs match their primary keywords at `/courses/data-analytics-course-online`, `/courses/data-science-course-online` and `/courses/azure-data-engineering-course-online`; their previous URLs remain as noindex redirect aliases because GitHub Pages cannot send 301s. Every URL owns one primary keyword; see `docs/keyword-url-map.csv`. The build fails if two pages claim the same one. |
| SEO | Unique title/meta per page, canonicals, one H1, alt text with image dimensions, sitemap with honest `lastmod`, breadcrumbs, internal links between course, career, city, blog and tool pages. |
| AEO | A 40-80 word "In short" answer per course, answer-first FAQs, FAQPage schema, `speakable` markup, definition-list facts. |
| GEO | `/llms.txt`, `/llms-full.txt`, a markdown twin of every page (`/<page>/index.md`), AI crawlers allowed in `robots.txt`, one linked schema graph (Organization, WebSite, WebPage, Course, FAQPage, BreadcrumbList). |
| Build checks | Fails on duplicate primary keywords, duplicate titles, broken internal links, missing course fields. |

## Search Console: do this in order

1. Add a **Domain property** for skillkoder.com (DNS TXT verification). Or add a URL-prefix property and put the verification meta tag where marked in `public/index.html`.
2. Deploy, then confirm `https://www.skillkoder.com/sitemap.xml`, `/llms.txt` and `/robots.txt` open.
3. Sitemaps > submit `sitemap.xml`.
4. URL Inspection > Request indexing for the 8 course pages first, then `/courses/`, `/academy/`, `/placement/`.
5. Bing Webmaster Tools: import from Search Console, submit the sitemap, then run `node scripts/indexnow.mjs` after each deploy (Bing feeds ChatGPT search and Copilot).
6. Create and verify a Google Business Profile with the exact address in the Organization schema (needed for the Hyderabad local pack).
7. Weekly: Performance report, filter by page `/courses/`; watch queries against the keyword map. After 4-8 weeks, rewrite titles on pages with impressions but CTR under 2%.
8. Pages > Indexing: investigate anything "Discovered, not indexed".

## Honest limits

- No one can guarantee rankings. A new domain needs backlinks (directories, LinkedIn, YouTube, guest posts, student reviews) as well as on-page work.
- Not included on purpose, because they would be invented: salary figures, placement percentages, fees, trainer names. Add sourced numbers to `courses.json` (careers.note) or `CareerOutcomes.jsx` when you have them. Also add `Review`/`AggregateRating` schema only for real reviews.
- Program lengths (12/16/8/14 weeks) were taken from your `/courses` page, while the FAQ says duration varies. Confirm them.
- Not built, to avoid cannibalisation: separate pages for "data analytics course online with placement", "advanced data analytics", "data science with internship" (no internship is offered). Add a new page only if you can write 800 words not already on an existing one.
- Moving to root-level keyword URLs (`/data-analytics-course-online`) would need 301 redirects, which GitHub Pages cannot send. Existing `/courses/...` URLs already carry the keyword.

## Content plan (4-8 posts a month)

Priority posts, each linking to its course page: data analyst salary India (with a cited source), SQL for beginners, Power BI vs Tableau jobs, Python for data science guide, machine learning basics, top AI tools 2026, careers in generative AI, Azure Data Factory tutorial.

## Files to know

`content/courses.json` (edit course copy) · `seo/schema.mjs` (schema) · `scripts/prerender.mjs` (static HTML, sitemap, llms files, checks) · `scripts/keyword-map.mjs` · `scripts/indexnow.mjs` · `public/robots.txt`.
