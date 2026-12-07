import { createEmailDraftUrl } from './utils/email';

test('creates an email draft URL for frontend-only contact forms', () => {
  expect(
    createEmailDraftUrl('Course enrollment request', {
      Course: 'Data Analytics',
      Name: 'A User',
    })
  ).toBe(
    'mailto:support@skillkoder.in?subject=Course%20enrollment%20request&body=Course%3A%20Data%20Analytics%0AName%3A%20A%20User'
  );
});
