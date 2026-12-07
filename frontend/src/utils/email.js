import { EMAIL } from '../data/site';

export function createEmailDraftUrl(subject, fields) {
  const body = Object.entries(fields)
    .map(([label, value]) => `${label}: ${value}`)
    .join('\n');

  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function openEmailDraft(subject, fields) {
  window.location.href = createEmailDraftUrl(subject, fields);
}
