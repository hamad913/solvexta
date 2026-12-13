import { services } from './services.js';

export const projectFormContent = Object.freeze({
  title: 'Tell us about the work.',
  steps: [
    { title: 'Choose a service', button: 'Continue' },
    { title: 'Contact details', button: 'Continue' },
    { title: 'Service details', button: 'Continue' },
    { title: 'Project details', button: 'Continue' },
    { title: 'Review and submit', button: 'Submit enquiry' },
  ],
  back: 'Back',
  loading: 'Submitting…',
  validationMessage: 'Please complete the required fields with valid information.',
  missingServiceMessage: 'Choose at least one of the four services to continue.',
  serviceSelectionLabel: 'Select one or more services',
  serviceDetailIntro: 'Answer the questions that are relevant to the services you selected.',
  thankYouHeading: 'Thank you',
  thankYouMessage: 'Your project details were received. SOLVEXTA will review them and follow up to clarify scope.',
  emailNotificationUnavailable: 'Your request was saved, but the email alert could not be sent. SOLVEXTA can still review it in the dashboard.',
  returnHome: 'Return home',
  reviewNote: 'Submitting this form saves your enquiry for review. Third-party costs and any project quotation are confirmed separately.',
  messages: {
    saveUnavailable: 'This browser could not save your draft. Keep this tab open while completing the form.',
    errorMessage: 'We could not submit your enquiry. Please try again.',
    chooseRelatedService: 'Choose the closest service area to continue, or contact SOLVEXTA if you are unsure.',
  },
  fields: [
    { name: 'fullName', label: 'Full name', type: 'text', required: true, autocomplete: 'name' },
    { name: 'businessName', label: 'Business name', type: 'text', required: true, autocomplete: 'organization' },
    { name: 'workEmail', label: 'Work email', type: 'email', required: true, autocomplete: 'email' },
    { name: 'phoneCountryCode', label: 'Country calling code', type: 'tel', required: true, placeholder: '+966' },
    { name: 'phoneNumber', label: 'Phone number', type: 'tel', required: true, autocomplete: 'tel-national' },
    { name: 'country', label: 'Country', type: 'text', required: true, autocomplete: 'country-name' },
    { name: 'projectDescription', label: 'Project description', type: 'textarea', required: true, minlength: 20, help: 'A few sentences about the outcome you need.' },
    { name: 'timeline', label: 'Timeline', type: 'text', required: true, placeholder: 'When would you like to begin?' },
    { name: 'budgetRange', label: 'Optional budget range', type: 'text' },
    { name: 'additionalNotes', label: 'Additional notes', type: 'textarea' },
  ],
  summary: {
    services: 'Services',
    budget: 'Budget',
    other: 'Additional request',
  },
});

export const serviceQuestionContent = services;
