/**
 * detail.js
 * Controla la página de detalle de un show: lee el id desde la query string,
 * consulta /shows/{id}?embed=cast y pinta la ficha completa + reparto.
 */

(function () {
  const root = document.getElementById('detail-root');

  function getShowIdFromURL() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
  }

  function renderLoading() {
    root.innerHTML = `
      <div class="show-detail">
        <div class="skeleton show-detail__poster"></div>
        <div>
          <div class="skeleton" style="height:2.5rem; width:70%; margin-bottom:1rem;"></div>
          <div class="skeleton" style="height:1rem; width:40%; margin-bottom:1.5rem;"></div>
          <div class="skeleton" style="height:5rem; width:100%;"></div>
        </div>
      </div>
    `;
  }

  function renderError(message) {
    root.innerHTML = `
      <div class="state-message state-message--error">
        <h3>No se pudo cargar este título</h3>
        <p>${Utils.escapeHTML(message)}</p>
        <p style="margin-top: 1rem;"><a class="back-link" href="index.html">&larr; Volver al inicio</a></p>
      </div>
    `;
  }

  function renderCast(castList) {
    if (!castList || !castList.length) {
      return '<p style="color: var(--muted, #9a9fab);">No hay información de reparto disponible para este título.</p>';
    }

    const cards = castList
      .slice(0, 16)
      .map((entry) => {
        const person = entry.person;
        const photo = person.image
          ? `<img src="${Utils.escapeHTML(person.image.medium)}" alt="${Utils.escapeHTML(person.name)}" loading="lazy">`
          : `<div class="show-card__poster--placeholder" aria-hidden="true">${Utils.escapeHTML(person.name.charAt(0))}</div>`;

        return `
          <li class="cast-card">
            <div class="cast-card__photo">${photo}</div>
            <p class="cast-card__name">${Utils.escapeHTML(person.name)}</p>
            <p class="cast-card__role">${Utils.escapeHTML(entry.character.name)}</p>
          </li>
        `;
      })
      .join('');

    return `<ul class="cast-row">${cards}</ul>`;
  }

  function renderShow(show) {
    const poster = show.image
      ? `<img src="${Utils.escapeHTML(show.image.original || show.image.medium)}" alt="Póster de ${Utils.escapeHTML(show.name)}">`
      : `<div class="show-card__poster--placeholder" aria-hidden="true">${Utils.escapeHTML(show.name.charAt(0))}</div>`;

    const rating = show.rating ? show.rating.average : null;
    const genres = Utils.joinOrFallback(show.genres);
    const network = show.network?.name || show.webChannel?.name || 'No especificada';
    const status = show.status || 'Desconocido';
    const premiered = show.premiered ? show.premiered.slice(0, 4) : 'S/F';
    const runtime = show.averageRuntime ? `${show.averageRuntime} min` : 'N/D';

    root.innerHTML = `
      <article class="show-detail">
        <div class="show-detail__poster">${poster}</div>
        <div>
          <header class="show-detail__header">
            <h1 class="show-detail__title">${Utils.escapeHTML(show.name)}</h1>
            ${Utils.renderRatingDial(rating)}
          </header>

          <div class="show-detail__tags">
            <span class="tag">${Utils.escapeHTML(status)}</span>
            <span class="tag">Desde ${Utils.escapeHTML(premiered)}</span>
            <span class="tag">${Utils.escapeHTML(show.type || 'Serie')}</span>
          </div>

          <div class="show-detail__summary">
            ${show.summary ? show.summary : '<p>Sin sinopsis disponible.</p>'}
          </div>

          <dl class="fact-sheet">
            <div>
              <dt>Géneros</dt>
              <dd>${Utils.escapeHTML(genres)}</dd>
            </div>
            <div>
              <dt>Cadena</dt>
              <dd>${Utils.escapeHTML(network)}</dd>
            </div>
            <div>
              <dt>Duración</dt>
              <dd>${Utils.escapeHTML(runtime)}</dd>
            </div>
            <div>
              <dt>Idioma</dt>
              <dd>${Utils.escapeHTML(show.language || 'N/D')}</dd>
            </div>
          </dl>

          <h2 class="cast-heading">Reparto principal</h2>
          ${renderCast(show._embedded?.cast)}
        </div>
      </article>
    `;
  }

  async function init() {
    const id = getShowIdFromURL();

    if (!id) {
      renderError('No se especificó ningún título. Vuelve al inicio y elige una serie.');
      return;
    }

    renderLoading();

    try {
      const show = await TVMazeAPI.fetchShowDetail(id);
      document.title = `${show.name} — TV Guide`;
      renderShow(show);
    } catch (err) {
      console.error('Error al cargar el detalle del show:', err);
      const message =
        err.response && err.response.status === 404
          ? 'Ese título no existe o fue removido del catálogo.'
          : 'Revisa tu conexión a internet e intenta de nuevo.';
      renderError(message);
    }
  }

  init();
})();
