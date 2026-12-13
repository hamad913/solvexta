// Manages form steps, service questions, accessible validation, and saved drafts.
import { submitProjectEnquiry } from '../services/api-client.js';
import { projectEnquirySchema } from '../../../../shared/schemas/project-enquiry.schema.js';
import { services } from '../../content/services.js';
import { projectFormContent } from '../../content/project-form.js';
import { quickEnquirySettings } from '../../content/quick-enquiry.js';
import { createLoadingIndicator } from './loading-ui.js';

const EMPTY_DRAFT = Object.freeze({ selectedServiceIds: [], values: {}, step: 0 });

export function initProjectEnquiryForm() {
  const form = document.querySelector('[data-project-enquiry-form]');
  if (!form) return;
  const steps = [...form.querySelectorAll('[data-form-step]')];
  const progressSteps = [...form.querySelectorAll('[data-progress-step]')];
  const progress = document.querySelector('[data-form-progress]');
  const status = form.querySelector('[data-form-status]');
  let currentStep = 0;
  let isSubmitting = false;
  let savedDraft = readDraft();

  renderStaticCopy();
  renderServiceOptions();
  renderServiceQuestions();
  renderFields('[data-contact-fields]', projectFormContent.fields.slice(0, 6));
  renderFields('[data-project-fields]', projectFormContent.fields.slice(6));
  restoreDraft();
  updateServiceQuestionVisibility();

  function renderStaticCopy() {
    const formTitle = document.querySelector('[data-project-form-title]');
    if (formTitle) formTitle.textContent = projectFormContent.title;
    form.querySelector('[data-service-selection-label]').textContent = projectFormContent.serviceSelectionLabel;
    form.querySelector('[data-service-detail-intro]').textContent = projectFormContent.serviceDetailIntro;
    form.querySelector('[data-review-note]').textContent = projectFormContent.reviewNote;
    steps.forEach((step, index) => {
      step.querySelector('[data-form-step-title]').textContent = projectFormContent.steps[index].title;
      step.querySelector('[data-next-step]')?.replaceChildren(projectFormContent.steps[index].button);
      step.querySelector('[data-previous-step]')?.replaceChildren(projectFormContent.back);
    });
    form.querySelector('[data-submit-button]').textContent = projectFormContent.steps.at(-1).button;
  }

  function renderServiceOptions() {
    const container = form.querySelector('[data-service-options]');
    container.innerHTML = services.map((service) =>
      `<label class="service-option"><input type="checkbox" name="selectedServiceIds" value="${service.id}"><span><strong>${service.title}</strong><br>${service.shortDescription}</span></label>`,
    ).join('');
  }

  function renderServiceQuestions() {
    const container = form.querySelector('[data-service-detail-fields]');
    container.innerHTML = services.map((service) =>
      `<fieldset class="service-detail-group" data-service-detail-group="${service.id}" hidden><legend>${service.title}</legend><div class="form-grid">${service.questions.map((question) => renderQuestion(service.id, question)).join('')}</div></fieldset>`,
    ).join('');
  }

  function renderQuestion(serviceId, question) {
    const name = `serviceDetails.${serviceId}.${question.id}`;
    const inputId = `project-${serviceId}-${question.id}`;
    const required = question.required ? 'required' : '';
    const fieldClass = question.type === 'textarea' ? 'form-field form-field--full' : 'form-field';
    const control = question.type === 'textarea'
      ? `<textarea id="${inputId}" name="${name}" ${required}></textarea>`
      : question.type === 'select'
        ? `<select id="${inputId}" name="${name}" ${required}><option value="">Select an option</option>${question.options.map((option) => `<option value="${option}">${option}</option>`).join('')}</select>`
        : `<input id="${inputId}" name="${name}" type="${question.type}" ${required}>`;
    return `<div class="${fieldClass}"><label for="${inputId}">${question.label}</label>${control}</div>`;
  }

  function renderFields(containerSelector, fields) {
    const container = form.querySelector(containerSelector);
    container.innerHTML = fields.map((field) => {
      const inputId = `project-${field.name}`;
      const fieldClass = field.type === 'textarea' ? 'form-field form-field--full' : 'form-field';
      const required = field.required ? 'required' : '';
      const length = field.minlength ? `minlength="${field.minlength}"` : '';
      const autocomplete = field.autocomplete ? `autocomplete="${field.autocomplete}"` : '';
      const placeholder = field.placeholder ? `placeholder="${field.placeholder}"` : '';
      const descriptionId = field.help ? ` id="project-${field.name}-help"` : '';
      const describedBy = field.help ? `aria-describedby="project-${field.name}-help"` : '';
      const control = field.type === 'textarea'
        ? `<textarea id="${inputId}" name="${field.name}" ${required} ${length} ${describedBy}></textarea>`
        : `<input id="${inputId}" name="${field.name}" type="${field.type}" ${required} ${length} ${autocomplete} ${placeholder} ${describedBy}>`;
      const helpText = field.help ? `<span class="form-field__help"${descriptionId}>${field.help}</span>` : '';
      return `<div class="${fieldClass}"><label for="${inputId}">${field.label}</label>${control}${helpText}</div>`;
    }).join('');
  }

  function updateServiceQuestionVisibility() {
    const selectedServiceIds = new Set(getSelectedServiceIds());
    form.querySelectorAll('[data-service-detail-group]').forEach((group) => {
      group.hidden = !selectedServiceIds.has(group.dataset.serviceDetailGroup);
    });
  }

  function getSelectedServiceIds() {
    return [...form.querySelectorAll('[name="selectedServiceIds"]:checked')].map((input) => input.value);
  }

  function restoreDraft() {
    const selectedServiceIds = savedDraft.selectedServiceIds || [];
    form.querySelectorAll('[name="selectedServiceIds"]').forEach((input) => {
      input.checked = selectedServiceIds.includes(input.value);
    });
    Object.entries(savedDraft.values || {}).forEach(([name, value]) => {
      const input = form.elements.namedItem(name);
      if (input && 'value' in input) input.value = String(value);
    });
    if (savedDraft.otherNeed && !savedDraft.values?.additionalNotes) {
      const additionalNotes = form.elements.namedItem('additionalNotes');
      if (additionalNotes) additionalNotes.value = savedDraft.otherNeed;
    }
    if (savedDraft.budgetRange) {
      const budgetField = form.elements.namedItem('budgetRange');
      if (budgetField && !budgetField.value) budgetField.value = savedDraft.budgetRange;
    }
    if (savedDraft.otherNeed && selectedServiceIds.length === 0) {
      status.textContent = projectFormContent.messages.chooseRelatedService;
    }
    showStep(Number.isInteger(savedDraft.step) ? savedDraft.step : 0, false);
    renderSummary();
  }

  function saveDraft() {
    const values = {};
    new FormData(form).forEach((value, name) => {
      if (name !== 'selectedServiceIds') values[name] = value;
    });
    savedDraft = {
      ...savedDraft,
      selectedServiceIds: getSelectedServiceIds(),
      values,
      step: currentStep,
    };
    try {
      window.sessionStorage.setItem(quickEnquirySettings.sessionKey, JSON.stringify(savedDraft));
    } catch {
      status.textContent = projectFormContent.messages?.saveUnavailable || projectFormContent.validationMessage;
    }
  }

  function showStep(index, moveFocus = true) {
    currentStep = Math.max(0, Math.min(index, steps.length - 1));
    steps.forEach((step, stepIndex) => {
      const isActive = stepIndex === currentStep;
      step.classList.toggle('is-active', isActive);
      step.hidden = !isActive;
      if (isActive) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    });
    progressSteps.forEach((step, stepIndex) => step.classList.toggle('is-active', stepIndex <= currentStep));
    if (progress) progress.setAttribute('aria-valuenow', String(currentStep + 1));
    if (moveFocus) steps[currentStep].querySelector('[data-form-step-title]')?.focus();
    saveDraft();
    if (currentStep === steps.length - 1) renderSummary();
  }

  function validateCurrentStep() {
    if (currentStep === 0 && getSelectedServiceIds().length === 0) {
      status.textContent = projectFormContent.missingServiceMessage;
      form.querySelector('[name="selectedServiceIds"]')?.focus();
      return false;
    }
    const activeStep = steps[currentStep];
    const requiredFields = [...activeStep.querySelectorAll('input[required], select[required], textarea[required]')];
    const invalidField = requiredFields.find((field) => !field.checkValidity());
    if (invalidField) {
      status.textContent = projectFormContent.validationMessage;
      invalidField.reportValidity();
      invalidField.focus();
      return false;
    }
    status.textContent = '';
    return true;
  }

  function collectServiceDetails(formData, selectedIds) {
    return Object.fromEntries(selectedIds.map((serviceId) => {
      const service = services.find((item) => item.id === serviceId);
      const fields = Object.fromEntries(service.questions.map((question) => [
        question.id,
        String(formData.get(`serviceDetails.${serviceId}.${question.id}`) || ''),
      ]));
      return [serviceId, fields];
    }));
  }

  function renderSummary() {
    const summary = form.querySelector('[data-project-summary]');
    if (!summary) return;
    summary.replaceChildren();
    const summaryItems = [
      [projectFormContent.summary.services, services.filter((service) => getSelectedServiceIds().includes(service.id)).map((service) => service.title).join(', ') || '—'],
      [projectFormContent.summary.budget, String(form.elements.namedItem('budgetRange')?.value || 'Not specified')],
    ];
    summaryItems.forEach(([label, value]) => {
      const paragraph = document.createElement('p');
      const term = document.createElement('strong');
      term.textContent = `${label}: `;
      paragraph.append(term, document.createTextNode(value));
      summary.append(paragraph);
    });
  }

  form.addEventListener('input', (event) => {
    if (event.target.name === 'selectedServiceIds') {
      updateServiceQuestionVisibility();
      renderSummary();
    }
    saveDraft();
  });
  form.addEventListener('change', (event) => {
    if (event.target.name === 'selectedServiceIds') {
      updateServiceQuestionVisibility();
      renderSummary();
    }
    saveDraft();
  });
  form.addEventListener('click', (event) => {
    const nextButton = event.target.closest('[data-next-step]');
    const previousButton = event.target.closest('[data-previous-step]');
    if (nextButton && validateCurrentStep()) showStep(currentStep + 1);
    if (previousButton) showStep(currentStep - 1);
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (isSubmitting || !validateCurrentStep()) return;
    const formData = new FormData(form);
    const selectedServiceIds = getSelectedServiceIds();
    const payload = {
      selectedServiceIds,
      fullName: formData.get('fullName'),
      businessName: formData.get('businessName'),
      workEmail: formData.get('workEmail'),
      phoneCountryCode: formData.get('phoneCountryCode'),
      phoneNumber: formData.get('phoneNumber'),
      country: formData.get('country'),
      serviceDetails: collectServiceDetails(formData, selectedServiceIds),
      projectDescription: formData.get('projectDescription'),
      timeline: formData.get('timeline'),
      budgetRange: formData.get('budgetRange') || undefined,
      additionalNotes: formData.get('additionalNotes') || undefined,
      website: formData.get('website') || '',
    };
    const validation = projectEnquirySchema.safeParse(payload);
    if (!validation.success) {
      status.textContent = projectFormContent.validationMessage;
      const invalidStep = validation.error.issues.some((issue) => ['fullName', 'businessName', 'workEmail', 'phoneCountryCode', 'phoneNumber', 'country'].includes(issue.path[0]))
        ? 1
        : validation.error.issues.some((issue) => ['projectDescription', 'timeline'].includes(issue.path[0]))
          ? 3
          : 0;
      showStep(invalidStep);
      return;
    }
    isSubmitting = true;
    const submitButton = form.querySelector('[data-submit-button]');
    submitButton.disabled = true;
    submitButton.replaceChildren(createLoadingIndicator(projectFormContent.loading));
    status.textContent = '';
    try {
      const result = await submitProjectEnquiry(validation.data);
      try {
        window.sessionStorage.removeItem(quickEnquirySettings.sessionKey);
      } catch {
        status.textContent = projectFormContent.messages.saveUnavailable;
      }
      renderSuccess(result.emailSent);
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : projectFormContent.messages.errorMessage;
      submitButton.disabled = false;
      submitButton.textContent = projectFormContent.steps.at(-1).button;
    } finally {
      isSubmitting = false;
    }
  });

  function renderSuccess(emailSent) {
    form.replaceChildren();
    const heading = document.createElement('h2');
    heading.textContent = projectFormContent.thankYouHeading;
    const message = document.createElement('p');
    message.textContent = projectFormContent.thankYouMessage;
    const returnLink = document.createElement('a');
    returnLink.className = 'button button--primary';
    returnLink.href = '/';
    returnLink.textContent = projectFormContent.returnHome;
    form.append(heading, message);
    if (!emailSent) {
      const emailWarning = document.createElement('p');
      emailWarning.className = 'form-status';
      emailWarning.textContent = projectFormContent.emailNotificationUnavailable;
      form.append(emailWarning);
    }
    form.append(returnLink);
    heading.focus();
  }

  function readDraft() {
    try {
      const storedDraft = window.sessionStorage.getItem(quickEnquirySettings.sessionKey);
      return storedDraft ? { ...EMPTY_DRAFT, ...JSON.parse(storedDraft) } : { ...EMPTY_DRAFT };
    } catch {
      return { ...EMPTY_DRAFT };
    }
  }
}
