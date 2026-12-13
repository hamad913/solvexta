// Authenticates administrators and independently loads each management section.
import { createClient } from '@supabase/supabase-js';
import { adminLabels as labels } from '../../admin/content/admin-labels.js';
import { frontendConfig } from '../config/frontend-config.js';
import { createLoadingIndicator } from './loading-ui.js';

const SECTION_CONFIG = Object.freeze({
  enquiries: {
    path: '/api/admin/enquiries',
    responseKey: 'enquiries',
    title: labels.sectionTitles.enquiries,
    empty: labels.emptyEnquiries,
    error: labels.errorMessages.enquiries,
  },
  contacts: {
    path: '/api/admin/contacts',
    responseKey: 'messages',
    title: labels.sectionTitles.contacts,
    empty: labels.emptyMessages,
    error: labels.errorMessages.contacts,
  },
  articles: {
    path: '/api/admin/articles',
    responseKey: 'submissions',
    title: labels.sectionTitles.articles,
    empty: labels.emptyArticles,
    error: labels.errorMessages.articles,
  },
});

function textElement(tagName, text, className = '') {
  const element = document.createElement(tagName);
  element.textContent = text ?? '';
  if (className) element.className = className;
  return element;
}

function createShell(root) {
  root.innerHTML = `
    <div class="admin-app" data-admin-app>
      <aside class="admin-sidebar" aria-label="${labels.menuLabel}">
        <a class="admin-brand" href="/admin/" aria-label="${labels.brand} ${labels.adminHome}">
          <span class="admin-brand__mark" aria-hidden="true">S</span>
          <span class="admin-brand__word">${labels.brand}</span>
        </a>
        <nav class="admin-nav" aria-label="${labels.menuLabel}">
          <button class="admin-nav__link" type="button" data-admin-nav="overview" aria-current="page"><span class="admin-nav__icon" aria-hidden="true">⌂</span><span class="admin-nav__text">${labels.overview}</span></button>
          <button class="admin-nav__link" type="button" data-admin-nav="enquiries"><span class="admin-nav__icon" aria-hidden="true">↗</span><span class="admin-nav__text">${labels.enquiries}</span><span class="admin-nav__badge" data-admin-count="enquiries" hidden></span></button>
          <button class="admin-nav__link" type="button" data-admin-nav="contacts"><span class="admin-nav__icon" aria-hidden="true">✉</span><span class="admin-nav__text">${labels.messages}</span><span class="admin-nav__badge" data-admin-count="contacts" hidden></span></button>
          <button class="admin-nav__link" type="button" data-admin-nav="articles"><span class="admin-nav__icon" aria-hidden="true">▤</span><span class="admin-nav__text">${labels.articles}</span><span class="admin-nav__badge" data-admin-count="articles" hidden></span></button>
          <button class="admin-nav__link" type="button" data-admin-nav="work-projects"><span class="admin-nav__icon" aria-hidden="true">▦</span><span class="admin-nav__text">${labels.workProjects}</span></button>
        </nav>
        <div class="admin-sidebar__bottom">
          <button class="admin-nav__link" type="button" data-admin-nav="settings"><span class="admin-nav__icon" aria-hidden="true">⚙</span><span class="admin-nav__text">${labels.settings}</span></button>
          <button class="admin-sidebar__toggle" type="button" data-admin-collapse aria-label="${labels.collapseSidebar}"><span class="admin-nav__icon" aria-hidden="true">⇤</span><span class="admin-sidebar__toggle-text">${labels.collapseSidebar}</span></button>
        </div>
      </aside>
      <section class="admin-login" data-admin-login>
        <div class="admin-login-card">
          <span class="admin-topbar__eyebrow">${labels.loginEyebrow}</span>
          <h1>${labels.loginTitle}</h1>
          <p>${labels.loginDescription}</p>
          <p class="admin-live-status" data-admin-login-status role="status" aria-live="polite"></p>
          <form class="admin-login-form" data-admin-login-form>
            <div class="admin-field"><label for="admin-email">${labels.emailLabel}</label><input id="admin-email" name="email" type="email" autocomplete="username" required></div>
            <div class="admin-field"><label for="admin-password">${labels.passwordLabel}</label><input id="admin-password" name="password" type="password" autocomplete="current-password" required></div>
            <button class="admin-button admin-button--primary" type="submit">${labels.signIn}</button>
          </form>
        </div>
      </section>
      <section class="admin-main admin-workspace" data-admin-workspace hidden>
        <header class="admin-topbar">
          <div class="admin-topbar__heading">
            <span class="admin-topbar__eyebrow">${labels.eyebrow}</span>
            <h1 data-admin-page-title>${labels.overview}</h1>
            <p class="admin-topbar__description">${labels.pageDescription}</p>
          </div>
          <div class="admin-topbar__user">
            <span class="admin-user-email" data-admin-identity></span>
            <button class="admin-button" type="button" data-admin-logout>${labels.signOut}</button>
          </div>
          <button class="admin-button admin-nav-toggle" type="button" data-admin-mobile-menu aria-expanded="false" aria-label="${labels.menuLabel}">☰</button>
        </header>
        <p class="admin-live-status" data-admin-status role="status" aria-live="polite"></p>
        <section class="admin-panel" data-admin-panel="overview">
          <div class="admin-stats" data-admin-stats></div>
          <div class="admin-card">
            <div class="admin-panel__heading"><h2>${labels.sectionTitles.overview}</h2></div>
            <div class="admin-activity-list" data-admin-overview></div>
          </div>
        </section>
        ${Object.entries(SECTION_CONFIG).map(([name, config]) => `
          <section class="admin-panel" data-admin-panel="${name}" hidden>
            <div class="admin-card">
              <div class="admin-panel__heading"><h2>${config.title}</h2></div>
              <div class="admin-record-list" data-admin-list="${name}" aria-live="polite"></div>
            </div>
          </section>`).join('')}
        <section class="admin-panel" data-admin-panel="work-projects" hidden>
          <div class="admin-card"><div class="admin-panel__heading"><h2>${labels.workProjects}</h2></div><p>${labels.workProjectsDescription}</p><p class="admin-warning"><strong>Needs confirmation:</strong> kind, status, role, links, tech stack, and gallery fields must be reviewed before publishing. Projects with unresolved confirmation fields are not represented as verified work.</p></div>
        </section>
        <section class="admin-panel" data-admin-panel="settings" hidden>
          <div class="admin-card"><div class="admin-panel__heading"><h2>${labels.settings}</h2></div><p>${labels.settingsDescription}</p></div>
        </section>
      </section>
    </div>`;
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? labels.record.dateUnavailable : date.toLocaleString();
}

function createMetaLine(label, value) {
  const line = document.createElement('p');
  line.className = 'admin-record__meta';
  line.append(textElement('strong', `${label}: `), document.createTextNode(value || labels.record.notProvided));
  return line;
}

function createEnquiryCard(enquiry) {
  const card = document.createElement('article');
  card.className = 'admin-record';
  const heading = document.createElement('div');
  heading.className = 'admin-record__heading';
  heading.append(
    textElement('h3', enquiry.full_name || labels.record.unnamedEnquiry),
    textElement('span', enquiry.status || labels.newEnquiryStatus, 'admin-status-pill'),
  );
  card.append(
    heading,
    textElement('p', `${enquiry.business_name || labels.record.businessNotProvided} · ${formatDate(enquiry.created_at)}`, 'admin-record__subheading'),
    createMetaLine(labels.record.email, enquiry.work_email),
    createMetaLine(labels.record.phone, [enquiry.phone_country_code, enquiry.phone_number].filter(Boolean).join(' ')),
    createMetaLine(labels.record.country, enquiry.country),
    createMetaLine(labels.record.services, (enquiry.selected_service_ids || []).join(', ')),
    createMetaLine(labels.record.timeline, enquiry.timeline),
    createMetaLine(labels.record.budget, enquiry.budget_range),
  );
  if (enquiry.project_description) card.append(textElement('p', enquiry.project_description, 'admin-record__message'));
  if (enquiry.additional_notes) card.append(createMetaLine(labels.record.notes, enquiry.additional_notes));
  return card;
}

function createContactCard(message) {
  const card = document.createElement('article');
  card.className = 'admin-record';
  card.append(
    textElement('h3', message.subject || labels.sectionTitles.contacts),
    textElement('p', `${message.full_name || labels.record.unknownSender} · ${formatDate(message.created_at)}`, 'admin-record__subheading'),
    createMetaLine(labels.record.email, message.email),
  );
  if (message.phone_number) card.append(createMetaLine(labels.record.phone, message.phone_number));
  card.append(textElement('p', message.message || '', 'admin-record__message'));
  return card;
}

function createArticleCard(submission, reviewArticle) {
  const card = document.createElement('article');
  card.className = 'admin-record';
  card.append(
    textElement('h3', submission.title),
    textElement('p', `${submission.author_name} · ${submission.author_email} · ${formatDate(submission.created_at)}`, 'admin-record__subheading'),
    textElement('p', submission.summary, 'admin-record__message'),
  );
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = labels.record.readArticle;
  details.append(summary, textElement('p', submission.body, 'admin-record__article-body'));
  card.append(details);

  const actions = document.createElement('div');
  actions.className = 'admin-record__actions';
  for (const decision of ['approve', 'reject']) {
    const button = textElement('button', decision === 'approve' ? labels.record.approve : labels.record.reject, decision === 'approve' ? 'admin-button admin-button--primary' : 'admin-button');
    button.type = 'button';
    button.addEventListener('click', () => reviewArticle(submission, decision, actions));
    actions.append(button);
  }
  card.append(actions);
  return card;
}

function renderLoading(container) {
  container.replaceChildren(createLoadingIndicator(labels.loading));
}

function renderEmpty(container, message) {
  const state = textElement('p', message, 'admin-state admin-state--empty');
  container.replaceChildren(state);
}

function createErrorState(sectionName, error, retry) {
  const state = document.createElement('div');
  state.className = 'admin-state admin-state--error';
  const copy = document.createElement('div');
  copy.className = 'admin-state__copy';
  const reason = error.status === 403
    ? labels.noAdminAccess
    : `${SECTION_CONFIG[sectionName].error} ${error.status ? `${labels.serverStatus} (${error.status}).` : labels.serverUnreachable}`;
  copy.append(textElement('p', reason));
  const technical = document.createElement('details');
  technical.className = 'admin-state__details';
  const summary = document.createElement('summary');
  summary.textContent = labels.technicalDetails;
  const code = error.code || 'NETWORK_ERROR';
  technical.append(summary, textElement('code', `${labels.httpLabel} ${error.status || labels.networkStatus} · ${code}`));
  copy.append(technical);
  const retryButton = textElement('button', labels.retry, 'admin-button');
  retryButton.type = 'button';
  retryButton.addEventListener('click', retry);
  state.append(copy, retryButton);
  return state;
}

function renderError(container, sectionName, error, retry) {
  container.replaceChildren(createErrorState(sectionName, error, retry));
}

function renderOverview(container, results, retrySection) {
  container.replaceChildren();
  const recent = [
    ...(results.enquiries.status === 'fulfilled' ? results.enquiries.value.map((item) => ({
      kind: labels.activityKinds.enquiry,
      title: item.full_name || labels.record.unnamedEnquiry,
      date: item.created_at,
    })) : []),
    ...(results.contacts.status === 'fulfilled' ? results.contacts.value.map((item) => ({
      kind: labels.activityKinds.contact,
      title: item.subject || item.full_name || labels.sectionTitles.contacts,
      date: item.created_at,
    })) : []),
    ...(results.articles.status === 'fulfilled' ? results.articles.value.map((item) => ({
      kind: labels.activityKinds.article,
      title: item.title,
      date: item.created_at,
    })) : []),
  ].sort((first, second) => new Date(second.date) - new Date(first.date)).slice(0, 8);

  if (!recent.length && Object.values(results).some((result) => result.status === 'pending')) {
    renderLoading(container);
    return;
  }
  if (!recent.length) {
    renderEmpty(container, labels.emptyActivity);
  } else {
    recent.forEach((item) => {
      const row = document.createElement('article');
      row.className = 'admin-activity';
      row.append(
        textElement('span', item.kind, 'admin-activity__kind'),
        textElement('strong', item.title),
        textElement('time', formatDate(item.date)),
      );
      container.append(row);
    });
  }
  Object.entries(results)
    .filter(([, result]) => result.status === 'rejected')
    .forEach(([name, result]) => {
      container.append(createErrorState(name, result.reason, () => retrySection(name)));
    });
}

function renderStats(root, results) {
  const stats = [
    ['enquiries', labels.stats.enquiries],
    ['contacts', labels.stats.contacts],
    ['articles', labels.stats.articles],
  ];
  root.replaceChildren(...stats.map(([sectionName, label]) => {
    const result = results[sectionName];
    const card = document.createElement('article');
    card.className = 'admin-stat';
    card.append(textElement('span', label, 'admin-stat__label'));
    if (result.status === 'pending') {
      card.append(createLoadingIndicator(labels.loading, 'brand-loader--compact'));
    } else {
      const count = result.status === 'fulfilled' ? String(result.value.length) : labels.unavailable;
      card.append(textElement('strong', count, 'admin-stat__value'));
    }
    return card;
  }));
}

class AdminRequestError extends Error {
  constructor(message, status, code) {
    super(message);
    this.status = status;
    this.code = code || 'UNKNOWN_ERROR';
  }
}

export function initAdminDashboard() {
  const root = document.querySelector('[data-admin-dashboard]');
  if (!root) return;
  createShell(root);

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  const loginPanel = root.querySelector('[data-admin-login]');
  const loginForm = root.querySelector('[data-admin-login-form]');
  const workspace = root.querySelector('[data-admin-workspace]');
  const status = root.querySelector('[data-admin-status]');
  const loginStatus = root.querySelector('[data-admin-login-status]');
  const identity = root.querySelector('[data-admin-identity]');
  const app = root.querySelector('[data-admin-app]');
  const results = {
    enquiries: { status: 'pending' },
    contacts: { status: 'pending' },
    articles: { status: 'pending' },
  };
  const requestVersions = { enquiries: 0, contacts: 0, articles: 0 };
  let supabase;
  let isExpiringSession = false;
  let sessionInvalidated = false;

  function setNotice(message, loading = false) {
    [status, loginStatus].forEach((element) => {
      element.replaceChildren(loading ? createLoadingIndicator(message) : document.createTextNode(message));
    });
  }

  if (!supabaseUrl || !supabaseAnonKey) {
    loginForm.hidden = true;
    setNotice(labels.adminAuthenticationMissing);
    return;
  }

  supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true },
  });

  async function getAccessToken() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw new Error(labels.savedSessionError);
    if (!data.session) throw new AdminRequestError(labels.sessionExpired, 401, 'SESSION_MISSING');
    const expiresSoon = data.session.expires_at && data.session.expires_at * 1000 < Date.now() + 60_000;
    if (!expiresSoon) return data.session.access_token;
    const { data: refreshed, error: refreshError } = await supabase.auth.refreshSession();
    if (refreshError || !refreshed.session) {
      throw new AdminRequestError(labels.sessionExpired, 401, 'SESSION_REFRESH_FAILED');
    }
    return refreshed.session.access_token;
  }

  async function adminRequest(path, options = {}) {
    let token;
    try {
      token = await getAccessToken();
    } catch (error) {
      if (error instanceof AdminRequestError) throw error;
      throw new AdminRequestError(error.message, 0, 'SESSION_ERROR');
    }
    let response;
    try {
      response = await fetch(`${frontendConfig.apiBaseUrl}${path}`, {
        ...options,
        headers: { Authorization: `Bearer ${token}`, ...(options.headers || {}) },
      });
    } catch {
      throw new AdminRequestError(labels.serverUnreachable, 0, 'NETWORK_ERROR');
    }
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new AdminRequestError(result.message || labels.serverStatus, response.status, result.code);
    }
    return result;
  }

  function setActiveSection(name) {
    root.querySelectorAll('[data-admin-nav]').forEach((button) => {
      if (button.dataset.adminNav === name) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    root.querySelectorAll('[data-admin-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.adminPanel !== name;
    });
    const titles = {
      overview: labels.overview,
      enquiries: labels.enquiries,
      contacts: labels.messages,
      articles: labels.articles,
      'work-projects': labels.workProjects,
      settings: labels.settings,
    };
    root.querySelector('[data-admin-page-title]').textContent = titles[name] || labels.overview;
    app.removeAttribute('data-sidebar-open');
    root.querySelector('[data-admin-mobile-menu]').setAttribute('aria-expanded', 'false');
  }

  async function expireSession() {
    if (isExpiringSession) return;
    isExpiringSession = true;
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error(labels.sessionClearFailed, error);
    }
    app.removeAttribute('data-authenticated');
    workspace.hidden = true;
    loginPanel.hidden = false;
    loginForm.reset();
    sessionInvalidated = true;
    setNotice(labels.sessionExpired);
    isExpiringSession = false;
  }

  function updateCounts() {
    for (const name of Object.keys(SECTION_CONFIG)) {
      const badge = root.querySelector(`[data-admin-count="${name}"]`);
      const result = results[name];
      if (result.status !== 'fulfilled') {
        badge.hidden = true;
        continue;
      }
      const count = name === 'enquiries'
        ? result.value.filter((item) => (item.status || 'new') === 'new').length
        : result.value.length;
      badge.textContent = String(count);
      badge.hidden = count === 0;
    }
    renderStats(root.querySelector('[data-admin-stats]'), results);
    renderOverview(root.querySelector('[data-admin-overview]'), results, loadSection);
  }

  async function loadSection(name) {
    const container = root.querySelector(`[data-admin-list="${name}"]`);
    const config = SECTION_CONFIG[name];
    const version = ++requestVersions[name];
    renderLoading(container);
    try {
      const response = await adminRequest(config.path);
      if (version !== requestVersions[name]) return;
      const items = response[config.responseKey];
      if (!Array.isArray(items)) throw new AdminRequestError(labels.unexpectedResponse, 502, 'INVALID_RESPONSE');
      results[name] = { status: 'fulfilled', value: items };
      if (items.length === 0) {
        renderEmpty(container, config.empty);
      } else {
        const renderItem = {
          enquiries: createEnquiryCard,
          contacts: createContactCard,
          articles: (submission) => createArticleCard(submission, reviewArticle),
        }[name];
        container.replaceChildren(...items.map(renderItem));
      }
      updateCounts();
    } catch (error) {
      if (version !== requestVersions[name]) return;
      if (error.status === 401) {
        await expireSession();
        return;
      }
      results[name] = { status: 'rejected', reason: error };
      renderError(container, name, error, () => loadSection(name));
      updateCounts();
      if (error.status === 403) setNotice(labels.noAdminAccess);
    }
  }

  async function reviewArticle(submission, decision, actions) {
    actions.querySelectorAll('button').forEach((button) => { button.disabled = true; });
    setNotice(labels.savingDecision, true);
    try {
      await adminRequest(`/api/admin/articles/${encodeURIComponent(submission.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision }),
      });
      setNotice(decision === 'approve' ? labels.articleApproved : labels.articleRejected);
      await loadSection('articles');
    } catch (error) {
      if (error.status === 401) {
        await expireSession();
        return;
      }
      const section = root.querySelector('[data-admin-list="articles"]');
      renderError(section, 'articles', error, () => loadSection('articles'));
      setNotice(error.status === 403 ? labels.noAdminAccess : `${labels.errorMessages.articles} ${error.status ? `${labels.serverStatus} (${error.status}).` : labels.serverUnreachable}`);
    }
  }

  async function loadDashboard(session) {
    sessionInvalidated = false;
    app.setAttribute('data-authenticated', 'true');
    loginPanel.hidden = true;
    workspace.hidden = false;
    identity.textContent = session.user.email || labels.brand;
    setNotice(labels.loadingDashboard, true);
    for (const name of Object.keys(SECTION_CONFIG)) renderLoading(root.querySelector(`[data-admin-list="${name}"]`));
    renderLoading(root.querySelector('[data-admin-overview]'));
    await Promise.all(Object.keys(SECTION_CONFIG).map(loadSection));
    if (sessionInvalidated) return;
    if (Object.values(results).some((result) => result.status === 'rejected' && result.reason.status === 403)) {
      setNotice(labels.noAdminAccess);
    } else {
      setNotice('');
    }
  }

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submitButton = loginForm.querySelector('[type="submit"]');
    const idleLabel = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.replaceChildren(createLoadingIndicator(labels.signingIn));
    setNotice(labels.signingIn, true);
    const formData = new FormData(loginForm);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.get('email'),
        password: formData.get('password'),
      });
      if (error || !data.session) {
        setNotice(error?.message || labels.signInFailed);
        return;
      }
      await loadDashboard(data.session);
    } catch (error) {
      console.error(labels.signInLog, error);
      setNotice(labels.signInFailed);
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = idleLabel;
    }
  });

  root.querySelector('[data-admin-logout]').addEventListener('click', async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        setNotice(error.message || labels.signOutFailed);
      } else {
        app.removeAttribute('data-authenticated');
        app.removeAttribute('data-sidebar-open');
        workspace.hidden = true;
        loginPanel.hidden = false;
        loginForm.reset();
        identity.textContent = '';
        setNotice(labels.loginRequired);
      }
    } catch (error) {
      console.error(labels.signOutLog, error);
      setNotice(labels.signOutFailed);
    }
    button.disabled = false;
  });

  root.querySelectorAll('[data-admin-nav]').forEach((button) => {
    button.addEventListener('click', () => setActiveSection(button.dataset.adminNav));
  });
  root.querySelector('[data-admin-collapse]').addEventListener('click', () => {
    const isCollapsed = app.dataset.sidebarCollapsed === 'true';
    app.dataset.sidebarCollapsed = String(!isCollapsed);
    const button = root.querySelector('[data-admin-collapse]');
    button.setAttribute('aria-label', isCollapsed ? labels.collapseSidebar : labels.expandSidebar);
    button.querySelector('.admin-sidebar__toggle-text').textContent = isCollapsed ? labels.collapseSidebar : labels.expandSidebar;
  });
  root.querySelector('[data-admin-mobile-menu]').addEventListener('click', (event) => {
    const isOpen = app.dataset.sidebarOpen === 'true';
    app.dataset.sidebarOpen = String(!isOpen);
    event.currentTarget.setAttribute('aria-expanded', String(!isOpen));
  });

  supabase.auth.getSession().then(({ data, error }) => {
    if (error) {
      setNotice(labels.savedSessionError);
      return;
    }
    if (data.session) loadDashboard(data.session);
    else setNotice(labels.loginRequired);
  }).catch((error) => {
    console.error(labels.savedSessionCheckFailed, error);
    setNotice(labels.savedSessionError);
  });
}
