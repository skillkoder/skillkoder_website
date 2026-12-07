import React, { useEffect, useRef, useState } from 'react';
import { openEmailDraft } from '../utils/email';

/**
 * Brochure downloads are served as static frontend assets.
 *
 * The PDFs in public/documents are offered as direct downloads, without
 * collecting visitor details or requiring a backend.
 *
 * Azure Data Engineering has no PDF yet. Rather than a dead link or a fake
 * file, that option prepares an email request. Add the file to
 * public/documents/ and set its `file` below to switch it to a direct download.
 */

const BROCHURES = [
  { course: 'Data Analytics', file: '/documents/DATA ANALYTICS.pdf' },
  { course: 'Data Science', file: '/documents/DataScience.pdf' },
  { course: 'Generative AI', file: '/documents/GenAi.pdf' },
  { course: 'Azure Data Engineering', file: null },
];

const BrochureModal = ({ open, onClose, initialCourse = '' }) => {
  const [course, setCourse] = useState(initialCourse || BROCHURES[0].course);
  const [delivered, setDelivered] = useState(false);
  const [error, setError] = useState('');
  const overlayRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setDelivered(false);
      setError('');
    } else if (initialCourse) {
      setCourse(initialCourse);
    }
  }, [open, initialCourse]);

  if (!open) return null;

  const selected = BROCHURES.find((b) => b.course === course);

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      if (!selected?.file) {
        openEmailDraft('Azure Data Engineering brochure request', {
          Course: course,
          Message: 'Please share the Azure Data Engineering course brochure.',
        });
      }
      setError('');
      setDelivered(true);
    } catch (error) {
      console.error('Could not open brochure request email draft:', error);
      setError('Could not open your email app. Please contact support@skillkoder.in.');
    }
  };

  return (
    <div
      ref={overlayRef}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        backdropFilter: 'blur(4px)',
      }}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Download course brochure"
        style={{
          width: '100%',
          maxWidth: '520px',
          background: 'white',
          borderRadius: '12px',
          padding: '1.5rem 1.75rem',
          boxShadow: '0 24px 60px rgba(0,0,0,0.25)',
          position: 'relative',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '0.5rem',
            gap: '1rem',
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: '1.6rem',
              fontWeight: 800,
              background: 'linear-gradient(135deg, #C2410C, #9A3412)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            {delivered ? (selected?.file ? 'Your brochure is ready' : 'Email request prepared') : 'Download Course Brochure'}
          </h3>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              color: '#9ca3af',
              padding: '0.25rem',
              lineHeight: 1,
            }}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {delivered ? (
          <div>
            {selected?.file ? (
              <>
                <p style={{ color: '#374151', lineHeight: 1.75, marginBottom: '1.25rem' }}>
                  Download the <strong>{course}</strong> brochure, including the curriculum,
                  tools and career outcomes.
                </p>
                <a
                  href={selected.file}
                  download
                  onClick={() => setTimeout(onClose, 1200)}
                  style={{
                    display: 'block',
                    textAlign: 'center',
                    padding: '0.9rem 1.5rem',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, #C2410C, #9A3412)',
                    color: '#ffffff',
                    fontWeight: 700,
                    textDecoration: 'none',
                    marginBottom: '1rem',
                  }}
                >
                  Download the {course} brochure (PDF)
                </a>
              </>
            ) : (
              <p style={{ color: '#374151', lineHeight: 1.75, marginBottom: '1.25rem' }}>
                Your email app should open with a request for the{' '}
                <strong>{course}</strong> brochure. Send the draft to reach our team.
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <p style={{ color: '#4b5568', lineHeight: 1.7, marginTop: 0, marginBottom: '1.25rem', fontSize: '0.94rem' }}>
              Select a course to download its brochure. For Azure Data Engineering,
              prepare an email request instead.
            </p>

            <label style={{ display: 'block', marginBottom: '0.875rem' }}>
              <span style={{ display: 'block', marginBottom: '0.375rem', fontWeight: 600, color: '#374151' }}>Which brochure?</span>
              <select
                required
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                style={{ width: '100%', padding: '0.625rem 0.75rem', borderRadius: '8px', border: '2px solid #e5e7eb', fontSize: '0.9375rem', fontFamily: 'inherit' }}
              >
                {BROCHURES.map((b) => (
                  <option key={b.course} value={b.course}>
                    {b.course}
                  </option>
                ))}
              </select>
            </label>

            {error && <p role="alert" style={{ color: '#b91c1c', margin: '0 0 1rem' }}>{error}</p>}

            <button
              type="submit"
              style={{
                width: '100%',
                padding: '0.9rem 1.5rem',
                borderRadius: '10px',
                border: 'none',
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #C2410C, #9A3412)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '1rem',
              }}
            >
              {selected?.file ? 'Continue to download' : 'Request brochure by email'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default BrochureModal;
