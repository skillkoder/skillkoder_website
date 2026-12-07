/**
 * Structured data for every route — ONE implementation, two consumers.
 *
 * WHY THIS IS A .mjs FILE WITH NO IMPORTS
 * ---------------------------------------
 * The site used to build its JSON-LD twice: once in src/utils/seo.js (what the
 * browser injects) and once in scripts/prerender.mjs (what crawlers read from
 * the static HTML). The two copies had to be edited in lockstep, and any drift
 * meant Googlebot's first pass and its rendered pass saw different markup.
 *
 * This module has no imports and no JSON/JSX dependencies, so webpack (via
 * src/utils/seo.js) and plain Node (via scripts/prerender.mjs) can both import
 * it directly. Data is passed in; nothing is read from disk here.
 *
 * OUTPUT SHAPE
 * ------------
 * One @graph per page. Nodes reference each other by @id — the Organization
 * and WebSite nodes live once in public/index.html (so they are on every page)
 * and each page's WebPage / Course / FAQPage points back at them. That is what
 * lets a search engine or an LLM resolve "SkillKoder" to a single entity rather
 * than guessing that eight differently-spelled provider blobs are the same
 * company.
 */

export const ORG_ID = (origin) => `${origin}/#organization`;
export const SITE_ID = (origin) => `${origin}/#website`;

export const canonicalUrl = (origin, path) =>
  !path || path === '/' ? `${origin}/` : `${origin}${path}${path.endsWith('/') ? '' : '/'}`;

const abs = (origin, p) => (!p ? undefined : /^https?:/.test(p) ? p : origin + p);

/** Plain-text version of a string that may carry [label](/href) or **bold**. */
export const plain = (s) =>
  String(s || '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1');

export function isCourse(route) {
  return Boolean(route && route.kind && route.curriculum);
}

function breadcrumb(route, origin) {
  if (route.path === '/') return null;

  const crumbs = [{ name: 'Home', url: `${origin}/` }];
  const seg = route.path.split('/').filter(Boolean);

  if (seg[0] === 'courses' && seg.length > 1) {
    crumbs.push({ name: 'Courses', url: canonicalUrl(origin, '/courses') });
    // A focused route sits under its parent program in the trail.
    if (route.parent) {
      crumbs.push({
        name: route.parentLabel || route.parent,
        url: canonicalUrl(origin, route.parent),
      });
    }
  }
  if (seg[0] === 'careers' && seg.length > 1) {
    crumbs.push({ name: 'Careers', url: canonicalUrl(origin, '/careers') });
  }
  if (seg[0] === 'blog' && seg.length > 1) {
    crumbs.push({ name: 'Blog', url: canonicalUrl(origin, '/blog') });
  }
  crumbs.push({ name: route.h1 || route.title, url: canonicalUrl(origin, route.path) });

  return {
    '@type': 'BreadcrumbList',
    '@id': `${canonicalUrl(origin, route.path)}#breadcrumb`,
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: c.url,
    })),
  };
}

function faqNode(route, origin) {
  if (!route.faqs || route.faqs.length === 0) return null;
  return {
    '@type': 'FAQPage',
    '@id': `${canonicalUrl(origin, route.path)}#faq`,
    mainEntity: route.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: plain(f.a) },
    })),
  };
}

function courseNode(route, origin) {
  if (!route.course) return null;
  const url = canonicalUrl(origin, route.path);
  const rich = isCourse(route);

  return {
    '@type': 'Course',
    '@id': `${url}#course`,
    name: route.course.name,
    description: rich ? route.quickAnswer : route.description,
    url,
    inLanguage: 'en-IN',
    provider: { '@id': ORG_ID(origin) },
    ...(route.image ? { image: abs(origin, route.image.src) } : {}),
    teaches: route.course.tools,
    occupationalCategory: route.course.roles,
    ...(route.course.level ? { educationalLevel: route.course.level } : {}),
    ...(route.course.prerequisites ? { coursePrerequisites: route.course.prerequisites } : {}),
    ...(rich
      ? {
          // The certificate is stated on /faq; nothing here asserts an outcome
          // the academy does not already publish.
          educationalCredentialAwarded: 'Course completion certificate',
          syllabusSections: route.curriculum.modules.map((m) => ({
            '@type': 'Syllabus',
            name: m.title,
            description: m.summary,
          })),
        }
      : {}),
    // No offers, price or courseWorkload on purpose: fees are not published and
    // program length varies by batch. Do not add placeholders — a wrong number
    // in structured data is worse than none.
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'online',
      inLanguage: 'en-IN',
    },
  };
}

function articleNode(route, origin) {
  if (!route.isBlogPost) return null;
  const url = canonicalUrl(origin, route.path);
  return {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: route.h1 || route.title,
    description: route.description,
    url,
    datePublished: route.published,
    dateModified: route.updated || route.published,
    inLanguage: 'en-IN',
    author: { '@id': ORG_ID(origin) },
    publisher: { '@id': ORG_ID(origin) },
    mainEntityOfPage: { '@id': `${url}#webpage` },
    ...(route.ogImage ? { image: abs(origin, route.ogImage) } : {}),
  };
}

/** ItemList of courses for the /courses hub, so the hub declares what it lists. */
function courseListNode(route, origin, courses) {
  if (route.path !== '/courses' || !courses?.length) return null;
  return {
    '@type': 'ItemList',
    '@id': `${canonicalUrl(origin, route.path)}#courses`,
    name: 'SkillKoder courses',
    itemListElement: courses.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: canonicalUrl(origin, c.path),
      name: c.course?.name || c.h1,
    })),
  };
}

function webPageNode(route, origin) {
  const url = canonicalUrl(origin, route.path);
  const rich = isCourse(route);
  const type = route.path === '/courses' || route.path === '/blog' ? 'CollectionPage' : 'WebPage';

  return {
    '@type': type,
    '@id': `${url}#webpage`,
    url,
    name: route.title,
    description: route.description,
    inLanguage: 'en-IN',
    isPartOf: { '@id': SITE_ID(origin) },
    about: { '@id': ORG_ID(origin) },
    ...(route.ogImage ? { primaryImageOfPage: { '@type': 'ImageObject', url: abs(origin, route.ogImage) } } : {}),
    ...(route.updated || route.published ? { dateModified: route.updated || route.published } : {}),
    ...(route.path === '/' ? {} : { breadcrumb: { '@id': `${url}#breadcrumb` } }),
    ...(rich ? { mainEntity: { '@id': `${url}#course` } } : {}),
    // Speakable marks the two passages written to be read aloud / quoted:
    // the page heading and the 'in short' answer. The template and the static
    // HTML both carry matching data-speakable attributes.
    ...(rich
      ? {
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['[data-speakable="headline"]', '[data-speakable="answer"]'],
          },
        }
      : {}),
  };
}

/**
 * Build the JSON-LD graph for one route.
 *
 * @param {object} route   a record from ALL_ROUTES
 * @param {string} origin  e.g. https://www.skillkoder.com
 * @param {object[]} [courses] all course routes (used by the /courses hub)
 * @returns {object|null}  a single { @context, @graph } object
 */
export function buildGraph(route, origin, courses = []) {
  if (!route || route.noindex) return null;
  const nodes = [
    webPageNode(route, origin),
    breadcrumb(route, origin),
    courseNode(route, origin),
    articleNode(route, origin),
    courseListNode(route, origin, courses),
    faqNode(route, origin),
  ].filter(Boolean);

  return { '@context': 'https://schema.org', '@graph': nodes };
}

/** og:type — 'article' only for real articles. Course and hub pages are 'website'. */
export const ogTypeFor = (route) => (route.isBlogPost ? 'article' : 'website');

/**
 * Robots directive. max-snippet / max-image-preview allow full-length snippets
 * and large previews, which is what lets Google and AI answer engines quote a
 * passage instead of truncating it to a few words.
 */
export const robotsDirective = (route) =>
  route.noindex
    ? 'noindex, follow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
