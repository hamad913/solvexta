// The only frontend module that calls the backend API.
import { frontendConfig } from '../config/frontend-config.js';

async function requestJson(path, options = {}) {
  const response = await fetch(`${frontendConfig.apiBaseUrl}${path}`, options);
  const data = await response.json().catch(() => ({ message: 'The server returned an unreadable response.' }));
  if (!response.ok) throw new Error(data.message || 'Unable to complete the request.');
  return data;
}

function postJson(path, payload) {
  return requestJson(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function submitProjectEnquiry(payload) {
  return postJson('/api/enquiries', payload);
}

export function submitContactMessage(payload) {
  return postJson('/api/contact', payload);
}

export function sendChatbotMessage(payload) {
  return postJson('/api/chatbot', payload);
}

export function submitArticleSubmission(payload) {
  return postJson('/api/articles', payload);
}

export function getPublishedArticles() {
  return requestJson('/api/articles');
}

export function getPublishedArticle(slug) {
  return requestJson(`/api/articles/${encodeURIComponent(slug)}`);
}
