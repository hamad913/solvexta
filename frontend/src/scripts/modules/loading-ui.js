const LOADER_IMAGE = '/images/brand/solvexta-loader.svg';

export function initPageLoader() {
  const loader = document.querySelector('[data-page-loader]');
  if (!loader) return;

  const hide = () => {
    loader.classList.add('page-loader--hidden');
    loader.setAttribute('aria-hidden', 'true');
    window.setTimeout(() => loader.remove(), 550);
  };

  if (document.readyState === 'complete') {
    hide();
  } else {
    window.addEventListener('load', hide, { once: true });
  }
}

export function createLoadingIndicator(label, modifier = '') {
  const indicator = document.createElement('span');
  indicator.className = `brand-loader${modifier ? ` ${modifier}` : ''}`;
  indicator.setAttribute('role', 'status');

  const mark = document.createElement('span');
  mark.className = 'brand-loader__mark';
  mark.setAttribute('aria-hidden', 'true');
  const image = document.createElement('img');
  image.src = LOADER_IMAGE;
  image.alt = '';
  mark.append(image);

  const text = document.createElement('span');
  text.textContent = label;
  indicator.append(mark, text);
  return indicator;
}
