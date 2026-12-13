import {
  getPublishedArticle,
  getPublishedArticles,
  submitArticleSubmission,
} from '../services/api-client.js';
import { createLoadingIndicator } from './loading-ui.js';

function createArticleCard(article, index) {
  const card = document.createElement('a');
  card.className = 'insight-card insight-card--community';
  card.href = `/insights/community-article.html?slug=${encodeURIComponent(article.slug)}`;

  const number = document.createElement('span');
  number.className = 'insight-card__number';
  number.textContent = String(index + 1).padStart(2, '0');

  const category = document.createElement('span');
  category.className = 'insight-card__category';
  category.textContent = 'Community article';

  const title = document.createElement('h3');
  title.textContent = article.title;

  const summary = document.createElement('p');
  summary.textContent = article.summary;

  const meta = document.createElement('span');
  meta.className = 'insight-card__meta';
  const author = document.createElement('span');
  author.textContent = article.author_name;
  const date = document.createElement('time');
  date.dateTime = article.published_at;
  date.textContent = new Date(article.published_at).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  meta.append(author, date);

  const readLink = document.createElement('span');
  readLink.className = 'insight-card__read';
  readLink.append(document.createTextNode('Read article '));
  const arrow = document.createElement('span');
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '↗';
  readLink.append(arrow);

  card.append(number, category, title, summary, meta, readLink);
  return card;
}

async function renderPublishedArticles(root, status) {
  status.replaceChildren(createLoadingIndicator('Loading community articles…'));
  try {
    const { articles } = await getPublishedArticles();
    root.replaceChildren();
    if (!articles.length) {
      status.textContent = 'No community articles have been published yet. Yours could be first.';
      return;
    }
    status.textContent = '';
    articles.forEach((article, index) => root.append(createArticleCard(article, index)));
  } catch {
    status.textContent = 'Community articles could not be loaded right now. Please try again later.';
  }
}

async function renderCommunityArticle(root) {
  const status = root.querySelector('[data-community-article-status]');
  const content = root.querySelector('[data-community-article-content]');
  const slug = new URLSearchParams(window.location.search).get('slug');
  if (!slug) {
    status.textContent = 'This article could not be found.';
    return;
  }

  status.replaceChildren(createLoadingIndicator('Loading article…'));
  try {
    const { article } = await getPublishedArticle(slug);
    root.querySelector('[data-community-article-category]').textContent = 'Community article';
    root.querySelector('[data-community-article-title]').textContent = article.title;
    root.querySelector('[data-community-article-summary]').textContent = article.summary;
    root.querySelector('[data-community-article-author]').textContent = article.author_name;
    const date = root.querySelector('[data-community-article-date]');
    date.dateTime = article.published_at;
    date.textContent = new Date(article.published_at).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    content.replaceChildren();
    article.body.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean).forEach((paragraph) => {
      const element = document.createElement('p');
      element.textContent = paragraph;
      content.append(element);
    });
    status.textContent = '';
  } catch {
    status.textContent = 'This article could not be loaded right now. Please try again later.';
  }
}

function initSubmissionForm(form) {
  const status = form.querySelector('[data-submission-status]');
  const submitButton = form.querySelector('button[type="submit"]');
  const idleMarkup = submitButton.innerHTML;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    submitButton.disabled = true;
    submitButton.replaceChildren(createLoadingIndicator('Submitting your article…'));
    status.textContent = '';
    const payload = Object.fromEntries(new FormData(form));
    payload.publicationConsent = form.elements.publicationConsent.checked;

    try {
      const result = await submitArticleSubmission(payload);
      form.reset();
      status.textContent = result.message;
    } catch (error) {
      status.textContent = error.message || 'Your article could not be submitted. Please try again.';
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = idleMarkup;
    }
  });
}

export function initInsightsPage() {
  const articlesRoot = document.querySelector('[data-community-articles]');
  if (articlesRoot) {
    renderPublishedArticles(articlesRoot, document.querySelector('[data-community-articles-status]'));
  }

  const form = document.querySelector('[data-article-submission-form]');
  if (form) initSubmissionForm(form);

  const communityArticle = document.querySelector('[data-community-article]');
  if (communityArticle) renderCommunityArticle(communityArticle);
}
