export const siteSettings = {
  liveTimeZone: 'Asia/Riyadh',
  liveTimeLabel: 'Riyadh time',
  startProjectUrl: '/start-project.html',
  phones: [
    { label: 'Saudi Arabia', value: '+966561193786' },
    { label: 'Pakistan', value: '+923019788120' },
  ],
};

export const services = [
  { id: 'ai_automation', name: 'AI Automation', blurb: 'Workflows that remove repetitive work.', url: '/services/ai-automation.html' },
  { id: 'web_development', name: 'Web Development', blurb: 'Fast, secure websites and web apps.', url: '/services/web-development.html' },
  { id: 'ui_ux_design', name: 'UI/UX Design', blurb: 'Clear, usable, polished interfaces.', url: '/services/ui-ux-design.html' },
  { id: 'custom_chatbots', name: 'Custom Chatbots', blurb: 'Assistants built around your business.', url: '/services/custom-chatbots.html' },
];

export const workProjects = [
  { slug: 'product-recommendation-system', name: 'Product Recommendation System', kind: 'Type pending confirmation', serviceIds: ['ai_automation', 'web_development'], hue: 222, image: '/images/gigs/01-product-recommendation-system.jpg' },
  { slug: 'construction-cost-estimation-system', name: 'Construction Cost Estimation System', kind: 'Type pending confirmation', serviceIds: ['ai_automation', 'web_development'], hue: 270, image: '/images/gigs/02-construction-cost-estimation-system.jpg' },
  { slug: 'ecommerce-rag-chatbot', name: 'RAG Chatbot for an Ecommerce Website', kind: 'Type pending confirmation', serviceIds: ['custom_chatbots', 'ai_automation'], hue: 190, image: '/images/gigs/03-ecommerce-rag-chatbot.jpg' },
  { slug: 'buildhive', name: 'BuildHive', kind: 'Type pending confirmation', serviceIds: ['web_development', 'ui_ux_design'], hue: 250, image: '/images/gigs/04-buildhive.jpg' },
];

export const solutionGroups = [
  { title: 'Save time with automation', summary: 'Connect your tools and let AI-assisted workflows handle follow-ups, documents and reports, with approval steps where a person should decide.', serviceIds: ['ai_automation'], visualLabel: 'Automated' },
  { title: 'Answer customers faster', summary: 'A chatbot trained on your own content can answer common questions, qualify leads and hand over to your team when needed.', serviceIds: ['custom_chatbots', 'ai_automation'], visualLabel: 'Replied' },
  { title: 'Launch your product', summary: 'Design the screens, test the flow and build the first version, from prototype to a working web app.', serviceIds: ['ui_ux_design', 'web_development'], visualLabel: 'Launched' },
  { title: 'Build your online presence', summary: 'A fast, clear website that explains what you do and makes it easy for the right customers to get in touch.', serviceIds: ['web_development', 'ui_ux_design'], visualLabel: 'Published' },
];

export const processSteps = [
  { title: 'Discover', text: 'We listen, ask questions and learn how your business works.' },
  { title: 'Plan', text: 'We agree scope, timeline and what success looks like.' },
  { title: 'Build', text: 'We design and develop in small, reviewable pieces.' },
  { title: 'Review', text: 'You test the work and we refine it together.' },
  { title: 'Launch', text: 'We release it and stay available for agreed support.' },
];

export const faqs = [
  { question: 'What services does Solvexta provide?', answer: 'Four: AI Automation, Web Development, UI/UX Design and Custom Chatbots. You can combine them in one project.' },
  { question: 'Who can work with Solvexta?', answer: 'Startups, small businesses and growing companies in Saudi Arabia, the UAE, the USA and other markets.' },
  { question: 'How do I start a project?', answer: 'Use Start a Project to share your requirements. We review them and reply with the next step.' },
  { question: 'How is pricing decided?', answer: 'Every quote is custom and depends on scope, complexity, integrations, timeline and support. Third-party costs such as AI usage, APIs and hosting are separate.' },
  { question: 'Can I rely on AI to run on its own?', answer: 'AI output can be imperfect, so we recommend review steps for important decisions. We do not guarantee specific results.' },
  { question: 'Do you offer ongoing support?', answer: 'Yes, where agreed. Maintenance and support are scoped with the project.' },
];

export const budgetRanges = [
  { id: 'under_3k', label: 'Under $3k' },
  { id: '3k_10k', label: '$3k to $10k' },
  { id: '10k_25k', label: '$10k to $25k' },
  { id: '25k_plus', label: '$25k+' },
  { id: 'not_sure', label: 'Not sure yet' },
];
