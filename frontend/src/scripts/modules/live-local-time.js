import { siteSettings } from '../../content/site-settings.js';

export function initLiveLocalTime() {
  const elements = [...document.querySelectorAll('[data-local-time]')];
  if (elements.length === 0) return;

  const formatter = new Intl.DateTimeFormat(undefined, {
    timeZone: siteSettings.timeZone,
    hour: 'numeric',
    minute: '2-digit',
  });

  const update = () => {
    const now = new Date();
    const label = formatter.format(now);
    elements.forEach((element) => {
      element.textContent = label;
      element.dateTime = now.toISOString();
    });
  };

  update();
  window.setInterval(update, 30_000);
}
