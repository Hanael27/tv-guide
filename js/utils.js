/**
 * utils.js
 * Funciones puras compartidas entre home.js y detail.js.
 */

/**
 * @param {string} str
 * @returns {string}
 */
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

/**
 * @param {string} html
 * @returns {string}
 */
function stripTags(html) {
  if (!html) return '';
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || '';
}

/**
 * @param {number|null} rating - valor de 0 a 10, o null si TVMaze no tiene dato
 * @returns {string} markup SVG completo
 */
function renderRatingDial(rating) {
  const size = 38;
  const stroke = 3;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  if (rating === null || rating === undefined) {
    return `
      <div class="rating-dial" role="img" aria-label="Sin calificación disponible">
        <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
          <circle class="rating-dial__bg" cx="${size / 2}" cy="${size / 2}" r="${radius}" />
        </svg>
        <span class="rating-dial__label">—</span>
      </div>
    `;
  }

  const pct = rating / 10;
  const offset = circumference * (1 - pct);
  const isHigh = rating >= 7.5;

  return `
    <div class="rating-dial${isHigh ? ' rating-dial--high' : ''}" role="img" aria-label="Calificación ${rating} de 10">
      <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
        <circle class="rating-dial__bg" cx="${size / 2}" cy="${size / 2}" r="${radius}" />
        <circle
          class="rating-dial__value"
          cx="${size / 2}" cy="${size / 2}" r="${radius}"
          stroke-dasharray="${circumference}"
          stroke-dashoffset="${offset}"
        />
      </svg>
      <span class="rating-dial__label">${rating.toFixed(1)}</span>
    </div>
  `;
}

/**
 * @param {string[]} items
 * @param {string} fallback
 * @returns {string}
 */
function joinOrFallback(items, fallback = 'No especificado') {
  if (!items || items.length === 0) return fallback;
  return items.join(' · ');
}

window.Utils = {
  escapeHTML,
  stripTags,
  renderRatingDial,
  joinOrFallback,
};
