import { workProjects } from '../../content/work-projects.js';

const kindLabels = {
  client_project: 'Client project',
  own_project: 'Founder-built product',
  academic_project: 'Academic project',
  internal_demo: 'Internal demo',
  concept_project: 'Concept',
};

export function initProjectDetail() {
  const root = document.querySelector('[data-project-detail]');
  if (!root) return;
  const project = workProjects.find((item) => item.slug === root.dataset.projectDetail);
  if (!project) {
    root.innerHTML = '<section class="section"><div class="container"><h1>Project unavailable</h1></div></section>';
    return;
  }

  const kind = project.kind ? kindLabels[project.kind] : 'Type pending confirmation';
  const section = (heading, content) => content ? `<section class="section"><div class="container"><p class="eyebrow">Project detail</p><h2>${heading}</h2>${content}</div></section>` : '';
  const list = (items) => items?.length ? `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>` : '';
  const chips = (items) => items?.length ? `<div class="chip-group">${items.map((item) => `<span class="chip">${item}</span>`).join('')}</div>` : '';
  const gallery = project.gallery?.length
    ? `<div class="project-gallery">${project.gallery.map((image, index) => `<figure><button type="button" data-lightbox="${index}" aria-label="Open ${image.alt}"><img src="${image.src}" alt="${image.alt}" loading="lazy"></button>${image.caption ? `<figcaption>${image.caption}</figcaption>` : ''}</figure>`).join('')}</div>`
    : `<div class="project-cover-fallback"><strong>${project.name}</strong><small>Screenshots coming soon</small></div>`;
  const links = [];
  if (project.links.live) links.push(`<a class="button button--primary" href="${project.links.live}" target="_blank" rel="noopener">Visit live site</a>`);
  if (project.links.demo) links.push(`<a class="button button--secondary" href="${project.links.demo}" target="_blank" rel="noopener">Watch demo</a>`);
  if (project.links.repository) links.push(`<a class="button button--secondary" href="${project.links.repository}" target="_blank" rel="noopener">View repository</a>`);

  root.innerHTML = `
    <section class="hero"><div class="container"><p class="eyebrow">${kind}</p><h1>${project.name}</h1><p>${project.summary}</p>${project.coverImage ? `<img class="project-detail__cover" src="${project.coverImage}" alt="${project.coverImageAlt}" fetchpriority="high">` : ''}</div></section>
    ${section('Overview', `<dl class="project-meta">${project.status ? `<div><dt>Status</dt><dd>${project.status.replaceAll('_', ' ')}</dd></div>` : ''}${project.year ? `<div><dt>Year</dt><dd>${project.year}</dd></div>` : ''}${project.role ? `<div><dt>Founder role</dt><dd>${project.role}</dd></div>` : ''}<div><dt>Kind</dt><dd>${kind}</dd></div>${project.category ? `<div><dt>Category</dt><dd>${project.category}</dd></div>` : ''}</dl>`)}
    ${section('The problem', project.problem ? `<p>${project.problem}</p>` : '')}
    ${section('What I built', project.solution ? `<p>${project.solution}</p>` : '')}
    ${section('Key features', list(project.keyFeatures))}
    ${section('Tech stack', chips(project.techStack))}
    ${section('Honest notes', project.limitations ? `<p>${project.limitations}</p>` : '')}
    ${section('Screenshots', gallery)}
    ${section('Links', links.length ? links.join('') : '')}
    ${project.outcomeNotes ? section('Outcome', `<p>${project.outcomeNotes}</p>`) : ''}
    <section class="cta-banner"><div class="container cta-banner__inner"><div><p class="eyebrow eyebrow--light">Start a conversation</p><h2>Need something similar?</h2></div><a class="button button--light" href="/start-project.html">Start a project</a></div></section>`;

  const lightboxButtons = [...root.querySelectorAll('[data-lightbox]')];
  if (lightboxButtons.length) {
    const dialog = document.createElement('dialog');
    dialog.className = 'project-lightbox';
    dialog.innerHTML = '<button type="button" data-lightbox-close aria-label="Close screenshot">&times;</button><img alt=""><p></p>';
    document.body.append(dialog);
    const dialogImage = dialog.querySelector('img');
    const dialogCaption = dialog.querySelector('p');
    lightboxButtons.forEach((button) => button.addEventListener('click', () => {
      const image = project.gallery[Number(button.dataset.lightbox)];
      dialogImage.src = image.src;
      dialogImage.alt = image.alt;
      dialogCaption.textContent = image.caption || '';
      dialog.showModal();
    }));
    dialog.querySelector('[data-lightbox-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  }

  if (project.kind) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: project.name,
      applicationCategory: project.category,
      description: project.summary,
    });
    document.head.append(script);
  }
}
