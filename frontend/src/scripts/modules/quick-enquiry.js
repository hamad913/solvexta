// Collects optional project preferences and carries them into the full enquiry.
import { quickEnquirySettings } from '../../content/quick-enquiry.js';
import { services } from '../../content/services.js';

export function initQuickEnquiry() {
  const form = document.querySelector('[data-quick-enquiry-form]');
  if (!form) return;
  const serviceOptions = document.querySelector('[data-quick-services]');
  const budgetOptions = document.querySelector('[data-budget-options]');
  const currencyOptions = document.querySelector('[data-currency-options]');
  const otherField = document.querySelector('[data-quick-other-field]');
  const otherLabel = document.querySelector('[data-quick-other-label]');
  const otherLabelText = document.querySelector('[data-quick-other-label-text]');
  const selectedIds = new Set(services.map((service) => service.id));

  serviceOptions.innerHTML = quickEnquirySettings.serviceOptions.map((option) => `<label class="chip-option"><input type="checkbox" name="quickServices" value="${option.id}"><span>${option.label}</span></label>`).join('');
  budgetOptions.innerHTML = quickEnquirySettings.budgetOptions.map((option) => `<label class="chip-option"><input type="radio" name="quickBudget" value="${option.value}"><span>${option.value}</span></label>`).join('');
  currencyOptions.innerHTML = `<span class="quick-enquiry__currency-label">${quickEnquirySettings.labels.currency}</span>${quickEnquirySettings.currencies.map((currency, index) => `<label><input type="radio" name="quickCurrency" value="${currency.id}" ${index === 0 ? 'checked' : ''}>${currency.label}</label>`).join('')}`;
  if (otherLabelText) otherLabelText.textContent = quickEnquirySettings.labels.somethingElse;
  if (otherField) otherField.placeholder = quickEnquirySettings.labels.somethingElsePlaceholder;
  if (otherField) otherField.setAttribute('aria-label', quickEnquirySettings.labels.somethingElse);

  serviceOptions.addEventListener('change', () => {
    const hasOther = Boolean(form.querySelector('[name="quickServices"][value="something-else"]:checked'));
    if (otherLabel) otherLabel.hidden = !hasOther;
    if (otherField) otherField.required = hasOther;
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const selections = formData.getAll('quickServices').map(String).filter((id) => selectedIds.has(id));
    const hasSomethingElse = formData.getAll('quickServices').includes('something-else');
    const status = form.querySelector('[data-quick-status]');
    if (selections.length === 0 && !hasSomethingElse) {
      if (status) status.textContent = quickEnquirySettings.messages.chooseService;
      serviceOptions.querySelector('input')?.focus();
      return;
    }
    if (hasSomethingElse && !String(formData.get('otherNeed') || '').trim()) {
      if (status) status.textContent = quickEnquirySettings.messages.describeOther;
      otherField?.focus();
      return;
    }
    const selectedBudget = String(formData.get('quickBudget') || '');
    const selectedCurrency = String(formData.get('quickCurrency') || quickEnquirySettings.currencies[0].id);
    const draft = {
      selectedServiceIds: selections,
      budgetRange: selectedBudget ? `${selectedBudget} ${selectedCurrency}` : '',
      currency: selectedCurrency,
      otherNeed: String(formData.get('otherNeed') || '').trim(),
      hasSomethingElse,
    };
    try {
      window.sessionStorage.setItem(quickEnquirySettings.sessionKey, JSON.stringify(draft));
      window.location.assign('/start-project.html');
    } catch {
      if (status) status.textContent = quickEnquirySettings.messages.saveUnavailable;
    }
  });
}
