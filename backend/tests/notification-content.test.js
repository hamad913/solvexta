import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createContactNotification,
  createEnquiryNotification,
} from '../src/services/notification-content.js';

test('call requests include preferred time and contact details in the email', () => {
  const notification = createEnquiryNotification({
    fullName: 'Alex Founder',
    businessName: 'Example Studio',
    workEmail: 'alex@example.com',
    phoneCountryCode: '+966',
    phoneNumber: '555123456',
    country: 'Saudi Arabia',
    selectedServiceIds: ['web_development'],
    timeline: 'Next month',
    budgetRange: 'Not sure',
    projectDescription: 'Build a website for our new service.',
    additionalNotes: 'Preferred call time: Tuesday at 10:00 PKT.',
  });

  assert.match(notification.subject, /call request/);
  assert.equal(notification.replyTo, 'alex@example.com');
  assert.match(notification.text, /Preferred call time: Tuesday at 10:00 PKT/);
  assert.match(notification.text, /Phone: \+966 555123456/);
});

test('contact notification includes the sender reply address and message', () => {
  const notification = createContactNotification({
    fullName: 'Alex Founder',
    email: 'alex@example.com',
    phoneNumber: '',
    subject: 'Project question',
    message: 'I would like to discuss a new project.',
  });

  assert.equal(notification.replyTo, 'alex@example.com');
  assert.match(notification.text, /Subject: Project question/);
  assert.match(notification.text, /I would like to discuss a new project\./);
});
