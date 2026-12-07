import React, { useEffect, useRef, useState } from 'react';
import { openEmailDraft } from '../utils/email';

const EnrollmentModal = ({ open, onClose, initialCourse = '' }) => {
  const overlayRef = useRef(null);
  const [form, setForm] = useState({ name: '', email: '', contact: '', course: initialCourse, message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (initialCourse) setForm((f) => ({ ...f, course: initialCourse }));
  }, [initialCourse]);

  useEffect(() => {
    if (open) {
      setStatus({ type: '', message: '' });
      setSubmitting(false);
    }
  }, [open]);

  if (!open) return null;

  const courses = ['Data Analytics', 'Data Science', 'Generative AI', 'Azure Data Engineering'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      openEmailDraft('Course enrollment request', {
        Name: form.name,
        Email: form.email,
        'Contact number': form.contact,
        Course: form.course,
        Message: form.message || 'No additional message',
      });
      setStatus({
        type: 'success',
        message: 'Your email app should open with this request. Send the draft to complete enrollment.',
      });
    } catch (err) {
      console.error('Could not open enrollment email draft:', err);
      setStatus({
        type: 'error',
        message: 'Could not open your email app. Please email support@skillkoder.in to enroll.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      ref={overlayRef}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
    >
      <div role="dialog" aria-modal="true" aria-label="Course enrollment form" style={{ width: '100%', maxWidth: '560px', background: 'white', borderRadius: 12, padding: '1.25rem 1.5rem', boxShadow: '0 24px 60px rgba(0,0,0,0.25)' }}>
        <h3 style={{ margin: 0, marginBottom: '0.5rem' }}>Enroll in a Course</h3>
        <p style={{ marginTop: 0, marginBottom: '1rem', color: '#555' }}>Submit to prepare an email request. Send it from your email app to reach our team.</p>

        {status.message && (
          <div style={{
            padding: '0.75rem',
            marginBottom: '1rem',
            background: status.type === 'success' ? '#ecfdf5' : '#fee',
            border: `1px solid ${status.type === 'success' ? '#a7f3d0' : '#fcc'}`,
            borderRadius: 6,
            color: status.type === 'success' ? '#065f46' : '#c33',
          }}>
            {status.message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label style={{ display: 'block', marginBottom: '0.5rem' }}>
            Name
            <input 
              required 
              value={form.name} 
              onChange={(e) => setForm({ ...form, name: e.target.value })} 
              disabled={submitting}
              style={{ width: '100%', padding: '0.5rem', marginTop: '0.25rem', borderRadius: 6, border: '1px solid #e5e7eb' }} 
            />
          </label>

          <label style={{ display: 'block', marginBottom: '0.5rem' }}>
            Email
            <input 
              required 
              type="email" 
              value={form.email} 
              onChange={(e) => setForm({ ...form, email: e.target.value })} 
              disabled={submitting}
              style={{ width: '100%', padding: '0.5rem', marginTop: '0.25rem', borderRadius: 6, border: '1px solid #e5e7eb' }} 
            />
          </label>

          <label style={{ display: 'block', marginBottom: '0.5rem' }}>
            Contact Number
            <input 
              required 
              type="tel" 
              value={form.contact} 
              onChange={(e) => setForm({ ...form, contact: e.target.value })} 
              placeholder="e.g. +1 555 555 5555" 
              disabled={submitting}
              style={{ width: '100%', padding: '0.5rem', marginTop: '0.25rem', borderRadius: 6, border: '1px solid #e5e7eb' }} 
            />
          </label>

          <label style={{ display: 'block', marginBottom: '0.5rem' }}>
            Course
            <select 
              required 
              value={form.course} 
              onChange={(e) => setForm({ ...form, course: e.target.value })} 
              disabled={submitting}
              style={{ width: '100%', padding: '0.5rem', marginTop: '0.25rem', borderRadius: 6, border: '1px solid #e5e7eb' }}
            >
              <option value="">Select a course</option>
              {courses.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>

          <label style={{ display: 'block', marginBottom: '0.75rem' }}>
            Message (optional)
            <textarea 
              value={form.message} 
              onChange={(e) => setForm({ ...form, message: e.target.value })} 
              rows={3} 
              disabled={submitting}
              style={{ width: '100%', padding: '0.5rem', marginTop: '0.25rem', borderRadius: 6, border: '1px solid #e5e7eb' }} 
            />
          </label>

          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
            <button 
              type="button" 
              onClick={onClose} 
              disabled={submitting}
              style={{ padding: '0.5rem 0.9rem', borderRadius: 8, background: '#f3f4f6', border: 'none', cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.6 : 1 }}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={submitting}
              style={{ padding: '0.5rem 0.9rem', borderRadius: 8, background: 'linear-gradient(135deg,#C2410C,#9A3412)', color: 'white', border: 'none', cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.6 : 1 }}
            >
              {submitting ? 'Submitting...' : 'Submit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EnrollmentModal;