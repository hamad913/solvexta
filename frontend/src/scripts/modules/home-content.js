// Renders homepage content from centralized content modules.
import { siteSettings } from '../../content/site-settings.js';
import { faqs, homeContent, processSteps } from '../../content/site-content.js';
import { insights } from '../../content/insights.js';
import { whySolvexta } from '../../content/why-solvexta.js';
import { navigationSettings } from '../../content/navigation.js';

export function initHomeContent() {
  document.querySelectorAll('[data-home-copy]').forEach((element) => {
    const text = homeContent[element.dataset.homeCopy];
    if (typeof text === 'string') element.textContent = text;
  });
  const hero = document.querySelector('[data-home-hero]');
  const primaryAction = navigationSettings.primaryAction;
  if (hero) {
    const linkedHeadline = siteSettings.headline.replace(
      siteSettings.headlineEmphasis,
      `<span class="hero__highlight">${siteSettings.headlineEmphasis}</span>`,
    );
    const supportingText = homeContent.linkedSupport.map((segment) => segment.topic
      ? `<a class="hero__topic-link" href="/#topic=${segment.topic}" data-topic-link="${segment.topic}">${segment.text}</a>`
      : segment.text).join('');
    hero.innerHTML = `<p class="eyebrow hero__eyebrow">${homeContent.heroEyebrow}</p><h1>${linkedHeadline}</h1><p>${supportingText}</p><div class="hero__actions"><a class="button button--primary" href="${primaryAction.href}">${primaryAction.label}<span aria-hidden="true">↗</span></a><a class="hero__text-link" href="/services/">${homeContent.heroSecondaryCta}<span aria-hidden="true">→</span></a></div>`;
  }
  const finalCta = document.querySelector('[data-final-cta]');
  if (finalCta) {
    finalCta.href = primaryAction.href;
    finalCta.prepend(document.createTextNode(primaryAction.label));
  }
  renderFacts();
  renderProcess();
  renderFounder();
  renderInsights();
  renderFaqs();
  renderWhyPoints();
  renderAutomationFlow();
  renderQuickEnquiryPrivacy();
}

function renderFacts() {
  const root = document.querySelector('[data-fact-strip]');
  if (!root) return;
  const factItems = siteSettings.facts.map((fact) => {
    const value = fact.counter
      ? `<strong><span data-counter data-counter-target="${fact.value}">${fact.value}</span></strong>`
      : `<strong>${fact.value}</strong>`;
    return `<div class="fact-strip__item">${value}<span>${fact.label}</span></div>`;
  });
  factItems.push(`<div class="fact-strip__item"><strong><time data-local-time>--:--</time></strong><span>${siteSettings.timeLabel}</span></div>`);
  root.innerHTML = factItems.join('');
}

function renderProcess() {
  const root = document.querySelector('[data-process]');
  if (!root) return;
  root.innerHTML = processSteps.map((step, index) => `<article class="process-card" data-reveal data-reveal-delay="${index}"><span class="process-card__number">0${index + 1}</span><h3>${step.title}</h3><p>${step.description}</p></article>`).join('');
}

function renderFounder() {
  const name = document.querySelector('[data-founder-name]');
  const role = document.querySelector('[data-founder-role]');
  const copy = document.querySelector('[data-founder-copy]');
  if (name) name.textContent = siteSettings.founderName;
  if (role) role.textContent = siteSettings.founderRole;
  if (copy) copy.textContent = siteSettings.founderSummary;
  const portrait = document.querySelector('[data-founder-portrait]');
  if (portrait) portrait.innerHTML = `<span aria-hidden="true">${siteSettings.founderInitials}</span>`;
}

function renderInsights() {
  const root = document.querySelector('[data-insights-preview]');
  if (!root) return;
  root.innerHTML = insights.map((article, index) => `<a class="insight-card insight-card--featured" href="${article.href}">
    <span class="insight-card__number">0${index + 1}</span>
    <span class="insight-card__category">${article.category}</span>
    <h3>${article.title}</h3>
    <p>${article.excerpt}</p>
    <span class="insight-card__meta"><span>${article.author}</span><time>${article.date}</time><span>${article.readingTime}</span></span>
    <span class="insight-card__read">Read article <span aria-hidden="true">↗</span></span>
  </a>`).join('');
}

function renderFaqs() {
  const root = document.querySelector('[data-home-faqs]');
  if (!root) return;
  root.innerHTML = faqs.map(([question, answer]) => `<details class="faq-item" data-reveal><summary>${question}</summary><p>${answer}</p></details>`).join('');
}

function renderWhyPoints() {
  const root = document.querySelector('[data-why-points]');
  if (!root) return;
  root.innerHTML = whySolvexta.map((item, index) => `<article class="why-point"><span>${String(index + 1).padStart(2, '0')}</span><div><h3>${item.title}</h3><p>${item.description}</p></div></article>`).join('');
}

function renderAutomationFlow() {
  const root = document.querySelector('[data-automation-flow]');
  if (!root) return;
  root.innerHTML = homeContent.automationSteps.map((step, index) => `<article class="automation-flow__step" data-reveal data-reveal-delay="${index}"><span class="automation-flow__number">0${index + 1}</span><h3>${step.title}</h3><p>${step.description}</p></article>`).join('');
}

function renderQuickEnquiryPrivacy() {
  const link = document.querySelector('[data-quick-privacy-link]');
  if (!link) return;
  link.textContent = homeContent.privacyLine;
}
