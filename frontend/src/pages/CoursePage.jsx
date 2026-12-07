import React, { useEffect } from 'react';
import CourseLandingTemplate from '../components/CourseLandingTemplate';
import { findRoute } from '../seo/allRoutes';
import { applySEO } from '../utils/seo';

/**
 * Route component for all eight course landing pages.
 *
 * App.js maps over COURSE_ROUTES and mounts this once per path, so a new course
 * added to content/courses.json gets a page, a sitemap entry, schema and an
 * llms.txt line without any new component or route wiring.
 */
const CoursePage = ({ path }) => {
  const route = findRoute(path);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    applySEO(path);
  }, [path]);

  if (!route) return null;
  return <CourseLandingTemplate route={route} />;
};

export default CoursePage;
