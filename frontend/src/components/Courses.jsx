import React from 'react';
import { useNavigate } from 'react-router-dom';

const FEATURED_LINKS = [
  { 
    title: 'Data Analytics', 
    subtitle: 'Dashboards, SQL, Power BI', 
    image: '/data_analytics.webp',
    path: '/courses/data-analytics-course-online' 
  },
  { 
    title: 'Data Science', 
    subtitle: 'Python, ML, NLP & modeling', 
    image: '/data_science.webp',
    path: '/courses/data-science-course-online' 
  },
  { 
    title: 'Generative AI', 
    subtitle: 'ChatGPT, prompt engineering & AI apps', 
    image: '/genai.webp',
    path: '/courses/generative-ai' 
  },
  { 
    title: 'Azure Data Engineering', 
    subtitle: 'Azure Data Factory, Synapse, Databricks', 
    image: '/azure_data_bg.jpg',
    path: '/courses/azure-data-engineering-course-online' 
  },
];

const Courses = () => {
  const navigate = useNavigate();

  return (
    <section id="courses" style={{
      padding: '6rem 2rem 4rem',
      background: 'linear-gradient(180deg, #fff9f6 0%, #fff3eb 100%)',
      position: 'relative'
    }}>
      {/* Decorative Background Element */}
      <div style={{
        position: 'absolute', top: '8%', right: '6%',
        width: '320px', height: '320px',
        background: 'radial-gradient(circle, rgba(255, 201, 171, 0.32) 0%, transparent 72%)',
        borderRadius: '50%', pointerEvents: 'none'
      }} />

      <div style={{ maxWidth: '1300px', margin: '0 auto' }}>
        {/* Title */}
        <div style={{ textAlign: 'center', marginBottom: '4rem', position: 'relative' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            padding: '0.75rem 1.75rem',
            background: 'rgba(255, 248, 244, 0.95)', borderRadius: '999px',
            marginBottom: '1rem', border: '1px solid rgba(255, 183, 132, 0.26)',
            boxShadow: '0 16px 40px rgba(255, 173, 130, 0.14)'
          }}>
            <span style={{ color: '#FF7A45', fontWeight: '700', fontSize: '0.95rem', letterSpacing: '0.08em' }}>
              EXPLORE OUR PREMIUM PROGRAMS
            </span>
          </div>
          <h2 style={{ fontSize: '3.25rem', fontWeight: '900', color: '#2b334e', marginBottom: '1rem', letterSpacing: '-0.05em' }}>
            Transform Your <span style={{ color: '#C2410C' }}>Career Path</span>
          </h2>
          <p style={{ fontSize: '1.15rem', color: '#4b5568', maxWidth: '670px', margin: '0 auto', lineHeight: '1.8' }}>
            Industry-leading programs designed to take you from beginner to expert in Data Analytics, Data Science, Generative AI and Azure Data Engineering.
          </p>
          <p style={{ fontSize: '1rem', color: '#6b7280', maxWidth: '740px', margin: '1.25rem auto 0', lineHeight: '1.85' }}>
            Learn Python, Power BI, SQL, Tableau, Excel and ChatGPT through real projects, live training and placement-focused career guidance.
          </p>
        </div>

        <div style={{ 
          display: 'grid', 
          gap: '1.5rem', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          marginBottom: '4rem' 
        }}>
          {FEATURED_LINKS.map(link => (
            <div 
              key={link.path} 
              className="quick-course-card"
              style={{
                background: 'white', 
                borderRadius: '24px', 
                overflow: 'hidden',
                boxShadow: '0 12px 36px rgba(15, 23, 42, 0.04)',
                border: '1px solid rgba(255, 176, 136, 0.12)',
                display: 'flex',
                flexDirection: 'column',
                transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                cursor: 'pointer'
              }}
              onClick={() => {
                navigate(link.path);
                window.scrollTo(0, 0);
              }}
            >
              {/* Top Image */}
              <div style={{ height: '150px', overflow: 'hidden', position: 'relative' }}>
                <img loading="lazy" decoding="async" 
                  src={link.image} 
                  alt={link.title} 
                  className="quick-course-img"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center',
                    transition: 'transform 0.5s ease',
                    display: 'block'
                  }}
                />
              </div>

              {/* Text Container */}
              <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: '#0f172a' }}>
                  {link.title}
                </h3>
                <p style={{ 
                  margin: '0.5rem 0 1.5rem', 
                  color: '#64748b', 
                  lineHeight: '1.6',
                  fontSize: '0.92rem',
                  minHeight: '44px',
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  {link.subtitle}
                </p>
                <div style={{ marginTop: 'auto' }}>
                  <button
                    style={{
                      background: 'linear-gradient(135deg, #C2410C, #9A3412)',
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '999px',
                      padding: '0.8rem 1.75rem', 
                      fontWeight: 700, 
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      boxShadow: '0 4px 12px rgba(255, 138, 84, 0.15)',
                      transition: 'all 0.3s ease'
                    }}
                    className="quick-explore-btn"
                  >
                    Explore Program
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>

      <style>{`
        .quick-course-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 48px rgba(255, 138, 84, 0.08) !important;
          border-color: rgba(255, 176, 136, 0.3) !important;
        }
        .quick-course-card:hover .quick-course-img {
          transform: scale(1.05);
        }
        .quick-course-card:hover .quick-explore-btn {
          box-shadow: 0 6px 18px rgba(255, 138, 84, 0.3) !important;
          transform: translateY(-1px);
        }
        @media (max-width: 968px) {
          #courses h2 { font-size: 2.2rem !important; }
          .course-card { grid-template-columns: 1fr !important; }
          .course-card > div { order: 1 !important; }
          .course-card > div:first-child { height: 250px !important; min-height: 200px !important; }
        }
        @media (max-width: 640px) {
          #courses { padding: 3rem 1rem !important; }
          #courses h2 { font-size: 1.8rem !important; }
          .course-card > div:first-child { height: 220px !important; min-height: 180px !important; }
          #courses button { width: 100% !important; padding: 0.8rem 1.5rem !important; }
          .quick-course-card button { width: 100% !important; }
        }
      `}</style>
    </section>
  );
};

export default Courses;