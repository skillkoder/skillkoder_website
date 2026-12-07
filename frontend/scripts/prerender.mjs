/**
 * Emit a real static HTML file for every route.
 *
 * WHY THIS EXISTS
 * ---------------
 * The site is a client-rendered SPA hosted on GitHub Pages. GitHub Pages only
 * serves a file if it physically exists, so a request for
 * /courses/data-analytics-course-online used to fall through to 404.html — which returns an
 * HTTP 404 status and *then* redirects via JavaScript.
 *
 * Googlebot sees the 404 and drops the URL. Every course page was effectively
 * uncrawlable no matter how good the content was.
 *
 * This script writes build/courses/data-analytics-course-online/index.html (and one per
 * route), so the same URL now returns HTTP 200 with route-correct title,
 * description, canonical, Open Graph tags and JSON-LD already in the markup —
 * no JavaScript execution required to read any of it.
 *
 * The static body content is a faithful summary of what React renders on that
 * route (same H1, same intro, same links), read from the same routes.json the
 * app itself uses. React replaces it on mount. This is progressive
 * enhancement, not cloaking: crawler and user are shown the same claims.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as schema from '../src/seo/schema.mjs';
import { formatDate } from '../src/seo/format.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const BUILD = path.join(ROOT, 'build');
const SRC = path.join(ROOT, 'src');
const ROUTES_FILE = path.join(SRC, 'seo', 'routes.json');
const CONTENT_DIR = path.join(SRC, 'content');

if (!fs.existsSync(BUILD)) {
  console.error('prerender: build/ not found — run the build first.');
  process.exit(1);
}

const readJSON = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

const { origin, routes: baseRoutes } = readJSON(ROUTES_FILE);

/* ----------------------------------------------------------------- routes */

/**
 * Mirror of the merge in src/seo/allRoutes.js.
 *
 * It is duplicated rather than imported because this script runs in plain Node
 * and src/ is compiled by webpack — there is no shared module both can consume.
 * The content files are JSON precisely so that both sides can read them without
 * a build step.
 *
 * IF YOU ADD A CONTENT FILE, ADD IT IN BOTH PLACES. This is the one seam where
 * the crawled HTML and the rendered app can drift apart.
 */
const content = ['careers', 'locations', 'legal'].map((name) =>
  readJSON(path.join(CONTENT_DIR, `${name}.json`))
);
const coursesFile = readJSON(path.join(CONTENT_DIR, 'courses.json'));
const COURSE_SHARED = coursesFile.shared;
const courseLabelByPath = Object.fromEntries(coursesFile.pages.map((c) => [c.path, c.label]));
const courseRoutes = coursesFile.pages.map((c) => ({
  ...c,
  parentLabel: c.parent ? courseLabelByPath[c.parent] : undefined,
}));
const blog = readJSON(path.join(CONTENT_DIR, 'blog.json'));

/**
 * Data behind pages that are built as React components rather than from
 * content JSON — the homepage, /tools and /placement.
 *
 * Those pages used to emit a shell containing only their h1, intro and
 * bullets: 236 words for a homepage that renders roughly 800, and 262 for a
 * /tools page listing 14 detailed entries. Googlebot renders JavaScript and
 * would eventually see the full page, but that happens in a second, slower
 * queue — and Bing, LLM crawlers and social scrapers largely do not render at
 * all, so those pages were badly under-represented to exactly the crawlers
 * that matter most for a domain with no authority yet.
 *
 * The copy now lives in JSON that both React and this script read, so what a
 * crawler is served matches what a visitor sees. That equivalence is what
 * keeps this progressive enhancement rather than cloaking.
 */
const toolsData = readJSON(path.join(SRC, 'data', 'tools.json'));
const sectionsData = readJSON(path.join(SRC, 'data', 'sections.json'));

const contentRoutes = content.flatMap((file) => file.pages);

const blogCategoryRoutes = blog.categories.map((category) => ({
  path: `/blog/category/${category.slug}`,
  title: `${category.label} Articles & Guides | SkillKoder Blog`,
  description: category.description,
  keywords: category.keywords,
  ogImage: '/logo512.png',
  h1: `${category.label} Articles`,
  intro: category.description,
  isBlogCategory: true,
  category: category.slug,
}));

const blogPostRoutes = blog.posts.map((post) => ({
  ...post,
  path: `/blog/${post.slug}`,
  isBlogPost: true,
}));

const routes = [
  ...baseRoutes,
  ...courseRoutes,
  ...contentRoutes,
  ...blogCategoryRoutes,
  ...blogPostRoutes,
];

const template = fs.readFileSync(path.join(BUILD, 'index.html'), 'utf8');

/**
 * Organization facts, read from the Organization JSON-LD in public/index.html.
 * llms.txt and the markdown twins quote the same phone, email and address that
 * the structured data declares — one place to edit, no chance of a mismatch.
 */
const ORG = (() => {
  const m = template.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/);
  if (!m) throw new Error('prerender: Organization JSON-LD not found in build/index.html');
  const parsed = JSON.parse(m[1]);
  const nodes = parsed['@graph'] || [parsed];
  const org = nodes.find((n) => n['@type'] === 'EducationalOrganization');
  if (!org) throw new Error('prerender: EducationalOrganization node not found');
  return org;
})();

const canonicalUrl = (pth) =>
  !pth || pth === '/' ? origin + '/' : origin + pth + (pth.endsWith('/') ? '' : '/');

/** URL of a page's markdown twin, for example /courses/power-bi-course-with-placement/index.md. */
const mdUrl = (pth) => (!pth || pth === '/' ? '/index.md' : `${pth.replace(/\/$/, '')}/index.md`);

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/* ------------------------------------------------------------------ schema */

/**
 * Structured data comes from src/seo/schema.mjs — the same module the browser
 * uses via src/utils/seo.js — so the JSON-LD in the static HTML and the JSON-LD
 * React injects after mount are produced by one function and cannot differ.
 */
const graphFor = (r) => schema.buildGraph(r, origin, courseRoutes);

/* -------------------------------------------------------------------- head */

function applyHead(html, r) {
  const canonical = canonicalUrl(r.redirectTo || r.path);
  const ogImage = origin + (r.ogImage || '/logo512.png');
  const ogType = schema.ogTypeFor(r);

  const swap = (pattern, replacement) => {
    if (pattern.test(html)) html = html.replace(pattern, replacement);
    else html = html.replace('</head>', `  ${replacement}\n  </head>`);
  };

  html = html.replace(
    /<title>[\s\S]*?<\/title>/,
    `<title>${esc(r.title)}</title>`
  );

  swap(
    /<meta name="description"[^>]*>/,
    `<meta name="description" content="${esc(r.description)}"/>`
  );
  swap(
    /<meta name="keywords"[^>]*>/,
    `<meta name="keywords" content="${esc(r.keywords || '')}"/>`
  );
  // Noindex routes must not inherit the template's "index, follow" directive.
  swap(
    /<meta name="robots"[^>]*>/,
    `<meta name="robots" content="${schema.robotsDirective(r)}"/>`
  );
  swap(
    /<link rel="canonical"[^>]*>/,
    `<link rel="canonical" href="${canonical}"/>`
  );
  swap(
    /<meta property="og:title"[^>]*>/,
    `<meta property="og:title" content="${esc(r.title)}"/>`
  );
  swap(
    /<meta property="og:description"[^>]*>/,
    `<meta property="og:description" content="${esc(r.description)}"/>`
  );
  swap(
    /<meta property="og:url"[^>]*>/,
    `<meta property="og:url" content="${canonical}"/>`
  );
  swap(
    /<meta property="og:type"[^>]*>/,
    `<meta property="og:type" content="${ogType}"/>`
  );
  swap(
    /<meta property="og:image"[^>]*>/,
    `<meta property="og:image" content="${ogImage}"/>`
  );
  swap(
    /<meta name="twitter:title"[^>]*>/,
    `<meta name="twitter:title" content="${esc(r.title)}"/>`
  );
  swap(
    /<meta name="twitter:description"[^>]*>/,
    `<meta name="twitter:description" content="${esc(r.description)}"/>`
  );
  swap(
    /<meta name="twitter:image"[^>]*>/,
    `<meta name="twitter:image" content="${ogImage}"/>`
  );

  const graph = r.redirectTo ? null : graphFor(r);
  const blocks = graph
    ? `<script type="application/ld+json" data-seo="route">${JSON.stringify(graph)}</script>`
    : '';

  // Machine-readable twin of the page, for LLM crawlers and agents that prefer
  // clean markdown to parsing HTML. Only emitted for indexable routes.
  const twin = r.noindex
    ? ''
    : `\n    <link rel="alternate" type="text/markdown" href="${mdUrl(r.path)}"/>`;

  const redirect = r.redirectTo
    ? `\n    <meta http-equiv="refresh" content="0;url=${esc(r.redirectTo)}"/>`
    : '';
  if (blocks || twin || redirect) {
    html = html.replace('</head>', `  ${blocks}${twin}${redirect}\n  </head>`);
  }
  return html;
}

/* -------------------------------------------------------------------- body */

const NAV = [
  ['/', 'Home'],
  ['/academy', 'SkillKoder Academy'],
  ['/courses', 'Courses'],
  ['/courses/data-analytics-course-online', 'Data Analytics Course'],
  ['/courses/data-science-course-online', 'Data Science Course'],
  ['/courses/generative-ai', 'Generative AI Course'],
  ['/courses/azure-data-engineering-course-online', 'Azure Data Engineering Course'],
  ['/courses/power-bi-course-with-placement', 'Power BI Course'],
  ['/courses/data-analytics-for-beginners', 'Data Analytics Course for Beginners'],
  ['/courses/data-science-with-python', 'Data Science with Python Course'],
  ['/courses/prompt-engineering', 'Prompt Engineering Course'],
  ['/tools', 'Tools We Teach'],
  ['/placement', 'Placement Support'],
  ['/blog', 'Blog'],
  ['/careers/data-analyst', 'Data Analyst Career'],
  ['/careers/data-scientist', 'Data Scientist Career'],
  ['/faq', 'FAQs'],
  ['/features', 'Why SkillKoder'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
];

/**
 * Renders the content blocks from src/content/*.json into static HTML.
 *
 * This is the Node-side twin of src/components/ContentBlocks.jsx. Both must
 * support the same block types, because the whole point of storing body copy as
 * data is that the crawler sees the same article the reader does. A blog post
 * whose static shell contained only its title would be a post Google cannot
 * rank for anything in its body.
 *
 * Inline markup mirrors renderInline() in the React component: [text](/href)
 * becomes a link and **text** becomes bold.
 */
function inline(text) {
  return esc(String(text))
    .replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      (_, label, href) => `<a href="${href}">${label}</a>`
    )
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function renderBlocks(blocks = []) {
  return blocks
    .map((b) => {
      switch (b.type) {
        case 'h2':
          return `<h2>${esc(b.text)}</h2>`;
        case 'h3':
          return `<h3>${esc(b.text)}</h3>`;
        case 'p':
          return `<p>${inline(b.text)}</p>`;
        case 'ul':
          return `<ul>${b.items.map((i) => `<li>${inline(i)}</li>`).join('')}</ul>`;
        case 'ol':
          return `<ol>${b.items.map((i) => `<li>${inline(i)}</li>`).join('')}</ol>`;
        case 'callout':
          return `<aside>${b.title ? `<strong>${esc(b.title)}</strong> ` : ''}${inline(b.text)}</aside>`;
        case 'table':
          return (
            '<table><thead><tr>' +
            b.headers.map((h) => `<th>${esc(h)}</th>`).join('') +
            '</tr></thead><tbody>' +
            b.rows
              .map(
                (row) =>
                  '<tr>' + row.map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>'
              )
              .join('') +
            '</tbody></table>'
          );
        case 'cta':
          return `<p>${inline(b.text)} <a href="${b.href}">${esc(b.label)}</a></p>`;
        default:
          return '';
      }
    })
    .join('');
}

/* Sections mirroring the React components on /, /tools and /placement. */

/** Full tool catalogue — mirrors ToolsPage.jsx. */
function toolsSection({ full }) {
  const out = [];
  for (const category of toolsData.toolCategories) {
    const tools = toolsData.tools.filter((t) => t.category === category.id);
    if (!tools.length) continue;
    out.push(`<h2>${esc(category.label)}</h2>`);
    if (full) {
      for (const t of tools) {
        out.push(`<h3 id="${t.slug}">${esc(t.name)}</h3>`);
        out.push(`<p>${esc(t.tagline)}</p>`);
        out.push(`<p>${esc(t.description)}</p>`);
        out.push(`<p><strong>What you build:</strong> ${esc(t.youWillBuild)}</p>`);
        out.push(
          `<p>${t.courses
            .map((c) => `<a href="${c}">${esc(toolsData.courseLabels[c] || c)}</a>`)
            .join(' ')}</p>`
        );
      }
    } else {
      // Homepage version: names only, matching ToolsCovered.jsx.
      out.push(
        `<ul>${tools
          .map((t) => `<li><a href="/tools#${t.slug}">${esc(t.name)}</a></li>`)
          .join('')}</ul>`
      );
    }
  }
  return out;
}

/** Career outcomes — mirrors CareerOutcomes.jsx. */
function careerOutcomesSection() {
  const out = ['<h2>Where these programs lead</h2>'];
  for (const route of routes) {
    if (!route.course?.roles?.length) continue;
    const label = toolsData.courseLabels[route.path];
    if (!label) continue;
    out.push(`<h3><a href="${route.path}">${esc(label)}</a></h3>`);
    out.push(
      `<ul>${route.course.roles
        .map((role) => {
          const blurb = sectionsData.roleBlurbs[role];
          return `<li><strong>${esc(role)}</strong>${blurb ? ' — ' + esc(blurb) : ''}</li>`;
        })
        .join('')}</ul>`
    );
  }
  return out;
}

/**
 * Course comparison — mirrors what CoursesPage.jsx presents.
 *
 * Built from the course routes themselves rather than from copy duplicated
 * here, so the summary cannot drift from the course pages it summarises.
 */
function coursesSection() {
  const out = [];
  const card = (route) => {
    out.push(`<h2><a href="${route.path}">${esc(route.course.name)}</a></h2>`);
    out.push(`<p>${esc(route.quickAnswer || route.intro || route.description)}</p>`);
    out.push(`<p><strong>Tools:</strong> ${route.course.tools.map(esc).join(', ')}</p>`);
    out.push(`<p><strong>Roles:</strong> ${route.course.roles.map(esc).join(', ')}</p>`);
  };
  for (const route of courseRoutes.filter((c) => c.kind === 'flagship')) card(route);
  out.push('<h2>Focused programs</h2>');
  for (const route of courseRoutes.filter((c) => c.kind === 'focused')) card(route);
  return out;
}

/** Placement pillars — mirrors PlacementPage.jsx. */
function placementSection() {
  return [
    '<h2>What placement support includes</h2>',
    ...sectionsData.placementPillars.map(
      (p) => `<h3>${esc(p.title)}</h3><p>${esc(p.body)}</p>`
    ),
  ];
}

/** Homepage question block — mirrors HomeFAQ.jsx (a subset of /faq). */
const HOMEPAGE_FAQ_QUESTIONS = [
  'Who can join a SkillKoder course?',
  'Is coding experience required to start?',
  'Are classes live or pre-recorded?',
  'Do SkillKoder courses include placement assistance?',
  'Can I attend a class before paying?',
  'Which course should I choose?',
];

function homepageFaqSection() {
  const faqs = (baseRoutes.find((r) => r.path === '/faq')?.faqs || []).filter((f) =>
    HOMEPAGE_FAQ_QUESTIONS.includes(f.q)
  );
  if (!faqs.length) return [];
  return [
    '<h2>Common questions</h2>',
    ...faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`),
    '<p><a href="/faq">Read all frequently asked questions</a></p>',
  ];
}


/* ------------------------------------------------------- course landing pages */

const routeByPath = new Map(routes.map((r) => [r.path, r]));
const toolBySlug = Object.fromEntries(toolsData.tools.map((t) => [t.slug, t]));
const roleBlurb = (role) => sectionsData.roleBlurbs[role];
const isCourse = (r) => schema.isCourse(r);

const labelFor = (pth) => {
  const x = routeByPath.get(pth);
  return x ? x.h1 || x.title : null;
};

/** Related-link groups, resolved against the route registry. */
function relatedGroups(r) {
  const rel = r.related || {};
  const pick = (paths) =>
    (paths || [])
      .map((p) => (routeByPath.has(p) ? { path: p, label: labelFor(p) } : null))
      .filter(Boolean);
  return [
    { title: 'Read next', items: pick((rel.blog || []).map((slug) => `/blog/${slug}`)) },
    { title: 'Career guides', items: pick(rel.careers) },
    { title: 'Learn in your city', items: pick(rel.locations) },
    { title: 'Related programs', items: pick(rel.courses) },
    { title: 'Also useful', items: pick(rel.other) },
  ].filter((g) => g.items.length);
}

/**
 * Static HTML twin of src/components/CourseLandingTemplate.jsx.
 *
 * Same sections, same order, same text — only the interactive chrome (modals,
 * accordion) is omitted. Keep the two in step: a section that exists only in
 * the React component is a section Bing and most LLM crawlers never see.
 */
function courseParts(r) {
  const out = [];
  const isFocused = r.kind === 'focused';
  const parent = isFocused ? routeByPath.get(r.parent) : null;

  // Breadcrumb
  const crumbs = [['/', 'Home'], ['/courses', 'Courses']];
  if (parent) crumbs.push([parent.path, parent.label]);
  out.push(
    `<nav aria-label="Breadcrumb"><ol>${crumbs
      .map(([h, l]) => `<li><a href="${h}">${esc(l)}</a></li>`)
      .join('')}<li aria-current="page">${esc(r.label)}</li></ol></nav>`
  );

  // Hero
  out.push(`<p>${esc(r.eyebrow)}</p>`);
  out.push(`<h1 data-speakable="headline">${esc(r.h1)}</h1>`);
  out.push(`<p><strong>${esc(r.kicker)}</strong></p>`);
  out.push(`<p>${esc(r.intro)}</p>`);
  out.push(
    `<p><a href="/contact">Book a Free Demo Class</a> · <a href="/contact">Download Brochure</a></p>`
  );
  out.push(`<ul>${COURSE_SHARED.trust.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`);
  out.push(
    `<img src="${r.image.src}" alt="${esc(r.image.alt)}" width="${r.image.width}" height="${r.image.height}" style="max-width:100%;height:auto"/>`
  );

  // Answer + glance
  out.push(`<h2>${esc(r.course.name)} at a glance</h2>`);
  if (parent) {
    out.push(
      `<p>This is a focused route within the <a href="${parent.path}">${esc(parent.label)} program</a>. Take the full program if you want the complete skill set; take this one if you want to go deep on one area.</p>`
    );
  }
  out.push(`<p><strong>In short.</strong> <span data-speakable="answer">${esc(r.quickAnswer)}</span></p>`);
  out.push(
    `<dl>${r.glance.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`
  );
  out.push(
    `<p>Last updated <time datetime="${esc(r.updated)}">${esc(formatDate(r.updated))}</time>. Batch schedules and current terms are confirmed by our team before you enrol.</p>`
  );

  // Pain, benefits
  out.push(`<h2>${esc(r.pain.heading)}</h2>`);
  out.push(r.pain.items.map((i) => `<h3>${esc(i.title)}</h3><p>${esc(i.body)}</p>`).join(''));
  out.push(`<h2>${esc(r.benefits.heading)}</h2>`);
  out.push(r.benefits.items.map((i) => `<h3>${esc(i.title)}</h3><p>${esc(i.body)}</p>`).join(''));

  // Audience
  out.push(`<h2>Who this course is for, and who it is not</h2>`);
  out.push(`<h3>This is a good fit if</h3><ul>${r.audience.fits.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`);
  out.push(`<h3>Look elsewhere if</h3><ul>${r.audience.notFits.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`);

  // Curriculum
  out.push(`<h2 id="curriculum">${esc(r.curriculum.heading)}</h2>`);
  out.push(`<p>${esc(r.curriculum.intro)}</p>`);
  out.push(
    r.curriculum.modules
      .map(
        (m, i) =>
          `<h3>${i + 1}. ${esc(m.title)}</h3><p>${esc(m.summary)}</p><ul>${m.topics
            .map((t) => `<li>${esc(t)}</li>`)
            .join('')}</ul>`
      )
      .join('')
  );

  // Tools
  out.push(`<h2 id="tools">Tools you will learn</h2>`);
  const linked = r.tools.slugs
    .map((sl) => toolBySlug[sl])
    .filter(Boolean)
    .map((t) => `<li><a href="/tools#${t.slug}">${esc(t.name)}</a></li>`);
  out.push(`<ul>${linked.join('')}${r.tools.more.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`);

  // Projects
  out.push(`<h2 id="projects">${esc(r.projects.heading)}</h2>`);
  out.push(r.projects.items.map((i) => `<h3>${esc(i.title)}</h3><p>${esc(i.body)}</p>`).join(''));
  if (r.projects.note) out.push(`<p>${esc(r.projects.note)}</p>`);

  // Careers
  out.push(`<h2 id="careers">${esc(r.careers.heading)}</h2>`);
  out.push(`<p>${esc(r.careers.note)}</p>`);
  out.push(
    r.careers.roles
      .map((role) => `<h3>${esc(role)}</h3>${roleBlurb(role) ? `<p>${esc(roleBlurb(role))}</p>` : ''}`)
      .join('')
  );
  out.push(
    `<p><a href="${r.careers.guide}">Read the career guide</a> · <a href="/placement">See exactly what placement support includes</a></p>`
  );

  // How it works
  out.push(`<h2 id="how-it-works">How it works, from first call to first interview</h2>`);
  out.push(
    `<ol>${COURSE_SHARED.process
      .map((p) => `<li><strong>${esc(p.title)}.</strong> ${esc(p.body)}</li>`)
      .join('')}</ol>`
  );

  // Compare
  const cmp = COURSE_SHARED.compare;
  out.push(`<h2 id="compare">Which SkillKoder program fits you?</h2>`);
  out.push(
    `<table><thead><tr>${cmp.headers
      .map((h, i) =>
        cmp.paths[i] ? `<th scope="col"><a href="${cmp.paths[i]}">${esc(h)}</a></th>` : '<th scope="col">Comparison</th>'
      )
      .join('')}</tr></thead><tbody>${cmp.rows
      .map(
        (row) =>
          `<tr><th scope="row">${esc(row[0])}</th>${row
            .slice(1)
            .map((c) => `<td>${inline(c)}</td>`)
            .join('')}</tr>`
      )
      .join('')}</tbody></table>`
  );

  // Deep dive (focused routes)
  if (r.deepDive) {
    out.push(`<h2 id="in-depth">${esc(r.deepDive.heading)}</h2>`);
    out.push(renderBlocks(r.deepDive.blocks));
  }

  // FAQ
  out.push(`<h2 id="faq">${esc(r.course.name)} FAQs</h2>`);
  out.push(r.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${inline(f.a)}</p>`).join(''));

  // Related
  const groups = relatedGroups(r);
  if (groups.length) {
    out.push(`<h2>Keep exploring</h2>`);
    out.push(
      groups
        .map(
          (g) =>
            `<h3>${esc(g.title)}</h3><ul>${g.items
              .map((it) => `<li><a href="${it.path}">${esc(it.label)}</a></li>`)
              .join('')}</ul>`
        )
        .join('')
    );
  }

  // Final CTA
  out.push(`<h2>${esc(r.cta.title)}</h2><p>${esc(r.cta.body)}</p>`);
  out.push(
    `<p><a href="/contact">Book a Free Demo Class</a> · <a href="tel:${esc(ORG.telephone.replace(/\s/g, ''))}">Call ${esc(ORG.telephone)}</a></p>`
  );

  return out;
}

function staticBody(r) {
  if (r.redirectTo) {
    return wrapMain([
      '<h1>Page moved</h1>',
      `<p>This page has moved. <a href="${esc(r.redirectTo)}">${esc(r.redirectLabel || 'Continue to the updated course page')}</a>.</p>`,
    ]);
  }

  const parts = [];

  if (isCourse(r)) {
    parts.push(...courseParts(r));
    parts.push(siteNav(r));
    return wrapMain(parts);
  }

  parts.push(`<h1>${esc(r.h1 || r.title)}</h1>`);

  // Byline and dates, so the crawled shell matches the rendered post header.
  if (r.isBlogPost) {
    parts.push(
      `<p><span>SkillKoder</span> · <time datetime="${esc(r.published)}">${esc(
        r.published
      )}</time> · <span>${esc(String(r.readingMinutes))} min read</span></p>`
    );
  }

  parts.push(`<p>${esc(r.intro || r.description)}</p>`);

  if (r.bullets?.length) {
    parts.push(
      `<ul>${r.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
    );
  }

  // The article body itself — the reason this script exists for content pages.
  if (r.blocks?.length) {
    parts.push(renderBlocks(r.blocks));
  }

  // Component-built pages: emit the same sections React renders.
  if (r.path === '/academy') {
    parts.push('<h2>Tools you will learn at SkillKoder</h2>');
    parts.push(...toolsSection({ full: false }));
    parts.push('<p><a href="/tools">See what you build with each tool</a></p>');
    parts.push(...careerOutcomesSection());
    parts.push(...homepageFaqSection());
  }

  if (r.path === '/tools') {
    parts.push(...toolsSection({ full: true }));
  }

  if (r.path === '/courses') {
    parts.push(...coursesSection());
  }

  if (r.path === '/placement') {
    parts.push(...placementSection());
  }

  // Category listings get the post links they render client-side, so a crawler
  // arriving on a category page has a path to every post in it.
  if (r.isBlogCategory) {
    const posts = blogPostRoutes.filter((p) => p.category === r.category);
    if (posts.length) {
      parts.push(
        `<ul>${posts
          .map(
            (p) =>
              `<li><a href="${p.path}">${esc(p.h1)}</a> — ${esc(p.excerpt)}</li>`
          )
          .join('')}</ul>`
      );
    }
  }

  // Same for the blog index.
  if (r.path === '/blog') {
    parts.push(
      `<ul>${blogPostRoutes
        .map(
          (p) => `<li><a href="${p.path}">${esc(p.h1)}</a> — ${esc(p.excerpt)}</li>`
        )
        .join('')}</ul>`
    );
    parts.push(
      `<nav aria-label="Blog categories">${blogCategoryRoutes
        .map((c) => `<a href="${c.path}">${esc(c.h1)}</a>`)
        .join(' ')}</nav>`
    );
  }

  if (r.course) {
    parts.push(`<h2>Tools you will learn</h2>`);
    parts.push(
      `<ul>${r.course.tools.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`
    );
    parts.push(`<h2>Career opportunities</h2>`);
    parts.push(
      `<ul>${r.course.roles.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`
    );
  }

  if (r.faqs?.length) {
    parts.push(`<h2>Frequently asked questions</h2>`);
    parts.push(
      r.faqs
        .map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`)
        .join('')
    );
  }

  parts.push(siteNav(r));

  return wrapMain(parts);
}

/** Internal links give a crawler a path to every other page from any entry point. */
function siteNav(r) {
  return `<nav aria-label="Site">${NAV.filter(([p]) => p !== r.path)
    .map(([p, label]) => `<a href="${p}">${esc(label)}</a>`)
    .join(' ')}</nav>`;
}

function wrapMain(parts) {
  return `<div id="root"><main style="max-width:860px;margin:0 auto;padding:2rem 1.25rem;font-family:Inter,system-ui,sans-serif;color:#1f2937;line-height:1.7">${parts.join(
    ''
  )}</main></div>`;
}

/* ------------------------------------------------------------------- write */

let written = 0;
const pages = []; // { route, html } — kept for link validation below
for (const r of routes) {
  let html = applyHead(template, r);
  html = html.replace(/<div id="root"><\/div>/, staticBody(r));

  const dir = r.path === '/' ? BUILD : path.join(BUILD, r.path);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
  pages.push({ route: r, html });

  written++;
  console.log(
    `  ${r.noindex ? 'noix' : '200 '} ${r.path.padEnd(42)} ${r.title.slice(0, 52)}`
  );
}

console.log(`\nprerender: wrote ${written} static route shells.`);

/* ----------------------------------------------------------------- sitemap */

/**
 * The sitemap is generated, not hand-maintained.
 *
 * public/sitemap.xml was written by hand and had already fallen behind twice.
 * With blog posts being added regularly, a manual list guarantees that some
 * URLs never get submitted and, worse, that deleted ones keep being submitted.
 * Generating it from the same route list that produces the shells means the
 * sitemap cannot disagree with what actually exists.
 *
 * public/sitemap.xml is left in place for local reference but the build
 * overwrites build/sitemap.xml, which is what gets deployed.
 */
const PRIORITY = (p) => {
  if (p === '/') return '1.0';
  if (p.startsWith('/courses/')) return '0.9';
  if (p === '/courses' || p === '/blog' || p === '/tools' || p === '/placement') return '0.8';
  if (p.startsWith('/careers/') || p.startsWith('/blog/')) return '0.7';
  if (p.startsWith('/privacy') || p.startsWith('/terms') || p.startsWith('/refund')) return '0.3';
  return '0.6';
};

const CHANGEFREQ = (p) =>
  p === '/' || p === '/blog' || p.startsWith('/courses') ? 'weekly' : 'monthly';

// lastmod comes from the page's own `updated` / `published` date. Pages without
// one omit the tag. Stamping every URL with today's date on every build teaches
// Google that lastmod is noise, and it then ignores it on the pages where it is
// real (the courses and blog posts).

const sitemapEntries = routes
  .filter((r) => !r.noindex)
  .map((r) => {
    const lastmod = r.updated || r.published;
    return [
      '  <url>',
      `    <loc>${canonicalUrl(r.path)}</loc>`,
      ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
      `    <changefreq>${CHANGEFREQ(r.path)}</changefreq>`,
      `    <priority>${PRIORITY(r.path)}</priority>`,
      '  </url>',
    ].join('\n');
  })
  .join('\n');

fs.writeFileSync(
  path.join(BUILD, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<!-- Generated by scripts/prerender.mjs. Do not edit by hand. -->\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${sitemapEntries}\n</urlset>\n`,
  'utf8'
);

console.log(
  `prerender: wrote sitemap.xml with ${routes.filter((r) => !r.noindex).length} URLs.`
);


/* ------------------------------------------------- markdown twins + llms.txt */

/**
 * AEO / GEO layer.
 *
 * Answer engines and LLM agents (ChatGPT search, Perplexity, Claude, Gemini,
 * Copilot) retrieve pages, strip the markup, and quote what is left. Giving
 * them a clean markdown rendering of every page — plus a curated index at
 * /llms.txt — removes the parsing step and puts our own wording in front of the
 * model instead of whatever a scraper makes of the HTML.
 *
 *   /llms.txt           curated index (the llmstxt.org format)
 *   /llms-full.txt      the content of the key pages in one file
 *   /<route>/index.md   a markdown twin of each indexable page
 *
 * All three are generated from the same route data as the HTML, so they cannot
 * drift from it.
 */

/** Make a root-relative link absolute, keeping any #fragment. */
const absLink = (href) => {
  if (!href.startsWith('/')) return href;
  const [p, hash] = href.split('#');
  return canonicalUrl(p) + (hash ? `#${hash}` : '');
};

const md = (text) =>
  String(text).replace(/\]\((\/[^)]*)\)/g, (_, href) => `](${absLink(href)})`);

function mdBlocks(blocks = []) {
  return blocks
    .map((b) => {
      switch (b.type) {
        case 'h2':
          return `## ${b.text}`;
        case 'h3':
          return `### ${b.text}`;
        case 'p':
          return md(b.text);
        case 'ul':
          return b.items.map((i) => `- ${md(i)}`).join('\n');
        case 'ol':
          return b.items.map((i, n) => `${n + 1}. ${md(i)}`).join('\n');
        case 'callout':
          return `> ${b.title ? `**${b.title}** ` : ''}${md(b.text)}`;
        case 'table':
          return [
            `| ${b.headers.join(' | ')} |`,
            `| ${b.headers.map(() => '---').join(' | ')} |`,
            ...b.rows.map((row) => `| ${row.map((c) => md(c).replace(/\|/g, '\\|')).join(' | ')} |`),
          ].join('\n');
        case 'cta':
          return `${md(b.text)} [${b.label}](${absLink(b.href)})`;
        default:
          return '';
      }
    })
    .filter(Boolean)
    .join('\n\n');
}

const mdFaqs = (faqs = []) =>
  faqs.length ? `## Frequently asked questions\n\n${faqs.map((f) => `### ${f.q}\n\n${md(f.a)}`).join('\n\n')}` : '';

function courseMarkdown(r) {
  const parent = r.kind === 'focused' ? routeByPath.get(r.parent) : null;
  const cmp = COURSE_SHARED.compare;
  const parts = [
    `# ${r.h1}`,
    `> ${r.quickAnswer}`,
    `Canonical page: ${canonicalUrl(r.path)}  \nLast updated: ${formatDate(r.updated)}  \nProvider: SkillKoder (${origin}/)`,
    parent ? `This is a focused route within the [${parent.label} program](${canonicalUrl(parent.path)}).` : '',
    `## ${r.course.name} at a glance`,
    r.glance.map(([k, v]) => `- **${k}:** ${v}`).join('\n'),
    `## ${r.pain.heading}`,
    r.pain.items.map((i) => `### ${i.title}\n\n${i.body}`).join('\n\n'),
    `## ${r.benefits.heading}`,
    r.benefits.items.map((i) => `### ${i.title}\n\n${i.body}`).join('\n\n'),
    `## Who this course is for, and who it is not`,
    `### Good fit if\n\n${r.audience.fits.map((t) => `- ${t}`).join('\n')}`,
    `### Look elsewhere if\n\n${r.audience.notFits.map((t) => `- ${t}`).join('\n')}`,
    `## ${r.curriculum.heading}`,
    r.curriculum.intro,
    r.curriculum.modules
      .map((m, i) => `### ${i + 1}. ${m.title}\n\n${m.summary}\n\n${m.topics.map((t) => `- ${t}`).join('\n')}`)
      .join('\n\n'),
    `## Tools you will learn`,
    [
      ...r.tools.slugs.map((sl) => toolBySlug[sl]).filter(Boolean).map((t) => `- [${t.name}](${canonicalUrl('/tools')}#${t.slug})`),
      ...r.tools.more.map((t) => `- ${t}`),
    ].join('\n'),
    `## ${r.projects.heading}`,
    r.projects.items.map((i) => `### ${i.title}\n\n${i.body}`).join('\n\n'),
    r.projects.note,
    `## ${r.careers.heading}`,
    r.careers.note,
    r.careers.roles.map((role) => `- **${role}**${roleBlurb(role) ? `: ${roleBlurb(role)}` : ''}`).join('\n'),
    `Career guide: ${canonicalUrl(r.careers.guide)}`,
    `## How it works`,
    COURSE_SHARED.process.map((p, i) => `${i + 1}. **${p.title}.** ${p.body}`).join('\n'),
    `## Which SkillKoder program fits you?`,
    [
      `| ${cmp.headers.map((h) => h || ' ').join(' | ')} |`,
      `| ${cmp.headers.map(() => '---').join(' | ')} |`,
      ...cmp.rows.map((row) => `| ${row.map((c) => md(c)).join(' | ')} |`),
    ].join('\n'),
    r.deepDive ? `## ${r.deepDive.heading}\n\n${mdBlocks(r.deepDive.blocks)}` : '',
    mdFaqs(r.faqs),
    `## Next step`,
    `${r.cta.body} Book a free demo class: ${canonicalUrl('/contact')}. Call ${ORG.telephone} or email ${ORG.email}.`,
  ];
  return parts.filter(Boolean).join('\n\n') + '\n';
}

function genericMarkdown(r) {
  const parts = [`# ${r.h1 || r.title}`, `> ${r.intro || r.description}`];
  parts.push(`Canonical page: ${canonicalUrl(r.path)}`);
  if (r.isBlogPost) {
    parts.push(`Published: ${r.published}${r.updated ? ` · Updated: ${r.updated}` : ''} · Author: SkillKoder`);
  }
  if (r.bullets?.length) parts.push(r.bullets.map((b) => `- ${b}`).join('\n'));
  if (r.blocks?.length) parts.push(mdBlocks(r.blocks));

  if (r.path === '/tools') {
    for (const category of toolsData.toolCategories) {
      const tools = toolsData.tools.filter((t) => t.category === category.id);
      if (!tools.length) continue;
      parts.push(`## ${category.label}`);
      parts.push(
        tools
          .map(
            (t) =>
              `### ${t.name}\n\n${t.tagline}\n\n${t.description}\n\n**What you build:** ${t.youWillBuild}\n\nTaught in: ${t.courses
                .map((c) => `[${toolsData.courseLabels[c] || c}](${canonicalUrl(c)})`)
                .join(', ')}`
          )
          .join('\n\n')
      );
    }
  }
  if (r.path === '/placement') {
    parts.push('## What placement support includes');
    parts.push(sectionsData.placementPillars.map((p) => `### ${p.title}\n\n${p.body}`).join('\n\n'));
  }
  if (r.path === '/courses') {
    parts.push(
      courseRoutes
        .map((c) => `- [${c.course.name}](${canonicalUrl(c.path)}): ${c.description}`)
        .join('\n')
    );
  }
  if (r.path === '/blog') {
    parts.push(blogPostRoutes.map((p) => `- [${p.h1}](${canonicalUrl(p.path)}): ${p.excerpt}`).join('\n'));
  }
  if (r.isBlogCategory) {
    parts.push(
      blogPostRoutes
        .filter((p) => p.category === r.category)
        .map((p) => `- [${p.h1}](${canonicalUrl(p.path)}): ${p.excerpt}`)
        .join('\n')
    );
  }
  if (r.course && !r.kind) {
    parts.push(`## Tools\n\n${r.course.tools.map((t) => `- ${t}`).join('\n')}`);
  }
  if (r.faqs?.length) parts.push(mdFaqs(r.faqs));
  return parts.filter(Boolean).join('\n\n') + '\n';
}

const markdownFor = (r) => (isCourse(r) ? courseMarkdown(r) : genericMarkdown(r));

/* One markdown twin per indexable page. */
let twins = 0;
for (const r of routes) {
  if (r.noindex) continue;
  const dir = r.path === '/' ? BUILD : path.join(BUILD, r.path);
  fs.writeFileSync(path.join(dir, 'index.md'), markdownFor(r), 'utf8');
  twins++;
}
console.log(`prerender: wrote ${twins} markdown twins (index.md).`);

/* ----------------------------------------------------------------- llms.txt */

const addrOf = (a) =>
  [a.streetAddress, a.addressLocality, a.addressRegion, a.postalCode, a.addressCountry].filter(Boolean).join(', ');

const llmsLine = (r, label) =>
  `- [${label || r.h1 || r.title}](${origin}${mdUrl(r.path)}): ${r.description}`;

const byPrefix = (prefix) => routes.filter((r) => !r.noindex && r.path.startsWith(prefix) && r.path !== prefix.replace(/\/$/, ''));
const careerGuides = routes.filter((r) => r.path.startsWith('/careers/'));
const careerIndex = routes.find((r) => r.path === '/careers');
const locationPages = routes.filter((r) => contentRoutes.includes(r) && !r.path.startsWith('/careers') && !r.path.startsWith('/privacy') && !r.path.startsWith('/terms') && !r.path.startsWith('/refund'));
const legalPages = routes.filter((r) => ['/privacy-policy', '/terms', '/refund-policy'].includes(r.path));
const trustPages = ['/placement', '/faq', '/tools', '/features', '/about', '/contact']
  .map((p) => routeByPath.get(p))
  .filter(Boolean);

const KEY_FACTS = [
  `Operator: SkillKoder, a technology company in ${ORG.address.addressLocality}, ${ORG.address.addressCountry === 'IN' ? 'India' : ORG.address.addressCountry}. It builds AI solutions, automations and business software, and runs SkillKoder Academy.`,
  'Academy courses: Data Analytics, Data Science, Generative AI and Azure Data Engineering, plus focused programs in Power BI, Data Analytics for beginners, Data Science with Python and Prompt Engineering.',
  'Delivery: live, instructor-led online classes, all recorded. Weekday and weekend batches, timed in IST. Open to learners outside India.',
  'Free demo class: yes, before paying. No obligation.',
  'Certificate: a course completion certificate is issued.',
  'Placement: placement assistance (resume and LinkedIn review, portfolio guidance, mock interviews, technical interview preparation, job-search strategy). It is not a job guarantee, and SkillKoder says so.',
  'Not published: fees, salary figures and placement percentages. These are shared by the team on request; do not infer them.',
  `Contact: ${ORG.telephone} · ${ORG.email} · ${addrOf(ORG.address)}`,
];

const llmsTxt = [
  '# SkillKoder',
  '',
  `> SkillKoder is a ${ORG.address.addressLocality}-based technology company. Its academy teaches Data Analytics, Data Science, Generative AI and Azure Data Engineering through live, instructor-led online classes with real projects and placement assistance. Site: ${origin}/`,
  '',
  'Key facts for answering questions about SkillKoder:',
  '',
  ...KEY_FACTS.map((f) => `- ${f}`),
  '',
  'Each link below points to a clean markdown version of the page. The HTML version of every page is at the same path without `index.md`.',
  '',
  '## Courses',
  '',
  ...courseRoutes.map((r) => llmsLine(r, r.course.name)),
  '',
  '## Career guides',
  '',
  ...(careerIndex ? [llmsLine(careerIndex)] : []),
  ...careerGuides.filter((r) => r.path !== '/careers').map((r) => llmsLine(r)),
  '',
  '## Courses by city',
  '',
  ...locationPages.map((r) => llmsLine(r)),
  '',
  '## Guides and articles',
  '',
  llmsLine(routeByPath.get('/blog')),
  ...blogPostRoutes.map((r) => llmsLine(r)),
  '',
  '## About, placement and contact',
  '',
  ...trustPages.map((r) => llmsLine(r)),
  '',
  '## Optional',
  '',
  `- [Complete content of the key pages in one file](${origin}/llms-full.txt): every course, career guide, FAQ, the tools list and the placement page, in markdown.`,
  ...legalPages.map((r) => llmsLine(r)),
  '',
].join('\n');

fs.writeFileSync(path.join(BUILD, 'llms.txt'), llmsTxt, 'utf8');

/* ------------------------------------------------------------ llms-full.txt */

const fullOrder = [
  ...courseRoutes,
  ...careerGuides,
  ...['/faq', '/placement', '/tools', '/about', '/features'].map((p) => routeByPath.get(p)).filter(Boolean),
  ...blogPostRoutes,
];

const llmsFull = [
  '# SkillKoder: full content',
  '',
  `> Complete text of the key pages of ${origin}/, for language models and answer engines. Generated at build time from the same source as the website.`,
  '',
  '## Key facts',
  '',
  ...KEY_FACTS.map((f) => `- ${f}`),
  '',
  ...fullOrder.flatMap((r) => ['---', '', markdownFor(r).replace(/^# /m, '# '), '']),
].join('\n');

fs.writeFileSync(path.join(BUILD, 'llms-full.txt'), llmsFull, 'utf8');
console.log(
  `prerender: wrote llms.txt (${llmsTxt.split('\n').length} lines) and llms-full.txt (${Math.round(
    llmsFull.length / 1024
  )} KB, ${fullOrder.length} pages).`
);

/* -------------------------------------------------------------- validation */

/**
 * Build-time checks. These fail the build rather than warn, because every one
 * of them is a defect that costs rankings silently once shipped.
 */
const problems = [];
const warnings = [];

// 1. Keyword cannibalisation: no two routes may own the same primary keyword.
const owners = new Map();
for (const r of routes) {
  const primary = r.seo?.primary || (r.keywords || '').split(',')[0].trim();
  if (!primary || r.noindex) continue;
  const key = primary.toLowerCase();
  if (owners.has(key)) problems.push(`primary keyword "${primary}" is claimed by both ${owners.get(key)} and ${r.path}`);
  else owners.set(key, r.path);
}

// 2. Unique titles and descriptions.
const seenTitle = new Map();
const seenDesc = new Map();
for (const r of routes) {
  if (r.noindex) continue;
  if (seenTitle.has(r.title)) problems.push(`duplicate <title> on ${r.path} and ${seenTitle.get(r.title)}`);
  seenTitle.set(r.title, r.path);
  if (seenDesc.has(r.description)) warnings.push(`duplicate description on ${r.path} and ${seenDesc.get(r.description)}`);
  seenDesc.set(r.description, r.path);
  if (r.title.length > 70) warnings.push(`title ${r.title.length} chars on ${r.path} (may truncate in results)`);
  if (r.description.length > 165) warnings.push(`description ${r.description.length} chars on ${r.path} (may truncate)`);
  if (r.description.length < 70) warnings.push(`description only ${r.description.length} chars on ${r.path}`);
}

// 3. Every internal link in every generated page must resolve.
const known = new Set(routes.map((r) => r.path));
const brokenLinks = new Map();
for (const { route, html } of pages) {
  const body = html.slice(html.indexOf('<div id="root">'));
  for (const m of body.matchAll(/href="(\/[^"#?]*)/g)) {
    const target = m[1].replace(/\/+$/, '') || '/';
    if (known.has(target)) continue;
    if (fs.existsSync(path.join(BUILD, decodeURI(m[1])))) continue; // a real file (pdf, image, .md)
    brokenLinks.set(`${route.path} -> ${m[1]}`, true);
  }
}
for (const k of brokenLinks.keys()) problems.push(`broken internal link: ${k}`);

// 4. Course pages must carry the fields the template and schema depend on.
for (const r of courseRoutes) {
  for (const f of ['quickAnswer', 'glance', 'pain', 'benefits', 'audience', 'curriculum', 'tools', 'projects', 'careers', 'faqs', 'image', 'seo']) {
    if (!r[f]) problems.push(`${r.path} is missing "${f}"`);
  }
  const words = r.quickAnswer.split(/\s+/).length;
  if (words < 35 || words > 90) warnings.push(`${r.path}: quickAnswer is ${words} words (aim for 40-80 so it can be quoted whole)`);
}

warnings.forEach((w) => console.warn(`  warn  ${w}`));
if (problems.length) {
  console.error('\nprerender: FAILED validation');
  problems.forEach((p) => console.error(`  error ${p}`));
  process.exit(1);
}
console.log(`prerender: validation passed (${warnings.length} warnings).`);
