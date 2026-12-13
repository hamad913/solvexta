import {
  budgetRanges,
  faqs,
  processSteps,
  services,
  siteSettings,
  solutionGroups,
  workProjects,
} from '../../content/standalone-home.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const serviceById = Object.fromEntries(services.map((service) => [service.id, service]));

function setLayerOpen(layer, isOpen) {
  if (!layer) return;
  if (isOpen) {
    layer.hidden = false;
    window.requestAnimationFrame(() => layer.classList.add('is-open'));
  } else {
    layer.classList.remove('is-open');
    window.setTimeout(() => {
      if (!layer.classList.contains('is-open')) layer.hidden = true;
    }, reducedMotion ? 0 : 300);
  }
}

function initHeaderAndMenus() {
  const header = $('[data-site-header]');
  if (!header) return;

  const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const trigger = $('[data-mega-trigger]');
  const mega = $('[data-mega]');
  if (trigger && mega) {
    mega.innerHTML = `<div class="mega__inner container">
      <div class="mega__tabs" role="tablist" aria-label="Service groups">${solutionGroups.map((group, index) => `<button class="mega__tab" type="button" role="tab" data-mega-tab="${index}" aria-selected="${index === 0}">${group.title}</button>`).join('')}</div>
      <div class="mega__body" data-mega-body></div></div>`;
    const body = $('[data-mega-body]', mega);

    const showGroup = (index) => {
      const group = solutionGroups[index];
      const featured = workProjects.find((project) => project.serviceIds.some((id) => group.serviceIds.includes(id)));
      $$('[data-mega-tab]', mega).forEach((tab, tabIndex) => tab.setAttribute('aria-selected', String(tabIndex === index)));
      body.innerHTML = `<ul class="mega__links">${group.serviceIds.map((id) => `<li><a href="${serviceById[id].url}"><strong>${serviceById[id].name}</strong><span>${serviceById[id].blurb}</span></a></li>`).join('')}</ul>
        <p class="mega__summary">${group.summary}</p>
        ${featured ? `<a class="mega__featured" href="/#work"><div class="project-visual" data-hue="${featured.hue}"><img src="${featured.image}" alt="" loading="lazy"></div><span class="tag">${featured.kind}</span><strong>${featured.name}</strong></a>` : ''}`;
      $$('[data-hue]', body).forEach((element) => element.style.setProperty('--hue', element.dataset.hue));
    };
    showGroup(0);

    let closeTimer;
    const open = () => {
      window.clearTimeout(closeTimer);
      setLayerOpen(mega, true);
      trigger.setAttribute('aria-expanded', 'true');
    };
    const close = () => {
      setLayerOpen(mega, false);
      trigger.setAttribute('aria-expanded', 'false');
    };
    trigger.addEventListener('click', () => trigger.getAttribute('aria-expanded') === 'true' ? close() : open());
    trigger.addEventListener('mouseenter', open);
    header.addEventListener('mouseleave', () => { closeTimer = window.setTimeout(close, 120); });
    mega.addEventListener('click', (event) => { if (event.target.closest('a')) close(); });
    mega.addEventListener('mouseover', (event) => {
      const tab = event.target.closest('[data-mega-tab]');
      if (tab) showGroup(Number(tab.dataset.megaTab));
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && trigger.getAttribute('aria-expanded') === 'true') {
        close();
        trigger.focus();
      }
    });
  }

  const mobileToggle = $('[data-mobile-toggle]');
  const mobileMenu = $('[data-mobile-menu]');
  if (mobileToggle && mobileMenu) {
    mobileMenu.innerHTML = `<nav class="mobile-menu__inner" aria-label="Mobile">
      <p>Services</p><ul>${services.map((service) => `<li><a href="${service.url}">${service.name}</a></li>`).join('')}</ul>
      <ul><li><a href="/#work">Work</a></li><li><a href="/about.html">Company</a></li><li><a href="/insights/">Insights</a></li><li><a href="/contact.html">Contact</a></li></ul>
      <a class="button button--primary" href="${siteSettings.startProjectUrl}">Start a Project<span class="button__arrow" aria-hidden="true"></span></a></nav>`;
    const setOpen = (open) => {
      setLayerOpen(mobileMenu, open);
      mobileToggle.setAttribute('aria-expanded', String(open));
      mobileToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.classList.toggle('is-locked', open);
    };
    mobileToggle.addEventListener('click', () => setOpen(mobileToggle.getAttribute('aria-expanded') !== 'true'));
    mobileMenu.addEventListener('click', (event) => { if (event.target.closest('a')) setOpen(false); });
  }
}

function initWorldClocks() {
  const root = $('[data-world-clocks]');
  if (!root) return;
  const locations = [
    { name: 'Lahore', timeZone: 'Asia/Karachi', home: true },
    { name: 'Riyadh', timeZone: 'Asia/Riyadh' },
    { name: 'London', timeZone: 'Europe/London' },
    { name: 'New York', timeZone: 'America/New_York' },
  ];
  const timeFormatter = (timeZone) => new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const partsFor = (date, timeZone) => Object.fromEntries(
    timeFormatter(timeZone).formatToParts(date).map(({ type, value }) => [type, value]),
  );
  const clockMarkup = (location, index) => `<article class="world-clock${location.home ? ' is-home' : ''}">
    <div class="clock-face" aria-hidden="true">${Array.from({ length: 12 }, (_, mark) => `<i class="clock-face__tick" style="--tick:${mark * 30}deg"></i>`).join('')}
      <i class="clock-face__hand clock-face__hand--hour" data-clock-hour="${index}"></i>
      <i class="clock-face__hand clock-face__hand--minute" data-clock-minute="${index}"></i>
      <i class="clock-face__hand clock-face__hand--second" data-clock-second="${index}"></i>
      <i class="clock-face__pin"></i>
    </div>
    <h3>${location.name}</h3><p class="world-clock__time" data-clock-time="${index}">--:--</p>
    <p class="world-clock__offset" data-clock-offset="${index}">${location.home ? 'HOME · PKT' : 'UTC'}</p>
  </article>`;
  root.innerHTML = locations.map(clockMarkup).join('');

  const update = () => {
    const now = new Date();
    const home = partsFor(now, locations[0].timeZone);
    const homeAsUtc = Date.UTC(Number(home.year), Number(home.month) - 1, Number(home.day), Number(home.hour), Number(home.minute));
    const headline = $('[data-clock-headline]');
    if (headline) headline.textContent = `${home.hour}:${home.minute}`;
    locations.forEach((location, index) => {
      const parts = partsFor(now, location.timeZone);
      const hour = Number(parts.hour);
      const minute = Number(parts.minute);
      const second = now.getSeconds();
      const hourAngle = ((hour % 12) + minute / 60) * 30;
      const minuteAngle = (minute + second / 60) * 6;
      const setHand = (selector, angle) => {
        const hand = $(`${selector}[data-clock-${selector.split('--').pop()}="${index}"]`, root);
        if (hand) hand.style.transform = `rotate(${angle}deg)`;
      };
      setHand('.clock-face__hand--hour', hourAngle);
      setHand('.clock-face__hand--minute', minuteAngle);
      setHand('.clock-face__hand--second', second * 6);
      $(`[data-clock-time="${index}"]`, root).textContent = `${parts.hour}:${parts.minute}`;
      if (!location.home) {
        const localAsUtc = Date.UTC(Number(parts.year || now.getUTCFullYear()), Number(parts.month || 1) - 1, Number(parts.day || 1), hour, minute);
        let offset = Math.round((localAsUtc - homeAsUtc) / 3_600_000);
        if (offset > 12) offset -= 24;
        if (offset < -12) offset += 24;
        $(`[data-clock-offset="${index}"]`, root).textContent = `${offset >= 0 ? '+' : ''}${offset}H FROM PKT`;
      }
    });
  };
  update();
  window.setInterval(update, 1000);
}

function initBookingDialog() {
  const dialog = $('[data-call-dialog]');
  if (!dialog) return;
  const dateRoot = $('[data-call-dates]', dialog);
  const timeRoot = $('[data-call-times]', dialog);
  const continueButton = $('[data-call-continue]', dialog);
  const monthLabel = $('[data-call-month]', dialog);
  let visibleMonth = new Date();
  let selectedDate = '';
  let selectedTime = '';
  const timeZone = 'Asia/Karachi';
  const timeSlots = ['10:00 AM', '1:30 PM', '4:00 PM'];

  const dateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const renderDates = () => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const dayCount = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    monthLabel.textContent = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(firstDay);
    const now = new Date();
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    $('[data-call-prev]', dialog).disabled = firstDay <= currentMonth;
    const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
    const weekdayMarkup = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => `<span class="call-dialog__weekday">${day}</span>`).join('');
    const dayMarkup = Array.from({ length: 42 }, (_, index) => {
      const dayNumber = index - startOffset + 1;
      if (dayNumber < 1 || dayNumber > dayCount) return '<span class="call-dialog__empty" aria-hidden="true"></span>';
      const date = new Date(year, month, dayNumber);
      const isPast = date <= today;
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
      const key = dateKey(date);
      const disabled = isPast || isWeekend;
      return `<button class="call-dialog__date${selectedDate === key ? ' is-selected' : ''}" type="button" data-call-date="${key}" ${disabled ? 'disabled' : ''} aria-pressed="${selectedDate === key}">${dayNumber}</button>`;
    }).join('');
    dateRoot.innerHTML = weekdayMarkup + dayMarkup;
  };
  const renderTimes = () => {
    timeRoot.innerHTML = timeSlots.map((time) => `<button class="call-dialog__time${time === selectedTime ? ' is-selected' : ''}" type="button" data-call-time="${time}" aria-pressed="${time === selectedTime}" ${selectedDate ? '' : 'disabled'}>${time}</button>`).join('');
    continueButton.disabled = !selectedDate || !selectedTime;
  };

  $$('[data-book-call]').forEach((button) => button.addEventListener('click', () => {
    if (!dialog.open) dialog.showModal();
  }));
  $('[data-call-close]', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  $('[data-call-prev]', dialog).addEventListener('click', () => {
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1);
    renderDates();
  });
  $('[data-call-next]', dialog).addEventListener('click', () => {
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1);
    renderDates();
  });
  dateRoot.addEventListener('click', (event) => {
    const dateButton = event.target.closest('[data-call-date]');
    if (!dateButton) return;
    selectedDate = dateButton.dataset.callDate;
    selectedTime = '';
    renderDates();
    renderTimes();
  });
  timeRoot.addEventListener('click', (event) => {
    const timeButton = event.target.closest('[data-call-time]');
    if (!timeButton) return;
    selectedTime = timeButton.dataset.callTime;
    renderTimes();
  });
  continueButton.addEventListener('click', () => {
    if (!selectedDate || !selectedTime) return;
    const date = new Date(`${selectedDate}T12:00:00+05:00`);
    const dateLabel = new Intl.DateTimeFormat('en', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone,
    }).format(date);
    const preference = `Preferred call time: ${dateLabel} at ${selectedTime} PKT. This is a request only; please confirm availability by email.`;
    try {
      const key = 'solvexta-project-draft';
      const saved = JSON.parse(window.sessionStorage.getItem(key) || '{}');
      const values = { ...(saved.values || {}) };
      values.additionalNotes = [values.additionalNotes, preference].filter(Boolean).join('\n\n');
      window.sessionStorage.setItem(key, JSON.stringify({
        ...saved,
        selectedServiceIds: saved.selectedServiceIds || [],
        values,
      }));
    } catch (error) {
      window.console.error('Unable to save call preference for the project form.', error);
      $('[data-call-status]', dialog).textContent = 'We could not save your preferred time. Please try again.';
      return;
    }
    dialog.close();
    window.location.href = siteSettings.startProjectUrl;
  });
  renderDates();
  renderTimes();
}

function initProjectStrip() {
  const track = $('[data-marquee-track]');
  if (!track) return;
  const card = (project) => `<li class="strip-card"><div class="project-visual" data-hue="${project.hue}"><img src="${project.image}" alt="${project.name} gig cover artwork" loading="lazy"></div><p>${project.name} · ${project.kind}</p></li>`;
  const cards = workProjects.map(card).join('');
  track.innerHTML = cards + cards;
  $$('[data-hue]', track).forEach((element) => element.style.setProperty('--hue', element.dataset.hue));
  $$('li', track).slice(workProjects.length).forEach((item) => item.setAttribute('aria-hidden', 'true'));
}

function initWorkGallery() {
  const list = $('[data-work-list]');
  if (!list) return () => {};
  const filters = $('[data-work-filters]');
  const countLabel = $('[data-work-count]');
  const emptyMessage = $('[data-work-empty]');
  filters.innerHTML = [{ id: 'all', name: 'All' }, ...services].map((service) => `<button class="chip" type="button" data-filter="${service.id}" aria-pressed="${service.id === 'all'}">${service.name}</button>`).join('');
  list.innerHTML = workProjects.map((project) => `<li class="work-card" data-services="${project.serviceIds.join(' ')}">
    <a class="work-card__link" href="/work/${project.slug}.html"><div class="work-card__media"><div class="project-visual" data-hue="${project.hue}"><img src="${project.image}" alt="${project.name} gig cover artwork" loading="lazy"></div></div>
    <div><h3 class="work-card__title">${project.name}</h3><div class="work-card__tags"><span class="tag">${project.kind}</span>${project.serviceIds.map((id) => `<span class="tag">${serviceById[id].name}</span>`).join('')}</div></div></a></li>`).join('');
  $$('[data-hue]', list).forEach((element) => element.style.setProperty('--hue', element.dataset.hue));
  const cards = $$('.work-card', list);

  const applyFilter = (serviceId) => {
    let visibleCount = 0;
    cards.forEach((card) => {
      const isMatch = serviceId === 'all' || card.dataset.services.split(' ').includes(serviceId);
      if (isMatch) {
        visibleCount += 1;
        card.hidden = false;
        window.requestAnimationFrame(() => card.classList.remove('is-filtered-out'));
      } else {
        card.classList.add('is-filtered-out');
        window.setTimeout(() => {
          if (card.classList.contains('is-filtered-out')) card.hidden = true;
        }, reducedMotion ? 0 : 280);
      }
    });
    $$('[data-filter]', filters).forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.filter === serviceId)));
    countLabel.textContent = String(visibleCount);
    emptyMessage.hidden = visibleCount > 0;
  };
  filters.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-filter]');
    if (chip) applyFilter(chip.dataset.filter);
  });
  $$('[data-view-button]').forEach((button) => button.addEventListener('click', () => {
    list.dataset.view = button.dataset.viewButton;
    $$('[data-view-button]').forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
  }));
  applyFilter('all');

  $$('[data-topic]').forEach((link) => link.addEventListener('click', (event) => {
    event.preventDefault();
    applyFilter(link.dataset.topic);
    $('#work')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  }));
  return applyFilter;
}

function initSolutionTabs() {
  const tabList = $('[data-solution-tabs]');
  const panelList = $('[data-solution-panels]');
  if (!tabList || !panelList) return;
  tabList.innerHTML = solutionGroups.map((group, index) => `<button class="solutions__tab" type="button" role="tab" id="solution-tab-${index}" aria-controls="solution-panel-${index}" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}"><span class="solutions__step">${String(index + 1).padStart(2, '0')}</span><span>${group.title}</span></button>`).join('');
  const visualFor = (index, label) => {
    if (index === 1) return `<div class="solution-chat" aria-hidden="true"><div class="solution-chat__head"><span class="solution-chat__avatar">S</span><div><strong>SOLVEXTA Assistant</strong><small>Typically replies instantly</small></div></div><div class="solution-chat__messages"><p class="is-user">Can you help me qualify a new lead?</p><p>Yes. I can collect the project details and route qualified enquiries to your team.</p><p class="is-user">What information do you need?</p></div><div class="solution-chat__input">Type a message <span>Send</span></div><b>${label}</b></div>`;
    if (index === 2) return `<div class="solution-product" aria-hidden="true"><div class="solution-product__sidebar"><span></span><span></span><span></span><span></span></div><div class="solution-product__canvas"><div class="solution-product__bar"><i></i><i></i><i></i></div><strong>Analytics overview</strong><div class="solution-product__cards"><span><small>Visitors</small><b>24.8k</b></span><span><small>Conversion</small><b>8.4%</b></span></div><div class="solution-product__chart"><i></i><i></i><i></i><i></i><i></i></div></div><b>${label}</b></div>`;
    if (index === 3) return `<div class="solution-site" aria-hidden="true"><div class="solution-site__window"><div class="solution-site__nav"><strong>brand.</strong><span>Work&nbsp;&nbsp; Studio&nbsp;&nbsp; Contact</span></div><div class="solution-site__hero"><div><small>Digital studio</small><strong>Better products,<br>made clearly.</strong><span>View our work</span></div><img src="/images/examples/website.jpg" alt="" loading="lazy"></div></div><b>${label}</b></div>`;
    return `<div class="solution-automation" aria-hidden="true"><div class="solution-automation__flow"><span><i>+</i><b>New enquiry</b></span><em></em><span class="is-ai"><i>AI</i><b>Qualify</b></span><em></em><span><i>✓</i><b>Team notified</b></span></div><div class="solution-automation__log"><small>Latest activity</small><p><i></i><span><b>Lead qualified</b><small>Completed just now</small></span></p><p><i></i><span><b>CRM updated</b><small>Completed just now</small></span></p></div><b>${label}</b></div>`;
  };
  panelList.innerHTML = solutionGroups.map((group, index) => `<div class="solutions__panel" role="tabpanel" id="solution-panel-${index}" aria-labelledby="solution-tab-${index}" ${index === 0 ? '' : 'hidden'}>
    <div><h3>${group.title}</h3><p>${group.summary}</p><ul class="solutions__links">${group.serviceIds.map((id) => `<li><a href="${serviceById[id].url}">${serviceById[id].name}</a></li>`).join('')}</ul><a class="button button--primary" href="${siteSettings.startProjectUrl}">Get a quote<span class="button__arrow" aria-hidden="true"></span></a></div>
    ${visualFor(index, group.visualLabel)}</div>`).join('');
  const tabs = $$('[role="tab"]', tabList);
  const panels = $$('[role="tabpanel"]', panelList);
  const track = $('[data-solutions-track]');
  const stage = $('[data-solutions-stage]');
  const desktopScroll = window.matchMedia('(min-width: 1100px)');
  let scrollFrame = 0;
  const select = (index) => {
    tabs.forEach((tab, tabIndex) => {
      tab.setAttribute('aria-selected', String(tabIndex === index));
      tab.tabIndex = tabIndex === index ? 0 : -1;
    });
    panels.forEach((panel, panelIndex) => { panel.hidden = panelIndex !== index; });
  };
  const scrollToTab = (index) => {
    if (!desktopScroll.matches || !track || !stage) return;
    const scrollDistance = Math.max(0, track.offsetHeight - stage.offsetHeight);
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const target = trackTop + scrollDistance * index / Math.max(1, tabs.length - 1);
    window.scrollTo({ top: target, behavior: reducedMotion ? 'auto' : 'smooth' });
  };
  const selectFromScroll = () => {
    if (!desktopScroll.matches || !track || !stage) return;
    const scrollDistance = Math.max(1, track.offsetHeight - stage.offsetHeight);
    const progress = Math.max(0, Math.min(1, -track.getBoundingClientRect().top / scrollDistance));
    select(Math.min(tabs.length - 1, Math.floor(progress * tabs.length)));
  };
  const queueScrollSelection = () => {
    if (scrollFrame || !desktopScroll.matches) return;
    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = 0;
      selectFromScroll();
    });
  };
  window.addEventListener('scroll', queueScrollSelection, { passive: true });
  window.addEventListener('resize', selectFromScroll);
  selectFromScroll();

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      select(index);
      scrollToTab(index);
    });
    tab.addEventListener('keydown', (event) => {
      let nextIndex = index;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
      else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = tabs.length - 1;
      else return;
      event.preventDefault();
      tabs[nextIndex].focus();
      select(nextIndex);
      scrollToTab(nextIndex);
    });
  });
}

function initProcessTimeline() {
  const timeline = $('[data-timeline]');
  if (!timeline) return;
  $('[data-timeline-list]').innerHTML = processSteps.map((step, index) => `<li class="timeline__step"><span class="timeline__index">Step ${index + 1}</span><h3>${step.title}</h3><p>${step.text}</p></li>`).join('');
  const steps = $$('.timeline__step', timeline);
  const horizontalLayout = window.matchMedia('(min-width: 900px)');
  const update = () => {
    const bounds = timeline.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (window.innerHeight * 0.65 - bounds.top) / bounds.height));
    timeline.style.setProperty('--progress', progress);
    steps.forEach((step, index) => {
      const isReached = horizontalLayout.matches
        ? index === 0 || index <= progress * (steps.length - 1)
        : step.getBoundingClientRect().top < window.innerHeight * 0.65;
      step.classList.toggle('is-reached', isReached);
    });
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

function initFaq() {
  const list = $('[data-faq-list]');
  if (!list) return;
  list.innerHTML = faqs.map((item, index) => `<div class="faq__item"><h3><button class="faq__question" type="button" aria-expanded="false" aria-controls="faq-panel-${index}">${item.question}</button></h3><div class="faq__panel" id="faq-panel-${index}"><div class="faq__inner"><p>${item.answer}</p></div></div></div>`).join('');
  list.addEventListener('click', (event) => {
    const button = event.target.closest('.faq__question');
    if (!button) return;
    const item = button.closest('.faq__item');
    const willOpen = !item.classList.contains('is-open');
    item.classList.toggle('is-open', willOpen);
    button.setAttribute('aria-expanded', String(willOpen));
  });
}

function initQuickEnquiry() {
  const budgetRoot = $('[data-budget-chips]');
  const needRoot = $('[data-need-chips]');
  if (!budgetRoot || !needRoot) return;
  const chip = (id, label) => `<button class="chip" type="button" data-value="${id}" aria-pressed="false">${label}</button>`;
  budgetRoot.innerHTML = budgetRanges.map((range) => chip(range.id, range.label)).join('');
  needRoot.innerHTML = [...services, { id: 'something_else', name: 'Something else' }].map((service) => chip(service.id, service.name)).join('');
  budgetRoot.addEventListener('click', (event) => {
    const clicked = event.target.closest('.chip');
    if (!clicked) return;
    $$('.chip', budgetRoot).forEach((other) => other.setAttribute('aria-pressed', 'false'));
    clicked.setAttribute('aria-pressed', 'true');
  });
  needRoot.addEventListener('click', (event) => {
    const clicked = event.target.closest('.chip');
    if (clicked) clicked.setAttribute('aria-pressed', String(clicked.getAttribute('aria-pressed') !== 'true'));
  });
  $('[data-quick-continue]').addEventListener('click', () => {
    const selected = (root) => $$('.chip[aria-pressed="true"]', root).map((item) => item.dataset.value);
    try {
      window.sessionStorage.setItem('solvexta:quickEnquiry', JSON.stringify({
        estimatedBudgetRange: selected(budgetRoot)[0] || null,
        selectedServiceIds: selected(needRoot),
      }));
    } catch {
      // Continue without prefill when storage is unavailable.
    }
    window.location.href = siteSettings.startProjectUrl;
  });
}

function initFooter() {
  const servicesRoot = $('[data-footer-services]');
  if (servicesRoot) servicesRoot.innerHTML = services.map((service) => `<li><a href="${service.url}">${service.name}</a></li>`).join('');
  const phonesRoot = $('[data-footer-phones]');
  if (phonesRoot) phonesRoot.innerHTML = siteSettings.phones.map((phone) => `<li>${phone.label}: <a href="tel:${phone.value}">${phone.value}</a></li>`).join('');
  const year = $('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
}

function initScrollReveal() {
  $$('[data-reveal-group]').forEach((group) => [...group.children].forEach((child, index) => {
    child.setAttribute('data-reveal', '');
    child.style.setProperty('--reveal-index', index);
  }));
  if (!window.IntersectionObserver) return;
  const observer = new window.IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    observer.unobserve(entry.target);
  }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('[data-reveal]').forEach((element) => observer.observe(element));
}

export function initStandaloneHome() {
  initHeaderAndMenus();
  initFooter();
  initBookingDialog();
  initWorldClocks();
  if (!$('[data-work-list]')) return;
  initProjectStrip();
  initWorkGallery();
  initSolutionTabs();
  initProcessTimeline();
  initFaq();
  initQuickEnquiry();
  initScrollReveal();
}
