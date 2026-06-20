/**
 * home.js
 * Controla la página de inicio: muestra un catálogo inicial de shows
 * y permite buscar por título consumiendo /search/shows.
 */

(function () {
  const grid = document.getElementById('show-grid');
  const sectionTitle = document.getElementById('section-title');
  const sectionCount = document.getElementById('section-count');
  const form = document.getElementById('search-form');
  const input = document.getElementById('search-input');
  const clearBtn = document.getElementById('search-clear');

  const SKELETON_COUNT = 8;

  /** Renderiza N tarjetas "skeleton" mientras carga la petición. */
  function renderSkeletons(count = SKELETON_COUNT) {
    grid.classList.add('show-grid--loading');
    grid.innerHTML = Array.from({ length: count })
      .map(
        () => `
        <div class="show-card-skeleton">
          <div class="skeleton show-card-skeleton__poster"></div>
          <div class="skeleton show-card-skeleton__line"></div>
          <div class="skeleton show-card-skeleton__line"></div>
        </div>
      `
      )
      .join('');
  }

  function renderEmptyState(message) {
    grid.classList.remove('show-grid--loading');
    grid.innerHTML = `
      <div class="state-message" style="grid-column: 1 / -1;">
        <h3>Sin resultados</h3>
        <p>${Utils.escapeHTML(message)}</p>
      </div>
    `;
  }

  function renderErrorState(message) {
    grid.classList.remove('show-grid--loading');
    grid.innerHTML = `
      <div class="state-message state-message--error" style="grid-column: 1 / -1;">
        <h3>No se pudo cargar la información</h3>
        <p>${Utils.escapeHTML(message)}</p>
      </div>
    `;
  }

  /**
   * Pinta una lista normalizada de shows en la grid.
   * @param {Array<{id:number, name:string, image:string|null, rating:number|null, genres:string[], premiered:string|null}>} shows
   */
  function renderShows(shows) {
    grid.classList.remove('show-grid--loading');

    if (!shows.length) {
      renderEmptyState('Intenta con otro título, por ejemplo "Friends" o "Loki".');
      return;
    }

    grid.innerHTML = shows
      .map((show) => {
        const poster = show.image
          ? `<img class="show-card__poster" src="${Utils.escapeHTML(show.image)}" alt="Póster de ${Utils.escapeHTML(show.name)}" loading="lazy">`
          : `<div class="show-card__poster show-card__poster--placeholder" aria-hidden="true">${Utils.escapeHTML(show.name.charAt(0))}</div>`;

        const year = show.premiered ? show.premiered.slice(0, 4) : 'S/F';
        const genres = Utils.joinOrFallback(show.genres.slice(0, 2), 'Sin género');

        return `
          <a class="show-card" href="detail.html?id=${show.id}">
            <div class="show-card__poster-wrap">
              ${poster}
              <div class="show-card__rating">${Utils.renderRatingDial(show.rating)}</div>
            </div>
            <div class="show-card__body">
              <h3 class="show-card__title">${Utils.escapeHTML(show.name)}</h3>
              <p class="show-card__meta">${Utils.escapeHTML(year)} · ${Utils.escapeHTML(genres)}</p>
            </div>
          </a>
        `;
      })
      .join('');
  }

  /** Normaliza un objeto "show" crudo de TVMaze a la forma que usa renderShows(). */
  function normalizeShow(raw) {
    return {
      id: raw.id,
      name: raw.name,
      image: raw.image ? raw.image.medium : null,
      rating: raw.rating ? raw.rating.average : null,
      genres: raw.genres || [],
      premiered: raw.premiered,
    };
  }

  async function loadPopular() {
    sectionTitle.textContent = 'Populares ahora';
    renderSkeletons();
    try {
      const data = await TVMazeAPI.fetchShowsPage(0);
      const shows = data
        .slice(0, 24)
        .sort((a, b) => (b.rating?.average || 0) - (a.rating?.average || 0))
        .map(normalizeShow);
      sectionCount.textContent = `${shows.length} series`;
      renderShows(shows);
    } catch (err) {
      console.error('Error al cargar shows populares:', err);
      sectionCount.textContent = '';
      renderErrorState('Revisa tu conexión a internet e intenta de nuevo.');
    }
  }

  async function runSearch(query) {
    sectionTitle.textContent = `Resultados para "${query}"`;
    renderSkeletons(4);
    try {
      const data = await TVMazeAPI.searchShows(query);
      const shows = data.map((item) => normalizeShow(item.show));
      sectionCount.textContent = shows.length ? `${shows.length} coincidencias` : '';
      renderShows(shows);
    } catch (err) {
      console.error('Error al buscar shows:', err);
      sectionCount.textContent = '';
      renderErrorState('No se pudo completar la búsqueda. Intenta de nuevo.');
    }
  }

  // --- Debounce de búsqueda mientras el usuario escribe ---
  let debounceTimer = null;
  input.addEventListener('input', () => {
    const value = input.value.trim();
    clearBtn.classList.toggle('is-visible', value.length > 0);

    clearTimeout(debounceTimer);
    if (value.length === 0) {
      debounceTimer = setTimeout(loadPopular, 200);
      return;
    }
    if (value.length < 2) return;

    debounceTimer = setTimeout(() => runSearch(value), 400);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = input.value.trim();
    clearTimeout(debounceTimer);
    if (value.length >= 2) {
      runSearch(value);
    }
  });

  clearBtn.addEventListener('click', () => {
    input.value = '';
    clearBtn.classList.remove('is-visible');
    input.focus();
    loadPopular();
  });

  // Carga inicial
  loadPopular();
})();
