import { services } from './services.js';

export const solutionsByOutcome = Object.freeze([
  {
    id: 'save-time',
    title: 'Save time',
    description: 'Remove repetitive work and keep important information moving with clear, connected workflows.',
    serviceIds: ['ai-automation'],
    services: [services.find((service) => service.id === 'ai-automation')].filter(Boolean),
  },
  {
    id: 'serve-customers',
    title: 'Serve customers faster',
    description: 'Give people useful answers quickly while keeping sensitive or complex requests in the right hands.',
    serviceIds: ['custom-chatbots'],
    services: [services.find((service) => service.id === 'custom-chatbots')].filter(Boolean),
  },
  {
    id: 'build-presence',
    title: 'Build a clearer presence',
    description: 'Create a dependable website or product experience that communicates clearly and works across devices.',
    serviceIds: ['web-development', 'ui-ux-design'],
    services: services.filter((service) => ['web-development', 'ui-ux-design'].includes(service.id)),
  },
]);
