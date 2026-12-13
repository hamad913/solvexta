// Renders service detail content on thin service page templates.
import { services } from '../../content/services.js';
import { workProjects } from '../../content/work-projects.js';

export function initServicePage() {
  const root = document.querySelector('[data-service-page]');
  if (!root) return;
  const serviceId = root.dataset.servicePage;
  const service = services.find((item) => item.id === serviceId);
  if (!service) return;
  const projectServiceId = serviceId.replaceAll('-', '_');
  const relatedProjects = workProjects.filter((project) => project.serviceIds.includes(projectServiceId));
  root.innerHTML = `
    <section class="hero"><div class="container hero__grid"><div class="hero__copy"><p class="eyebrow">SOLVEXTA Service</p><h1>${service.title}</h1><p>${service.description}</p><a class="button button--primary" href="/start-project.html">Start a Project</a></div><div class="hero__visual" aria-label="${service.title} service visual"><div class="work-card__visual">${service.title}</div></div></div></section>
    <section class="section"><div class="container"><div class="section__heading"><p class="eyebrow">Problems solved</p><h2>A practical response to real workflow friction</h2></div><div class="process-grid">${service.problems.map((problem) => `<article class="process-card"><h3>${problem}</h3></article>`).join('')}</div></div></section>
    <section class="section section--tinted"><div class="container"><div class="section__heading"><p class="eyebrow">Deliverables</p><h2>What the engagement can include</h2></div><div class="process-grid">${service.deliverables.map((item) => `<article class="process-card"><h3>${item}</h3></article>`).join('')}</div></div></section>
    ${serviceId === 'custom-chatbots' ? `<section class="section section--tinted" aria-labelledby="chatbot-sample-title"><div class="container"><div class="section__heading"><p class="eyebrow">Sample conversation</p><h2 id="chatbot-sample-title">An illustrative example, not a live chatbot</h2></div><div class="solution-chat chatbot-sample" aria-label="Sample chatbot conversation"><div class="solution-chat__head"><span class="solution-chat__avatar" aria-hidden="true">S</span><div><strong>Example chatbot</strong><small>Sample conversation</small></div></div><div class="solution-chat__messages"><p class="is-user"><strong>Visitor:</strong> What should I prepare before starting a chatbot project?</p><p><strong>Sample reply:</strong> Describe the questions it should answer, the approved content it can use, and when a person should take over.</p></div></div></div></section>` : ''}
    <section class="section"><div class="container faq-layout"><div><p class="eyebrow">Process</p><h2>Clear steps, from need to delivery</h2></div><div>${service.process.map((step, index) => `<article class="process-card"><span class="process-card__number">0${index + 1}</span><h3>${step}</h3></article>`).join('')}</div></div></section>
    <section class="section section--tinted"><div class="container faq-layout"><div><p class="eyebrow">Frequently asked</p><h2>About ${service.title}</h2></div><div>${service.faqs.map(([question, answer]) => `<details class="faq-item"><summary>${question}</summary><p>${answer}</p></details>`).join('')}</div></div></section>
    ${relatedProjects.length ? `<section class="section"><div class="container"><p class="eyebrow">Related work</p><h2>Projects that use ${service.title}</h2><div class="process-grid">${relatedProjects.map((project) => `<article class="process-card"><h3><a href="/work/${project.slug}.html">${project.name}</a></h3></article>`).join('')}</div></div></section>` : ''}
    <section class="cta-banner"><div class="container cta-banner__inner"><div><p class="eyebrow eyebrow--light">Start a conversation</p><h2>Ready to discuss ${service.title}?</h2></div><a class="button button--light" href="/start-project.html">Start a Project</a></div></section>`;
}
