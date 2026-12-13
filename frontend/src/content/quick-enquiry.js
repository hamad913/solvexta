import { services } from './services.js';

export const quickEnquirySettings = Object.freeze({
  sessionKey: 'solvexta-project-draft',
  serviceOptions: [
    ...services.map((service) => ({ id: service.id, label: service.title })),
    { id: 'something-else', label: 'Something else' },
  ],
  currencies: [
    { id: 'USD', label: 'USD' },
    { id: 'AED', label: 'AED' },
  ],
  budgetOptions: [
    { id: 'under-1000', value: 'Under 1,000' },
    { id: '1000-5000', value: '1,000–5,000' },
    { id: '5000-15000', value: '5,000–15,000' },
    { id: '15000-plus', value: '15,000+' },
    { id: 'unsure', value: 'Not sure yet' },
  ],
  labels: {
    currency: 'Currency',
    somethingElse: 'Tell me briefly what you have in mind',
    somethingElsePlaceholder: 'A sentence about what you need',
  },
  messages: {
    chooseService: 'Choose a service or select Something else.',
    describeOther: 'Add a short description so I understand what you need.',
    saveUnavailable: 'This browser could not carry your selections forward. Please continue to the project form and choose your services there.',
  },
});
