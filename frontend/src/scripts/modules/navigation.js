// Initializes responsive navigation, the service mega menu, and scroll state.
import { megaMenuGroups, navigationItems, navigationSettings, serviceItems } from '../../content/navigation.js';
import { services } from '../../content/services.js';
import { solutionsByOutcome } from '../../content/solutions-by-outcome.js';
import { workProjects } from '../../content/work-projects.js';
import { siteSettings } from '../../content/site-settings.js';

const MENU_OPEN_DELAY = 120;
const MENU_CLOSE_DELAY = 180;
const HEADER_SCROLL_THRESHOLD = 40;

export function initNavigation() {
  const header = document.querySelector('[data-site-header]');
  const mobileMenuToggle = document.querySelector('[data-mobile-menu-toggle]');
  const mobileMenu = document.querySelector('[data-mobile-menu]');
  const desktopNavigation = document.querySelector('[data-primary-navigation]');
  const megaMenuTrigger = document.querySelector('[data-mega-menu-trigger]');
  const megaMenu = document.querySelector('[data-mega-menu]');
  const mobileNavigation = document.querySelector('[data-mobile-navigation]');
  const menuTabs = document.querySelector('[data-menu-tabs]');
  const serviceMenu = document.querySelector('[data-service-menu]');
  const featuredMenu = document.querySelector('[data-menu-featured]');
  const footerServices = document.querySelector('[data-footer-services]');
  const footerCompanyLinks = document.querySelector('[data-footer-company-links]');
  const footerContactLinks = document.querySelector('[data-footer-contact-links]');
  let menuTimer;

  document.querySelectorAll('[data-brand-name]').forEach((brandName) => {
    brandName.textContent = siteSettings.companyName;
  });
  if (desktopNavigation) {
    desktopNavigation.innerHTML = navigationItems.map((item) => item.label === navigationSettings.servicesLabel
      ? `<button class="desktop-nav__trigger" type="button" data-mega-menu-trigger aria-expanded="false" aria-controls="services-menu">${item.label}</button>`
      : `<a href="${item.href}">${item.label}</a>`).join('');
  }
  const primaryAction = document.querySelector('[data-header-cta]');
  if (primaryAction) {
    primaryAction.href = navigationSettings.primaryAction.href;
    primaryAction.textContent = navigationSettings.primaryAction.label;
  }
  if (footerServices) footerServices.innerHTML = serviceItems.map((item) => `<a href="${item.href}">${item.label}</a>`).join('');
  const footerCopy = {
    '[data-footer-tagline]': siteSettings.tagline,
    '[data-footer-company-heading]': navigationSettings.companyLabel,
    '[data-footer-services-heading]': navigationSettings.servicesLabel,
    '[data-footer-contact-heading]': navigationSettings.contactLabel,
    '[data-footer-copyright]': `© ${new Date().getFullYear()} ${siteSettings.companyName}. ${siteSettings.copyrightLabel}`,
    '[data-footer-founder]': `${siteSettings.founderName}, ${siteSettings.founderRole}`,
    '[data-back-to-top]': navigationSettings.backToTopLabel,
  };
  Object.entries(footerCopy).forEach(([selector, text]) => {
    const element = document.querySelector(selector);
    if (element) element.textContent = text;
  });
  if (footerCompanyLinks) {
    footerCompanyLinks.innerHTML = navigationItems
      .filter((item) => item.label !== 'Home' && item.label !== navigationSettings.servicesLabel)
      .map((item) => `<a href="${item.href}">${item.label}</a>`).join('');
    footerCompanyLinks.insertAdjacentHTML('beforeend', `<a href="/privacy-policy.html">${navigationSettings.privacyLabel}</a><a href="/terms.html">${navigationSettings.termsLabel}</a>`);
  }
  if (footerContactLinks) {
    footerContactLinks.innerHTML = siteSettings.phoneNumbers
      .map((phone) => `<a href="${phone.href}">${phone.country} ${phone.number}</a>`)
      .concat(siteSettings.socialLinks.map((social) => `<a href="${social.href}" rel="me">${social.label}</a>`))
      .join('');
  }
  if (menuTabs && serviceMenu) {
    renderMenuGroup(megaMenuGroups[0].id);
    menuTabs.addEventListener('click', (event) => {
      const tab = event.target.closest('[data-menu-tab]');
      if (tab) renderMenuGroup(tab.dataset.menuTab);
    });
    menuTabs.addEventListener('mouseenter', (event) => {
      const tab = event.target.closest('[data-menu-tab]');
      if (tab) renderMenuGroup(tab.dataset.menuTab);
    }, true);
    menuTabs.addEventListener('focusin', (event) => {
      const tab = event.target.closest('[data-menu-tab]');
      if (tab) renderMenuGroup(tab.dataset.menuTab);
    });
    menuTabs.addEventListener('keydown', (event) => {
      const tabs = [...menuTabs.querySelectorAll('[data-menu-tab]')];
      const activeIndex = tabs.indexOf(document.activeElement);
      if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(event.key)) return;
      event.preventDefault();
      const step = ['ArrowDown', 'ArrowRight'].includes(event.key) ? 1 : -1;
      tabs[(activeIndex + step + tabs.length) % tabs.length].focus();
    });
  }
  if (mobileNavigation) {
    mobileNavigation.innerHTML = `${navigationItems.filter((item) => item.label !== navigationSettings.servicesLabel).map((item) => `<a href="${item.href}">${item.label}</a>`).join('')}<details class="mobile-menu__services"><summary>${navigationSettings.servicesLabel}</summary>${serviceItems.map((item) => `<a href="${item.href}">${item.label}</a>`).join('')}</details><a class="mobile-menu__cta" href="${navigationSettings.primaryAction.href}">${navigationSettings.primaryAction.label} <span aria-hidden="true">↗</span></a>`;
  }

  function renderMenuGroup(groupId) {
    const group = megaMenuGroups.find((item) => item.id === groupId) || megaMenuGroups[0];
    if (!menuTabs.children.length) {
      menuTabs.innerHTML = megaMenuGroups.map((item) => `<button type="button" id="menu-tab-${item.id}" role="tab" aria-selected="${item.id === group.id}" aria-controls="menu-services-panel" data-menu-tab="${item.id}">${item.label}</button>`).join('');
    }
    menuTabs.querySelectorAll('[data-menu-tab]').forEach((tab) => tab.setAttribute('aria-selected', String(tab.dataset.menuTab === group.id)));
    const selectedServices = services.filter((service) => group.serviceIds.includes(service.id));
    const linkedOutcomes = solutionsByOutcome.filter((outcome) => outcome.serviceIds.some((id) => group.serviceIds.includes(id)));
    serviceMenu.innerHTML = `<section class="mega-menu__column" role="tabpanel" id="menu-services-panel" aria-labelledby="menu-tab-${group.id}"><span class="mega-menu__kicker">Services</span>${selectedServices.map((service) => `<a class="mega-menu__service" href="/services/${service.id}.html"><strong>${service.title}</strong><span>${service.shortDescription}</span></a>`).join('')}</section><section class="mega-menu__column"><span class="mega-menu__kicker">Outcomes</span>${linkedOutcomes.map((outcome) => `<a class="mega-menu__outcome" href="/services/${outcome.services[0].id}.html">${outcome.title}<span aria-hidden="true">↗</span></a>`).join('')}</section>`;
    const featuredProject = workProjects[0];
    if (featuredMenu && featuredProject) {
      featuredMenu.href = `/work/${featuredProject.slug}.html`;
      featuredMenu.innerHTML = `<span class="mega-menu__kicker">Concept project</span><strong>${featuredProject.name}</strong><span>${featuredProject.description}</span><span class="mega-menu__featured-link">Explore the concept ↗</span>`;
    }
  }

  function openMenu() {
    if (!megaMenu || !megaMenuTrigger) return;
    window.clearTimeout(menuTimer);
    megaMenu.hidden = false;
    megaMenuTrigger.setAttribute('aria-expanded', 'true');
    header?.setAttribute('data-menu-open', 'true');
    document.body.classList.add('has-open-mega-menu');
  }

  function closeMenu() {
    if (!megaMenu || !megaMenuTrigger) return;
    window.clearTimeout(menuTimer);
    megaMenu.hidden = true;
    megaMenuTrigger.setAttribute('aria-expanded', 'false');
    header?.removeAttribute('data-menu-open');
    document.body.classList.remove('has-open-mega-menu');
  }

  megaMenuTrigger?.addEventListener('click', () => {
    if (megaMenu.hidden) openMenu();
    else closeMenu();
  });
  megaMenuTrigger?.addEventListener('mouseenter', () => {
    menuTimer = window.setTimeout(openMenu, MENU_OPEN_DELAY);
  });
  megaMenuTrigger?.addEventListener('focus', openMenu);
  megaMenu?.addEventListener('mouseenter', () => window.clearTimeout(menuTimer));
  header?.addEventListener('mouseleave', () => {
    menuTimer = window.setTimeout(closeMenu, MENU_CLOSE_DELAY);
  });
  document.addEventListener('click', (event) => {
    if (header && !header.contains(event.target)) closeMenu();
  });

  if (mobileMenuToggle && mobileMenu) {
    const setMobileMenuOpen = (isOpen) => {
      mobileMenu.hidden = !isOpen;
      mobileMenuToggle.setAttribute('aria-expanded', String(isOpen));
      mobileMenuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
      document.body.classList.toggle('has-open-menu', isOpen);
      if (isOpen) mobileMenu.querySelector('a')?.focus();
      else mobileMenuToggle.focus();
    };
    mobileMenuToggle.addEventListener('click', () => {
      const isOpening = mobileMenu.hidden;
      setMobileMenuOpen(isOpening);
    });
    mobileNavigation?.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMobileMenuOpen(false);
    });
    mobileMenu.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileMenuOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const focusableItems = [...mobileMenu.querySelectorAll('a, summary')].filter((item) => item.getClientRects().length > 0);
      const firstItem = focusableItems[0];
      const lastItem = focusableItems[focusableItems.length - 1];
      if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
    if (megaMenu?.hidden === false && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
      const links = [...megaMenu.querySelectorAll('a')];
      const currentIndex = links.indexOf(document.activeElement);
      if (currentIndex < 0) return;
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      links[(currentIndex + direction + links.length) % links.length].focus();
    }
  });

  const updateHeaderState = () => {
    if (header) header.toggleAttribute('data-scrolled', window.scrollY > HEADER_SCROLL_THRESHOLD);
  };
  window.addEventListener('scroll', updateHeaderState, { passive: true });
  updateHeaderState();
}
