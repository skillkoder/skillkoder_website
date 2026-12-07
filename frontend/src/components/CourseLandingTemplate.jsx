import React from 'react';
import { Link } from 'react-router-dom';
import ContentBlocks, { renderInline } from './ContentBlocks';
import FAQAccordion from './FAQAccordion';
import { findRoute, COURSE_SHARED } from '../seo/allRoutes';
import { TOOLS } from '../data/tools';
import sections from '../data/sections.json';
import {
  PHONE_DISPLAY,
  PHONE_TEL,
  WHATSAPP_CHAT,
  openDemoModal,
  openBrochureModal,
} from '../data/site';
import { formatDate } from '../seo/format.mjs';

/**
 * The course landing page template — one component for all eight programs.
 *
 * STRUCTURE (every section is plain semantic HTML that is always in the DOM)
 * -------------------------------------------------------------------------
 *   hero → "in short" answer + at-a-glance facts → pain points → what you get
 *   → who it is for → curriculum → tools → what you build → careers
 *   → how it works → which program fits → in-depth guide (focused routes)
 *   → FAQ → related reading → final CTA
 *
 * That order follows the buying decision: recognise the problem, see the
 * answer, check it fits you, check the content, then act.
 *
 * AEO / GEO
 * ---------
 * - The "in short" paragraph is written to stand alone as a quotable answer.
 *   It carries data-speakable="answer", which the WebPage schema points at.
 * - Facts in the at-a-glance list use <dl>, so a machine reads label/value
 *   pairs rather than guessing at a layout.
 * - Nothing is collapsed out of the DOM. Hidden-by-CSS is fine; never-rendered
 *   is not.
 *
 * KEEP IN SYNC: scripts/prerender.mjs renders this same data to static HTML
 * (see courseBody()). Add a section here and add it there.
 */

const CSS = `
.cl { color:#374151; background:#fff; }
.cl *, .cl *::before, .cl *::after { box-sizing:border-box; }
.cl-wrap { max-width:1120px; margin:0 auto; padding:0 1.25rem; }
.cl-sec { padding:3.5rem 0; }
.cl-sec.alt { background:#FFF9F5; border-top:1px solid #FFE8DC; border-bottom:1px solid #FFE8DC; }
.cl-h2 { font-size:clamp(1.55rem,3.2vw,2.15rem); font-weight:800; color:#1f2937; letter-spacing:-0.02em; line-height:1.22; margin:0 0 .6rem; }
.cl-lead { color:#4b5568; font-size:1.05rem; line-height:1.75; max-width:760px; margin:0 0 1.9rem; }
.cl-grid { display:grid; gap:1.1rem; }
.cl-g2 { grid-template-columns:repeat(2,minmax(0,1fr)); }
.cl-g3 { grid-template-columns:repeat(3,minmax(0,1fr)); }
.cl-card { background:#fff; border:1px solid #FFE2D2; border-radius:18px; padding:1.4rem 1.4rem 1.3rem; box-shadow:0 10px 30px rgba(194,65,12,.05); }
.cl-card h3 { margin:0 0 .5rem; font-size:1.08rem; font-weight:800; color:#1f2937; line-height:1.35; }
.cl-card p { margin:0; line-height:1.75; font-size:.98rem; }
.cl-card ul { margin:.6rem 0 0; padding-left:1.15rem; }
.cl-card li { line-height:1.7; margin-bottom:.3rem; font-size:.96rem; }
.cl-pain { border-left:5px solid #C2410C; }
.cl-num { display:inline-flex; width:2rem; height:2rem; border-radius:50%; align-items:center; justify-content:center; background:#FFE8DC; color:#9A3412; font-weight:800; margin-bottom:.7rem; font-size:.95rem; }
.cl-hero { background:linear-gradient(135deg,#fff6f0 0%,#fff 58%,#f0f4ff 100%); padding:2.2rem 0 3.4rem; border-bottom:1px solid #f0e6df; }
.cl-hero-grid { display:grid; grid-template-columns:1.15fr .85fr; gap:2.6rem; align-items:center; }
.cl-crumbs ol { list-style:none; display:flex; flex-wrap:wrap; gap:.4rem; padding:0; margin:0 0 1.5rem; font-size:.88rem; color:#4b5568; }
.cl-crumbs li+li::before { content:"/"; margin-right:.4rem; color:#9ca3af; }
.cl-crumbs a { color:#9A3412; text-decoration:none; font-weight:600; }
.cl-crumbs a:hover { text-decoration:underline; }
.cl-pill { display:inline-block; padding:.4rem 1.1rem; background:#FFF5F0; border:1px solid #FFE8DC; border-radius:999px; color:#9A3412; font-weight:700; font-size:.82rem; letter-spacing:.06em; margin-bottom:1rem; }
.cl-h1 { font-size:clamp(2rem,4.6vw,3.15rem); font-weight:900; line-height:1.1; color:#1a202c; letter-spacing:-0.025em; margin:0 0 .7rem; }
.cl-kicker { font-size:clamp(1.1rem,2.2vw,1.35rem); font-weight:700; color:#C2410C; margin:0 0 1rem; }
.cl-intro { font-size:1.1rem; line-height:1.8; color:#374151; max-width:640px; margin:0 0 1.6rem; }
.cl-ctas { display:flex; flex-wrap:wrap; gap:.75rem; margin-bottom:1.5rem; }
.cl-btn { display:inline-flex; align-items:center; justify-content:center; gap:.5rem; padding:.9rem 1.55rem; border-radius:.85rem; font-weight:800; font-size:1rem; text-decoration:none; cursor:pointer; border:2px solid transparent; transition:transform .2s ease, box-shadow .2s ease; font-family:inherit; line-height:1.2; }
.cl-btn:hover { transform:translateY(-2px); }
.cl-btn:focus-visible, .cl a:focus-visible, .cl button:focus-visible { outline:3px solid #1f2937; outline-offset:3px; }
.cl-btn.p { background:linear-gradient(135deg,#C2410C,#9A3412); color:#fff; box-shadow:0 12px 28px rgba(194,65,12,.28); }
.cl-btn.s { background:#fff; color:#C2410C; border-color:#C2410C; }
.cl-btn.w { background:#fff; color:#0b5d3b; border-color:#bfe5d0; }
.cl-btn.l { background:#fff; color:#9A3412; border-color:#FFE2D2; }
.cl-chips { display:flex; flex-wrap:wrap; gap:.5rem; list-style:none; padding:0; margin:0; }
.cl-chips li { background:#fff; border:1px solid #FFE2D2; color:#4b5568; border-radius:999px; padding:.38rem .85rem; font-size:.86rem; font-weight:600; }
.cl-img { width:100%; height:auto; border-radius:26px; border:1px solid #FFE2D2; box-shadow:0 28px 60px rgba(194,65,12,.16); display:block; background:#FFF0E8; }
.cl-sub { position:sticky; top:0; z-index:20; background:rgba(255,255,255,.94); backdrop-filter:blur(10px); border-bottom:1px solid #f1e7e0; }
.cl-sub ul { display:flex; gap:.25rem; list-style:none; margin:0; padding:.35rem 0; overflow-x:auto; }
.cl-sub a { display:block; padding:.55rem .9rem; font-size:.9rem; font-weight:700; color:#4b5568; text-decoration:none; border-radius:.6rem; white-space:nowrap; }
.cl-sub a:hover { background:#FFF5F0; color:#9A3412; }
.cl-answer { background:linear-gradient(135deg,#FFF5F0,#fff); border:1px solid #FFE2D2; border-left:6px solid #C2410C; border-radius:18px; padding:1.6rem 1.7rem; }
.cl-answer .lab { font-size:.8rem; font-weight:800; letter-spacing:.1em; text-transform:uppercase; color:#9A3412; margin:0 0 .5rem; }
.cl-answer p.a { margin:0; font-size:1.12rem; line-height:1.8; color:#1f2937; }
.cl-top { display:grid; grid-template-columns:1.1fr .9fr; gap:1.5rem; align-items:start; }
.cl-dl { margin:0; background:#fff; border:1px solid #FFE2D2; border-radius:18px; overflow:hidden; }
.cl-dl div { display:grid; grid-template-columns:9.5rem 1fr; gap:1rem; padding:.8rem 1.1rem; border-bottom:1px solid #FFEFE6; }
.cl-dl div:last-child { border-bottom:0; }
.cl-dl dt { font-weight:800; color:#9A3412; font-size:.9rem; }
.cl-dl dd { margin:0; font-size:.95rem; line-height:1.6; }
.cl-fit h3 { font-size:1rem; margin:0 0 .6rem; font-weight:800; }
.cl-fit ul { list-style:none; padding:0; margin:0; }
.cl-fit li { position:relative; padding-left:1.7rem; margin-bottom:.65rem; line-height:1.65; font-size:.97rem; }
.cl-fit li::before { position:absolute; left:0; top:0; font-weight:900; }
.cl-fit .yes li::before { content:"\\2713"; color:#0b7a48; }
.cl-fit .no li::before { content:"\\2715"; color:#b42318; }
.cl-tools { display:flex; flex-wrap:wrap; gap:.55rem; list-style:none; padding:0; margin:0 0 1rem; }
.cl-tools li a, .cl-tools li span { display:block; background:#fff; border:1px solid #FFD9C4; color:#7C2D12; padding:.5rem 1rem; border-radius:.7rem; font-weight:700; font-size:.95rem; text-decoration:none; }
.cl-tools li a:hover { background:#FFF0E8; }
.cl-tools.more li span { background:#fafafa; border-color:#eee; color:#4b5568; font-weight:600; }
.cl-table-wrap { overflow-x:auto; border:1px solid #FFE2D2; border-radius:16px; background:#fff; }
.cl-table { width:100%; border-collapse:collapse; min-width:760px; font-size:.93rem; }
.cl-table th, .cl-table td { padding:.8rem .9rem; text-align:left; vertical-align:top; border-bottom:1px solid #FFE2D2; line-height:1.55; }
.cl-table thead th { background:#FFE8DC; color:#7C2D12; font-weight:800; }
.cl-table tbody th { color:#9A3412; font-weight:800; width:10.5rem; background:#FFFBF8; }
.cl-table .cur { background:#FFF3EB; box-shadow:inset 0 0 0 2px #C2410C; }
.cl-table thead .cur { background:#C2410C; color:#fff; }
.cl-table thead .cur a { color:#fff; }
.cl-table a { color:#9A3412; font-weight:700; }
.cl-steps { list-style:none; padding:0; margin:0; counter-reset:s; display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:1rem; }
.cl-steps li { counter-increment:s; background:#fff; border:1px solid #FFE2D2; border-radius:16px; padding:1.1rem; }
.cl-steps li::before { content:counter(s); display:inline-flex; width:1.9rem; height:1.9rem; align-items:center; justify-content:center; border-radius:50%; background:#C2410C; color:#fff; font-weight:800; margin-bottom:.6rem; font-size:.9rem; }
.cl-steps h3 { font-size:1rem; margin:0 0 .4rem; font-weight:800; color:#1f2937; line-height:1.35; }
.cl-steps p { margin:0; font-size:.92rem; line-height:1.65; }
.cl-rel { display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:1.4rem; }
.cl-rel h3 { font-size:.82rem; letter-spacing:.09em; text-transform:uppercase; color:#9A3412; margin:0 0 .6rem; font-weight:800; }
.cl-rel ul { list-style:none; padding:0; margin:0; }
.cl-rel li { margin-bottom:.5rem; line-height:1.5; }
.cl-rel a { color:#1f2937; font-weight:600; text-decoration:underline; text-decoration-color:#FFB088; text-underline-offset:3px; }
.cl-rel a:hover { color:#C2410C; }
.cl-final { background:linear-gradient(135deg,#9A3412,#C2410C); color:#fff; border-radius:26px; padding:3rem 2rem; text-align:center; }
.cl-final h2 { color:#fff; margin:0 0 .6rem; }
.cl-final p { max-width:580px; margin:0 auto 1.6rem; color:#FFEDE3; line-height:1.75; font-size:1.05rem; }
.cl-final .cl-ctas { justify-content:center; margin:0; }
.cl-final .cl-btn.p { background:#fff; color:#9A3412; box-shadow:none; }
.cl-final .cl-btn.s { background:transparent; color:#fff; border-color:#fff; }
.cl-final .cl-btn.w { background:transparent; color:#fff; border-color:#FFD9C4; }
.cl-parent { background:#fff; border:1px dashed #FFB088; border-radius:14px; padding:.9rem 1.2rem; font-size:.97rem; margin:0 0 1.5rem; }
.cl-upd { font-size:.88rem; color:#4b5568; margin:1.2rem 0 0; }
.cl-prose { max-width:820px; margin:0 auto; }
@media (max-width:980px){ .cl-steps{grid-template-columns:repeat(2,minmax(0,1fr));} }
@media (max-width:860px){
  .cl-hero-grid,.cl-top{grid-template-columns:1fr;}
  .cl-g3,.cl-g2{grid-template-columns:1fr;}
  .cl-sec{padding:2.6rem 0;}
  .cl-dl div{grid-template-columns:1fr; gap:.15rem;}
  .cl-final{padding:2.2rem 1.25rem;}
}
@media (max-width:520px){ .cl-steps{grid-template-columns:1fr;} .cl-btn{width:100%;} }
@media (prefers-reduced-motion:reduce){ .cl-btn{transition:none;} .cl-btn:hover{transform:none;} }
`;

const VISUALLY_HIDDEN = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
};

const toolBySlug = Object.fromEntries(TOOLS.map((t) => [t.slug, t]));

/** Resolve a related path to { path, label } using the route registry. */
const resolveRoute = (path) => {
  const r = findRoute(path);
  return r ? { path, label: r.h1 || r.title } : null;
};

const Section = ({ id, alt, children }) => (
  <section id={id} className={`cl-sec${alt ? ' alt' : ''}`} aria-labelledby={`${id}-h`}>
    <div className="cl-wrap">{children}</div>
  </section>
);

const H2 = ({ id, children }) => (
  <h2 id={`${id}-h`} className="cl-h2">
    {children}
  </h2>
);

const CourseLandingTemplate = ({ route }) => {
  const r = route;
  const isFocused = r.kind === 'focused';
  const parent = isFocused ? findRoute(r.parent) : null;
  const brochureCourse = isFocused ? parent?.label || '' : r.label;
  const highlightPath = isFocused ? r.parent : r.path;

  const crumbs = [
    ...(parent ? [{ to: parent.path, label: parent.label }] : []),
  ];

  const blogLinks = (r.related.blog || [])
    .map((slug) => resolveRoute(`/blog/${slug}`))
    .filter(Boolean);
  const group = (key) => (r.related[key] || []).map(resolveRoute).filter(Boolean);

  const relatedGroups = [
    { title: 'Read next', items: blogLinks },
    { title: 'Career guides', items: group('careers') },
    { title: 'Learn in your city', items: group('locations') },
    { title: 'Related programs', items: group('courses') },
    { title: 'Also useful', items: group('other') },
  ].filter((g) => g.items.length);

  const roleBlurb = (role) => sections.roleBlurbs[role];

  const jump = [
    ['curriculum', 'Curriculum'],
    ['tools', 'Tools'],
    ['projects', 'Projects'],
    ['careers', 'Careers'],
    ['how-it-works', 'How it works'],
    ...(r.deepDive ? [['in-depth', 'In depth']] : []),
    ['faq', 'FAQ'],
  ];

  return (
    <div className="cl">
      <style>{CSS}</style>

      {/* ------------------------------------------------------------ hero */}
      <header className="cl-hero">
        <div className="cl-wrap">
          {crumbs.length > 0 && (
            <nav className="cl-crumbs" aria-label="Breadcrumb">
              <ol>
                {crumbs.map((c) => (
                  <li key={c.to}>
                    <Link to={c.to}>{c.label}</Link>
                  </li>
                ))}
                <li aria-current="page">{r.label}</li>
              </ol>
            </nav>
          )}

          <div className="cl-hero-grid">
            <div>
              <span className="cl-pill">{r.eyebrow}</span>
              <h1 className="cl-h1" data-speakable="headline">
                {r.h1}
              </h1>
              <p className="cl-kicker">{r.kicker}</p>
              <p className="cl-intro">{r.intro}</p>

              <div className="cl-ctas">
                <button type="button" className="cl-btn p" onClick={openDemoModal}>
                  Book a Free Demo Class
                </button>
                <button
                  type="button"
                  className="cl-btn s"
                  onClick={() => openBrochureModal(brochureCourse)}
                >
                  Download Brochure
                </button>
                <a
                  className="cl-btn w"
                  href={WHATSAPP_CHAT}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Chat on WhatsApp
                </a>
              </div>

              <ul className="cl-chips" aria-label="What is included">
                {COURSE_SHARED.trust.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>

            <div>
              <img
                className="cl-img"
                src={r.image.src}
                alt={r.image.alt}
                width={r.image.width}
                height={r.image.height}
                decoding="async"
                fetchpriority="high"
              />
            </div>
          </div>
        </div>
      </header>

      <nav className="cl-sub" aria-label="On this page">
        <div className="cl-wrap">
          <ul>
            {jump.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`}>{label}</a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <main>
        {/* ------------------------------------------- answer + at a glance */}
        <Section id="summary">
          <H2 id="summary">{r.course.name} at a glance</H2>
          {isFocused && parent && (
            <p className="cl-parent">
              This is a focused route within the{' '}
              <Link to={parent.path} style={{ color: '#9A3412', fontWeight: 700 }}>
                {parent.label} program
              </Link>
              . Take the full program if you want the complete skill set; take this one if you
              want to go deep on one area.
            </p>
          )}
          <div className="cl-top">
            <div className="cl-answer">
              <p className="lab">In short</p>
              <p className="a" data-speakable="answer">
                {r.quickAnswer}
              </p>
            </div>
            <dl className="cl-dl">
              {r.glance.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <p className="cl-upd">
            Last updated <time dateTime={r.updated}>{formatDate(r.updated)}</time>. Batch
            schedules and current terms are confirmed by our team before you enrol.
          </p>
        </Section>

        {/* ------------------------------------------------------ pain points */}
        <Section id="problems" alt>
          <H2 id="problems">{r.pain.heading}</H2>
          <div className={`cl-grid ${r.pain.items.length === 3 ? 'cl-g3' : 'cl-g2'}`}>
            {r.pain.items.map((p) => (
              <article key={p.title} className="cl-card cl-pain">
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </article>
            ))}
          </div>
        </Section>

        {/* --------------------------------------------------------- benefits */}
        <Section id="benefits">
          <H2 id="benefits">{r.benefits.heading}</H2>
          <div className={`cl-grid ${r.benefits.items.length === 4 ? 'cl-g2' : 'cl-g3'}`}>
            {r.benefits.items.map((b) => (
              <article key={b.title} className="cl-card">
                <h3>{b.title}</h3>
                <p>{b.body}</p>
              </article>
            ))}
          </div>
        </Section>

        {/* ---------------------------------------------------------- audience */}
        <Section id="who-is-it-for" alt>
          <H2 id="who-is-it-for">Who this course is for, and who it is not</H2>
          <div className="cl-grid cl-g2 cl-fit">
            <div className="cl-card">
              <h3>This is a good fit if</h3>
              <ul className="yes">
                {r.audience.fits.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div className="cl-card">
              <h3>Look elsewhere if</h3>
              <ul className="no">
                {r.audience.notFits.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </Section>

        {/* ------------------------------------------------------- curriculum */}
        <Section id="curriculum">
          <H2 id="curriculum">{r.curriculum.heading}</H2>
          <p className="cl-lead">{r.curriculum.intro}</p>
          <div className="cl-grid cl-g2">
            {r.curriculum.modules.map((m, i) => (
              <article key={m.title} className="cl-card">
                <span className="cl-num" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{m.title}</h3>
                <p>{m.summary}</p>
                <ul>
                  {m.topics.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </Section>

        {/* ------------------------------------------------------------ tools */}
        <Section id="tools" alt>
          <H2 id="tools">Tools you will learn</H2>
          <p className="cl-lead">
            Each tool links to what you build with it on the{' '}
            <Link to="/tools" style={{ color: '#9A3412', fontWeight: 700 }}>
              tools page
            </Link>
            .
          </p>
          <ul className="cl-tools">
            {r.tools.slugs
              .map((s) => toolBySlug[s])
              .filter(Boolean)
              .map((t) => (
                <li key={t.slug}>
                  <Link to={`/tools#${t.slug}`}>{t.name}</Link>
                </li>
              ))}
          </ul>
          {r.tools.more.length > 0 && (
            <ul className="cl-tools more" aria-label="Also used">
              {r.tools.more.map((t) => (
                <li key={t}>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        {/* ----------------------------------------------------------- projects */}
        <Section id="projects">
          <H2 id="projects">{r.projects.heading}</H2>
          <div className={`cl-grid ${r.projects.items.length === 3 ? 'cl-g3' : 'cl-g2'}`}>
            {r.projects.items.map((p) => (
              <article key={p.title} className="cl-card">
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </article>
            ))}
          </div>
          {r.projects.note && <p className="cl-upd">{r.projects.note}</p>}
        </Section>

        {/* ------------------------------------------------------------ careers */}
        <Section id="careers" alt>
          <H2 id="careers">{r.careers.heading}</H2>
          <p className="cl-lead">{r.careers.note}</p>
          <div className="cl-grid cl-g3">
            {r.careers.roles.map((role) => (
              <article key={role} className="cl-card">
                <h3>{role}</h3>
                {roleBlurb(role) && <p>{roleBlurb(role)}</p>}
              </article>
            ))}
          </div>
          <p className="cl-upd">
            <Link to={r.careers.guide} style={{ color: '#9A3412', fontWeight: 700 }}>
              Read the career guide
            </Link>{' '}
            ·{' '}
            <Link to="/placement" style={{ color: '#9A3412', fontWeight: 700 }}>
              See exactly what placement support includes
            </Link>
          </p>
        </Section>

        {/* --------------------------------------------------------- how it works */}
        <Section id="how-it-works">
          <H2 id="how-it-works">How it works, from first call to first interview</H2>
          <ol className="cl-steps">
            {COURSE_SHARED.process.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
        </Section>

        {/* ----------------------------------------------------------- compare */}
        <Section id="compare" alt>
          <H2 id="compare">Which SkillKoder program fits you?</H2>
          <p className="cl-lead">
            Not sure? Talk to a career expert. The conversation is free and carries no obligation.
          </p>
          <div className="cl-table-wrap">
            <table className="cl-table">
              <thead>
                <tr>
                  {COURSE_SHARED.compare.headers.map((h, i) => {
                    const p = COURSE_SHARED.compare.paths[i];
                    const cur = p && p === highlightPath;
                    return (
                      <th key={h || 'row'} scope="col" className={cur ? 'cur' : undefined}>
                        {p ? <Link to={p}>{h}</Link> : <span style={VISUALLY_HIDDEN}>Comparison</span>}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {COURSE_SHARED.compare.rows.map((row) => (
                  <tr key={row[0]}>
                    <th scope="row">{row[0]}</th>
                    {row.slice(1).map((cell, i) => (
                      <td
                        key={i}
                        className={
                          COURSE_SHARED.compare.paths[i + 1] === highlightPath ? 'cur' : undefined
                        }
                      >
                        {renderInline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        {/* ----------------------------------------------------------- deep dive */}
        {r.deepDive && (
          <Section id="in-depth">
            <div className="cl-prose">
              <H2 id="in-depth">{r.deepDive.heading}</H2>
              <ContentBlocks blocks={r.deepDive.blocks} />
            </div>
          </Section>
        )}

        {/* ----------------------------------------------------------------- FAQ */}
        <Section id="faq" alt>
          <div className="cl-prose">
            <H2 id="faq">{r.course.name} FAQs</H2>
            <FAQAccordion
              items={r.faqs}
              allowMultiple
              defaultOpen={0}
              alwaysOpen={r.faqsAlwaysOpen}
            />
          </div>
        </Section>

        {/* -------------------------------------------------------------- related */}
        {relatedGroups.length > 0 && (
          <Section id="related">
            <H2 id="related">Keep exploring</H2>
            <div className="cl-rel">
              {relatedGroups.map((g) => (
                <div key={g.title}>
                  <h3>{g.title}</h3>
                  <ul>
                    {g.items.map((it) => (
                      <li key={it.path}>
                        <Link to={it.path}>{it.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* ------------------------------------------------------------ final CTA */}
        <section className="cl-sec" aria-labelledby="final-h" style={{ paddingTop: 0 }}>
          <div className="cl-wrap">
            <div className="cl-final">
              <h2 id="final-h" className="cl-h2">
                {r.cta.title}
              </h2>
              <p>{r.cta.body}</p>
              <div className="cl-ctas">
                <button type="button" className="cl-btn p" onClick={openDemoModal}>
                  Book a Free Demo Class
                </button>
                <button
                  type="button"
                  className="cl-btn s"
                  onClick={() => openBrochureModal(brochureCourse)}
                >
                  Download Brochure
                </button>
                <a
                  className="cl-btn w"
                  href={WHATSAPP_CHAT}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp us
                </a>
                <a className="cl-btn s" href={PHONE_TEL}>
                  Call {PHONE_DISPLAY}
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default CourseLandingTemplate;
