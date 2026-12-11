// Provides keyboard-accessible outcome tabs and their service links.
import { solutionsByOutcome } from '../../content/solutions-by-outcome.js';
import { navigationSettings } from '../../content/navigation.js';

export function initSolutionsTabs() {
  const root = document.querySelector('[data-outcomes]');
  if (!root || solutionsByOutcome.length === 0) return;

  root.innerHTML = `<div class="solution-showcase__tabs" role="tablist" aria-label="Solutions by outcome">${solutionsByOutcome.map((outcome, index) => `<button class="solution-showcase__tab" id="solution-tab-${outcome.id}" type="button" role="tab" aria-selected="${index === 0}" aria-controls="solution-panel-${outcome.id}" tabindex="${index === 0 ? 0 : -1}" data-solution-tab="${outcome.id}">${outcome.title}</button>`).join('')}</div><div class="solution-showcase__panels">${solutionsByOutcome.map((outcome, index) => `<section class="solution-showcase__panel" id="solution-panel-${outcome.id}" role="tabpanel" aria-labelledby="solution-tab-${outcome.id}" data-solution-panel="${outcome.id}" ${index === 0 ? '' : 'hidden'}><div class="solution-showcase__copy"><h3>${outcome.title}</h3><p>${outcome.description}</p><ul class="solution-showcase__services">${outcome.services.map((service) => `<li><a href="/services/${service.id}.html">${service.title}<span aria-hidden="true">↗</span></a></li>`).join('')}</ul><a class="button button--primary" href="/start-project.html">${navigationSettings.quoteLabel} <span aria-hidden="true">↗</span></a></div><div class="solution-showcase__visual" aria-hidden="true"><span class="preview-window"><span class="preview-window__bar"><i></i><i></i><i></i></span><span class="preview-window__content"><i></i><i></i><i></i></span></span></div></section>`).join('')}</div>`;

  const tabs = [...root.querySelectorAll('[data-solution-tab]')];
  const selectTab = (tab) => {
    tabs.forEach((currentTab) => {
      const isSelected = currentTab === tab;
      currentTab.setAttribute('aria-selected', String(isSelected));
      currentTab.tabIndex = isSelected ? 0 : -1;
    });
    root.querySelectorAll('[data-solution-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.solutionPanel !== tab.dataset.solutionTab;
    });
  };
  root.addEventListener('click', (event) => {
    const tab = event.target.closest('[data-solution-tab]');
    if (tab) selectTab(tab);
  });
  root.addEventListener('keydown', (event) => {
    const activeTab = event.target.closest('[data-solution-tab]');
    if (!activeTab || !['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const index = tabs.indexOf(activeTab);
    const step = ['ArrowDown', 'ArrowRight'].includes(event.key) ? 1 : -1;
    const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + step + tabs.length) % tabs.length;
    tabs[nextIndex].focus();
    selectTab(tabs[nextIndex]);
  });
}
