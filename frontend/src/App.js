import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Outlet, Navigate, useParams } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import CourseDetail from './components/CourseDetail.jsx';
import CoursesPage from './pages/CoursesPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import FeaturesPage from './pages/FeaturesPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import HomePage from './pages/HomePage.jsx';
import CompanyHomePage from './pages/CompanyHomePage.jsx';
import ToolsPage from './pages/ToolsPage.jsx';
import FaqPage from './pages/FaqPage.jsx';
import PlacementPage from './pages/PlacementPage.jsx';
import ContentPage from './pages/ContentPage.jsx';
import BlogIndexPage from './pages/BlogIndexPage.jsx';
import BlogPostPage from './pages/BlogPostPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import StickyCTA from './components/StickyCTA.jsx';
import CoursePage from './pages/CoursePage.jsx';
import { CONTENT_ROUTES, COURSE_ROUTES } from './seo/allRoutes';

/**
 * Code-split so jspdf does not ship to every visitor.
 *
 * DrugFreeCertificatePage imports jspdf at module scope, which put ~133 kB
 * gzipped into the main bundle for everyone — including the homepage and every
 * blog post, none of which generate a PDF. A PageSpeed run measured mobile LCP
 * at 5.5s and 108 kB of unused JavaScript, so this was a real cost rather than
 * a theoretical one.
 *
 * Lazy-loading moves it into a chunk fetched only when the route is visited.
 * The page itself is unchanged.
 */
const DrugFreeCertificatePage = lazy(() =>
  import('./pages/DrugFreeCertificatePage.jsx')
);

const CourseDetailPage = () => {
  const { slug } = useParams();
  return <CourseDetail slug={slug} />;
};

/**
 * The academy site (everything except the company homepage) keeps its own
 * navbar, footer and sticky CTA. The company page at "/" brings its own chrome.
 */
const AcademyLayout = () => (
  <>
    <Navbar />
    <Outlet />
    <Footer />
    <StickyCTA />
  </>
);

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/"                  element={<CompanyHomePage />} />
      <Route element={<AcademyLayout />}>
      <Route path="/academy"           element={<HomePage />} />
      <Route path="/about"             element={<AboutPage />} />
      <Route path="/courses"                     element={<CoursesPage />} />

      {/*
        The eight course landing pages, all rendered by one template from
        src/content/courses.json. Static segments rank above /courses/:slug, so
        these win over the legacy CourseDetail fallback below.
      */}
      {COURSE_ROUTES.map((route) => (
        <Route
          key={route.path}
          path={route.path}
          element={<CoursePage path={route.path} />}
        />
      ))}

      <Route
        path="/courses/power-bi"
        element={<Navigate to="/courses/power-bi-course-with-placement" replace />}
      />
      <Route
        path="/courses/data-analytics"
        element={<Navigate to="/courses/data-analytics-course-online" replace />}
      />
      <Route
        path="/courses/data-science"
        element={<Navigate to="/courses/data-science-course-online" replace />}
      />
      <Route
        path="/courses/azure-data-engineering"
        element={<Navigate to="/courses/azure-data-engineering-course-online" replace />}
      />

      {/*
        Career guides, location pages, keyword landing pages and legal pages are
        all defined in src/content/*.json and rendered by one template. Adding a
        page to a content file registers its route here automatically — there is
        no per-page component and nothing to remember to wire up.

        These are declared BEFORE /courses/:slug on purpose for readability;
        React Router v6 ranks static segments above dynamic ones regardless of
        order, so focused course routes resolve here and not to CourseDetail.
      */}
      {CONTENT_ROUTES.map((route) => (
        <Route
          key={route.path}
          path={route.path}
          element={<ContentPage path={route.path} />}
        />
      ))}

      <Route path="/courses/:slug"               element={<CourseDetailPage />} />
      <Route path="/features"                    element={<FeaturesPage />} />
      <Route path="/tools"             element={<ToolsPage />} />
      <Route path="/placement"         element={<PlacementPage />} />
      <Route path="/faq"               element={<FaqPage />} />

      <Route path="/blog"                        element={<BlogIndexPage />} />
      <Route path="/blog/category/:category"     element={<BlogIndexPage />} />
      <Route path="/blog/:slug"                  element={<BlogPostPage />} />

      <Route path="/contact"           element={<ContactPage />} />
      <Route
        path="/drug-free-certificates"
        element={
          <Suspense fallback={<div style={{ minHeight: '60vh' }} />}>
            <DrugFreeCertificatePage />
          </Suspense>
        }
      />

      {/*
        Unknown URLs render a real 404 rather than the homepage.

        The previous `path="*" element={<HomePage />}` produced a soft 404: a
        full, indexable homepage served for every mistyped or dead URL. GitHub
        Pages already returns HTTP 404 for these paths — this makes the SPA
        agree with the status code instead of contradicting it.
      */}
      <Route path="/404"               element={<NotFoundPage />} />
      <Route path="*"                  element={<NotFoundPage />} />
      </Route>
    </Routes>
  </BrowserRouter>
);

export default App;
