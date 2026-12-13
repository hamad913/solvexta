// Renders the project strip, service filters, and accessible grid/list views.
import { services } from '../../content/services.js';
import { workProjects } from '../../content/work-projects.js';
import { homeContent } from '../../content/site-content.js';

const kindLabels = Object.freeze({
  client_project: 'Client project',
  own_project: 'Founder-built product',
  academic_project: 'Academic project',
  internal_demo: 'Internal demo',
  concept_project: 'Concept',
});

const ALL_PROJECTS_FILTER = 'all';
const WORK_HASH_PREFIX = '#topic=';

export function initWorkFilter() {
  const projectGrid = document.querySelector('[data-work-preview]');
  const workFilter = document.querySelector('[data-work-filter]');
  const workStrip = document.querySelector('[data-work-strip]');
  const resultCount = document.querySelector('[data-work-result-count]');
  const emptyState = document.querySelector('[data-work-empty]');
  const viewButtons = [...document.querySelectorAll('[data-work-view]')];
  if (!projectGrid && !workStrip) return;

  if (workStrip) renderWorkStrip(workStrip);
  if (projectGrid) projectGrid.innerHTML = workProjects.map(renderProjectCard).join('');
  if (!workFilter || !projectGrid) return;

  const workPageHeading = document.querySelector('[data-work-page-heading]');
  if (workPageHeading) {
    const copy = {
      '[data-work-page-eyebrow]': homeContent.workEyebrow,
      '[data-work-page-heading]': homeContent.workHeading,
      '[data-work-page-description]': homeContent.workDescription,
      '[data-work-grid-label]': homeContent.workViewGrid,
      '[data-work-list-label]': homeContent.workViewList,
      '[data-work-empty]': homeContent.workEmpty,
    };
    Object.entries(copy).forEach(([selector, text]) => {
      const element = document.querySelector(selector);
      if (element) element.textContent = text;
    });
  }

  workFilter.innerHTML = `<button type="button" class="work-filter-chip" data-work-filter-button="${ALL_PROJECTS_FILTER}" aria-pressed="true">${homeContent.workAllFilter}</button>${services.map((service) => `<button type="button" class="work-filter-chip" data-work-filter-button="${service.id}" aria-pressed="false">${service.title}</button>`).join('')}`;

  function applyFilter(serviceId, options = {}) {
    const selectedServiceId = services.some((service) => service.id === serviceId) ? serviceId : ALL_PROJECTS_FILTER;
    const cards = [...projectGrid.querySelectorAll('[data-work-card]')];
    const visibleCards = cards.filter((card) => {
      const isVisible = selectedServiceId === ALL_PROJECTS_FILTER || card.dataset.workCard.split(',').includes(selectedServiceId);
      card.hidden = !isVisible;
      return isVisible;
    });
    workFilter.querySelectorAll('[data-work-filter-button]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.workFilterButton === selectedServiceId));
    });
    if (resultCount) {
      const noun = visibleCards.length === 1 ? homeContent.projectCountSingular : homeContent.projectCountPlural;
      resultCount.textContent = `${visibleCards.length} ${noun}`;
    }
    if (emptyState) emptyState.hidden = visibleCards.length > 0;
    if (options.updateHash) {
      const nextHash = selectedServiceId === ALL_PROJECTS_FILTER ? '' : `${WORK_HASH_PREFIX}${selectedServiceId}`;
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${nextHash}`);
    }
    if (options.scrollToWork) {
      document.querySelector('#work-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  workFilter.addEventListener('click', (event) => {
    const button = event.target.closest('[data-work-filter-button]');
    if (button) applyFilter(button.dataset.workFilterButton, { updateHash: true });
  });
  viewButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const isListView = button.dataset.workView === 'list';
      projectGrid.classList.toggle('work-grid--list', isListView);
      viewButtons.forEach((viewButton) => viewButton.setAttribute('aria-pressed', String(viewButton === button)));
    });
  });

  document.querySelectorAll('[data-topic-link]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetServiceId = link.dataset.topicLink;
      if (window.location.pathname !== '/') {
        event.preventDefault();
        window.location.href = `/#topic=${targetServiceId}`;
        return;
      }
      event.preventDefault();
      applyFilter(targetServiceId, { updateHash: true, scrollToWork: true });
    });
  });

  const initialTopic = readTopicFromHash();
  applyFilter(initialTopic || ALL_PROJECTS_FILTER);
  window.addEventListener('hashchange', () => applyFilter(readTopicFromHash() || ALL_PROJECTS_FILTER));
}

function readTopicFromHash() {
  if (!window.location.hash.startsWith(WORK_HASH_PREFIX)) return '';
  return decodeURIComponent(window.location.hash.slice(WORK_HASH_PREFIX.length));
}

function renderProjectCard(project) {
  const kindLabel = kindLabels[project.kind] || 'Type pending confirmation';
  const filterServiceIds = project.serviceIds.map((id) => id.replaceAll('_', '-'));
  const image = project.artworkReference || { src: project.coverImage, alt: project.coverImageAlt || project.name };
  const cover = image.src
    ? `<img src="${image.src}" alt="${image.alt}" loading="lazy">`
    : `<span class="project-cover-fallback"><strong>${project.name}</strong><small>Screenshots coming soon</small></span>`;
  return `<a class="work-card" data-work-card="${filterServiceIds.join(',')}" href="/work/${project.slug}.html" aria-label="${project.name}. ${kindLabel}. ${project.category}. ${project.summary}"><span class="work-card__visual work-card__visual--${project.slug}" aria-hidden="true">${cover}</span><span class="work-card__details"><span class="work-card__copy"><span class="badge">${kindLabel}</span><strong class="work-card__title">${project.name}</strong><span class="work-card__description">${project.summary}</span></span><span class="work-card__link">Explore project <span aria-hidden="true">↗</span></span></span></a>`;
}

function renderWorkStrip(root) {
  const itemMarkup = (project, repeated = false) => {
    const kindLabel = kindLabels[project.kind] || 'Type pending confirmation';
    return `<a class="work-strip__item" href="/work/${project.slug}.html"${repeated ? ' tabindex="-1"' : ''}><span class="work-strip__visual" aria-hidden="true"><strong>${project.name}</strong><small>Screenshots coming soon</small></span><strong>${project.name}</strong><span>${project.category} · ${kindLabel}</span></a>`;
  };
  const workItems = workProjects.map((project) => itemMarkup(project)).join('');
  const repeatedItems = workProjects.map((project) => itemMarkup(project, true)).join('');
  root.innerHTML = `<div class="work-strip__track"><div class="work-strip__group">${workItems}</div><div class="work-strip__group" aria-hidden="true">${repeatedItems}</div></div>`;
}
