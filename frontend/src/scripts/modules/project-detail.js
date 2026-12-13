import { workProjects } from '../../content/work-projects.js';

const kindLabels = {
  client_project: 'Client project',
  own_project: 'Founder-built product',
  academic_project: 'Academic project',
  internal_demo: 'Internal demo',
  concept_project: 'Concept',
};

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
})[character]);

export function initProjectDetail() {
  const root = document.querySelector('[data-project-detail]');
  if (!root) return;
  const project = workProjects.find((item) => item.slug === root.dataset.projectDetail);
  if (!project) {
    root.innerHTML = '<section class="section"><div class="container"><h1>Project unavailable</h1><a href="/work/">Back to portfolio</a></div></section>';
    return;
  }

  const kind = kindLabels[project.kind] || 'Type pending confirmation';
  const category = project.category ? escapeHtml(project.category) : '';
  const section = (heading, content, id) => content
    ? `<section class="section project-section"${id ? ` id="${id}"` : ''}><div class="container"><p class="eyebrow">Project detail</p><h2>${escapeHtml(heading)}</h2>${content}</div></section>`
    : '';
  const renderFeatures = (items) => items?.length
    ? `<div class="project-feature-grid">${items.map((item, index) => `<article class="project-feature"><span class="project-feature__number">${String(index + 1).padStart(2, '0')}</span><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p></article>`).join('')}</div>`
    : '';
  const renderWorkflow = (items) => items?.length
    ? `<ol class="project-workflow">${items.map((item) => `<li class="project-workflow__step"><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p></li>`).join('')}</ol>`
    : '';
  const renderTechStack = (items) => items?.length
    ? `<ul class="project-tech-list">${items.map((item) => `<li><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.purpose)}</span></li>`).join('')}</ul>`
    : '';
  const renderFacts = (items) => {
    const verifiedFacts = items?.filter((item) => item.verified === true) || [];
    return verifiedFacts.length
      ? `<dl class="project-facts">${verifiedFacts.map((item) => `<div><dt>${escapeHtml(item.label)}</dt><dd>${escapeHtml(item.value)}</dd></div>`).join('')}</dl>`
      : '';
  };
  const renderGallery = (items) => items?.length
    ? `<div class="project-gallery">${items.map((image, index) => `<figure><button type="button" data-lightbox="${index}" aria-label="Open screenshot: ${escapeHtml(image.alt)}"><img src="${escapeHtml(image.src)}" alt="${escapeHtml(image.alt)}" loading="lazy"></button>${image.caption ? `<figcaption>${escapeHtml(image.caption)}</figcaption>` : ''}</figure>`).join('')}</div>`
    : '';
  const renderArtworkReference = (artwork) => artwork
    ? `<figure class="project-artwork-reference"><div class="project-artwork-reference__visual"><img src="${escapeHtml(artwork.src)}" alt="${escapeHtml(artwork.alt)}" loading="lazy"></div><figcaption><strong>Founder-supplied artwork · reference only</strong><p>${escapeHtml(artwork.caption)}</p></figcaption></figure>`
    : '';

  const relatedProjects = workProjects.filter((item) => item.slug !== project.slug);
  const relatedMarkup = relatedProjects.length
    ? `<div class="project-related-grid">${relatedProjects.map((item) => `<a class="project-related-card" href="/work/${encodeURIComponent(item.slug)}.html">
        <img src="${escapeHtml(item.coverImage)}" alt="${escapeHtml(item.coverImageAlt)}" loading="lazy">
        <span class="badge">${escapeHtml(kindLabels[item.kind] || 'Type pending confirmation')}</span>
        <strong>${escapeHtml(item.name)}</strong>
        <span>${escapeHtml(item.category)}</span>
        <span>${escapeHtml(item.summary)}</span>
        <span class="project-related-card__link">View project <span aria-hidden="true">↗</span></span>
      </a>`).join('')}</div>`
    : '';

  const externalLinks = Object.entries({
    live: ['Visit live site', 'button--primary'],
    demo: ['Watch demo', 'button--secondary'],
    repository: ['View repository', 'button--secondary'],
  }).flatMap(([key, [label, className]]) => {
    const value = project.links?.[key];
    if (!value) return [];
    try {
      const url = new window.URL(value);
      if (!['http:', 'https:'].includes(url.protocol)) return [];
      return [`<a class="button ${className}" href="${escapeHtml(url.href)}" target="_blank" rel="noopener noreferrer">${label}</a>`];
    } catch {
      return [];
    }
  });

  const cover = project.coverImage
    ? `<img class="project-detail__cover" src="${escapeHtml(project.coverImage)}" alt="${escapeHtml(project.coverImageAlt)}" fetchpriority="high">`
    : `<div class="project-detail__cover-placeholder"><strong>${escapeHtml(project.name)}</strong><span>Screenshots coming soon</span></div>`;
  const kindLabel = escapeHtml(kind);
  const description = `${project.summary} ${project.origin || ''}`.trim();
  const title = `${project.name} | ${project.category} | SOLVEXTA`;
  const canonicalUrl = new window.URL(`/work/${encodeURIComponent(project.slug)}.html`, window.location.origin).href;
  const coverUrl = new window.URL(project.coverImage || '', window.location.origin).href;

  document.title = title;
  setMeta('name', 'description', description);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:type', 'article');
  setMeta('property', 'og:url', canonicalUrl);
  setMeta('property', 'og:image', coverUrl);
  setMeta('property', 'og:image:alt', project.coverImageAlt || `${project.name} cover`);
  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
  setMeta('name', 'twitter:image', coverUrl);
  const canonical = document.head.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = canonicalUrl;

  root.innerHTML = `
    <section class="project-hero">
      <div class="container">
        <nav class="project-breadcrumbs" aria-label="Breadcrumb"><a href="/work/">Back to portfolio</a><span aria-hidden="true">/</span><span>${escapeHtml(project.name)}</span></nav>
        <p class="eyebrow">${category}</p>
        <span class="badge project-kind">${kindLabel}</span>
        <h1>${escapeHtml(project.name)}</h1>
        <p class="project-hero__summary">${escapeHtml(project.summary)}</p>
        ${project.origin ? `<p class="project-origin">${escapeHtml(project.origin)}</p>` : ''}
        ${cover}
      </div>
    </section>
    ${section('Project information', `<dl class="project-meta">
      <div><dt>Project type</dt><dd>${kindLabel}</dd></div>
      ${project.status ? `<div><dt>Status</dt><dd>${escapeHtml(project.status.replaceAll('_', ' '))}</dd></div>` : ''}
      ${project.year ? `<div><dt>Year</dt><dd>${escapeHtml(project.year)}</dd></div>` : ''}
      ${category ? `<div><dt>Category</dt><dd>${category}</dd></div>` : ''}
      ${project.role ? `<div><dt>My role</dt><dd>${escapeHtml(project.role)}</dd></div>` : ''}
    </dl>`)}
    ${section('Project overview', project.overview ? `<p class="project-copy">${escapeHtml(project.overview)}</p>` : '')}
    ${section('The challenge', project.problem ? `<p class="project-copy">${escapeHtml(project.problem)}</p>` : '')}
    ${section('The solution', project.solution ? `<p class="project-copy">${escapeHtml(project.solution)}</p>` : '')}
    ${section('Key features', renderFeatures(project.keyFeatures))}
    ${section('How it works', renderWorkflow(project.workflow))}
    ${section('Technologies', renderTechStack(project.techStack))}
    ${section('Data sources', renderTechStack(project.dataSources))}
    ${section('My contribution', project.role ? `<div class="project-contribution"><p class="eyebrow">Muhammad Hamad Qamar · Founder</p><p class="project-copy">${escapeHtml(project.role)}</p></div>` : '')}
    ${section('Documented project facts', renderFacts(project.verifiedFacts))}
    ${section('Honest notes', project.limitations ? `<p class="project-copy">${escapeHtml(project.limitations)}</p>` : '')}
    ${section('Supplied artwork (not product screenshots)', renderArtworkReference(project.artworkReference))}
    ${section('What this project demonstrates', project.capabilities?.length ? `<ul class="project-capabilities">${project.capabilities.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : '')}
    ${section('Screenshots', renderGallery(project.gallery))}
    ${section('Project links', externalLinks.length ? `<div class="project-links">${externalLinks.join('')}</div>` : '')}
    ${section('Related projects', relatedMarkup, 'related-projects')}
    <section class="cta-banner project-cta"><div class="container cta-banner__inner"><div><p class="eyebrow eyebrow--light">Start a conversation</p><h2>Have a similar challenge in mind?</h2></div><div class="project-cta__actions"><a class="button button--light" href="/start-project.html">Start a project</a><a class="project-cta__back" href="/work/">Back to portfolio</a></div></div></section>`;

  const lightboxButtons = [...root.querySelectorAll('[data-lightbox]')];
  if (lightboxButtons.length) initLightbox(project, lightboxButtons);

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.name,
    description: project.summary,
    genre: project.category,
    contributor: { '@type': 'Person', name: 'Muhammad Hamad Qamar' },
  };
  const jsonLd = document.createElement('script');
  jsonLd.type = 'application/ld+json';
  jsonLd.textContent = JSON.stringify(structuredData);
  document.head.append(jsonLd);
}

function setMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.content = content;
}

function initLightbox(project, buttons) {
  const dialog = document.createElement('dialog');
  dialog.className = 'project-lightbox';
  dialog.setAttribute('aria-label', `${project.name} screenshots`);
  dialog.innerHTML = '<button type="button" class="project-lightbox__close" data-lightbox-close aria-label="Close screenshots">Close</button><button type="button" data-lightbox-previous aria-label="Previous screenshot">Previous</button><figure><img alt=""><figcaption></figcaption></figure><button type="button" data-lightbox-next aria-label="Next screenshot">Next</button>';
  document.body.append(dialog);
  const image = dialog.querySelector('img');
  const caption = dialog.querySelector('figcaption');
  let currentIndex = 0;

  const showImage = (index) => {
    currentIndex = (index + project.gallery.length) % project.gallery.length;
    const item = project.gallery[currentIndex];
    image.src = item.src;
    image.alt = item.alt;
    caption.textContent = item.caption || '';
  };
  buttons.forEach((button) => button.addEventListener('click', () => {
    showImage(Number(button.dataset.lightbox));
    dialog.showModal();
  }));
  dialog.querySelector('[data-lightbox-previous]').addEventListener('click', () => showImage(currentIndex - 1));
  dialog.querySelector('[data-lightbox-next]').addEventListener('click', () => showImage(currentIndex + 1));
  dialog.querySelector('[data-lightbox-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') showImage(currentIndex - 1);
    if (event.key === 'ArrowRight') showImage(currentIndex + 1);
  });
}
