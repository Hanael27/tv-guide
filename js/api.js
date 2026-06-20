/**
 * api.js
 * Capa de acceso a datos: todas las llamadas a TVMaze API viven aquí.
 * Documentación: https://www.tvmaze.com/api
 */
if (window.location.protocol === 'file:') {
  document.body.innerHTML = `
    <div style="max-width: 560px; margin: 4rem auto; padding: 2rem; font-family: sans-serif; line-height: 1.6;">
      <h1 style="font-size: 1.25rem;">Este sitio necesita un servidor local</h1>
      <p>Detecté que la página se abrió directamente desde el disco (<code>file://</code>).
      Bajo ese protocolo el navegador bloquea la carga de Axios y las peticiones a la API.</p>
      <p><strong>Solución:</strong> sirve la carpeta con un servidor local, por ejemplo:</p>
      <pre style="background:#eee; padding:1rem; overflow-x:auto;">python3 -m http.server 8080</pre>
      <p>Luego abre <code>http://localhost:8080</code> en tu navegador. Más detalles en el README.md del proyecto.</p>
    </div>
  `;
  throw new Error('Página abierta vía file:// — se requiere servidor local.');
}

if (typeof axios === 'undefined') {
  document.body.innerHTML = `
    <div style="max-width: 560px; margin: 4rem auto; padding: 2rem; font-family: sans-serif; line-height: 1.6;">
      <h1 style="font-size: 1.25rem;">No se pudo cargar Axios</h1>
      <p>El script de Axios (cargado desde CDN) no se ejecutó. Revisa tu conexión a internet
      o si algún bloqueador de contenido está impidiendo la carga de <code>cdnjs.cloudflare.com</code>.</p>
    </div>
  `;
  throw new Error('Axios no está disponible. Revisa la conexión o el bloqueador de scripts.');
}

const BASE_URL = 'https://api.tvmaze.com';

const http = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

/**
 * Obtiene una página del catálogo general de shows.
 * Se usa para alimentar la sección "Populares" en Home cuando no hay búsqueda activa.
 * @param {number} page
 * @returns {Promise<Array>}
 */
async function fetchShowsPage(page = 0) {
  const { data } = await http.get('/shows', { params: { page } });
  return data;
}

/**
 * Busca shows por texto libre.
 * @param {string} query
 * @returns {Promise<Array>} cada item viene como { score, show }
 */
async function searchShows(query) {
  const { data } = await http.get('/search/shows', { params: { q: query } });
  return data;
}

/**
 * Obtiene el detalle completo de un show, incluyendo su reparto (cast).
 * @param {number|string} id
 * @returns {Promise<Object>}
 */
async function fetchShowDetail(id) {
  const { data } = await http.get(`/shows/${id}`, { params: { embed: 'cast' } });
  return data;
}

window.TVMazeAPI = {
  fetchShowsPage,
  searchShows,
  fetchShowDetail,
};
