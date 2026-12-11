import { services } from './services.js';

export const navigationItems = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services/' },
  { label: 'Our Work', href: '/work/' },
  { label: 'About', href: '/about.html' },
  { label: 'Insights', href: '/insights/' },
  { label: 'Contact', href: '/contact.html' },
];

export const navigationSettings = Object.freeze({
  primaryAction: { label: 'Start a Project', href: '/start-project.html' },
  quoteLabel: 'Get a quote',
  servicesLabel: 'Services',
  companyLabel: 'Company',
  workLabel: 'Our Work',
  insightsLabel: 'Insights',
  contactLabel: 'Contact',
  privacyLabel: 'Privacy Policy',
  termsLabel: 'Terms',
  backToTopLabel: 'Back to top ↑',
});

export const megaMenuGroups = [
  { id: 'all', label: 'Most popular', serviceIds: services.map((service) => service.id) },
  { id: 'automation', label: 'Automate work', serviceIds: ['ai-automation'] },
  { id: 'customers', label: 'Serve customers', serviceIds: ['custom-chatbots'] },
  { id: 'products', label: 'Build and design', serviceIds: ['web-development', 'ui-ux-design'] },
];

export const serviceItems = services.map((service) => ({
  label: service.title,
  href: `/services/${service.id}.html`,
}));
