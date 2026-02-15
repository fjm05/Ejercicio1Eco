/**
 * Utilidades y funciones compartidas para la aplicación
 * También maneja la página de detalle (detail.html)
 */

const API_BASE = 'https://api.jikan.moe/v4';

// Funciones de utilidad
function getImageUrl(images) {
  if (!images) return '';
  return images.jpg?.large_image_url || images.large_image_url || '';
}

function formatDate(str) {
  if (!str) return '—';
  try {
    const d = new Date(str);
    return isNaN(d.getTime()) ? str : d.toLocaleDateString('es-ES', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  } catch (_) {
    return str;
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text == null ? '' : String(text);
  return div.innerHTML;
}

// Código para la página de detalle (detail.html)
if (window.location.pathname.includes('detail.html')) {
  const loadingEl = document.getElementById('loading');
  const errorEl = document.getElementById('error');
  const errorMessage = document.getElementById('error-message');
  const emptyEl = document.getElementById('empty');
  const detailContent = document.getElementById('detail-content');
  const detailImage = document.getElementById('detail-image');
  const detailMainTitle = document.getElementById('detail-main-title');
  const detailTitlesList = document.getElementById('detail-titles');
  const detailSynopsis = document.getElementById('detail-synopsis');
  const detailAiredFrom = document.getElementById('detail-aired-from');
  const detailAiredTo = document.getElementById('detail-aired-to');

  function getAnimeId() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    return id ? id.trim() : null;
  }

  function showLoading() {
    loadingEl.hidden = false;
    errorEl.hidden = true;
    emptyEl.hidden = true;
    detailContent.hidden = true;
  }

  function showError(message) {
    loadingEl.hidden = true;
    emptyEl.hidden = true;
    detailContent.hidden = true;
    errorEl.hidden = false;
    errorMessage.textContent = message || 'No se pudo cargar el anime.';
  }

  function showEmpty() {
    loadingEl.hidden = true;
    errorEl.hidden = true;
    detailContent.hidden = true;
    emptyEl.hidden = false;
  }

  function showDetail(data) {
    loadingEl.hidden = true;
    errorEl.hidden = true;
    emptyEl.hidden = true;
    detailContent.hidden = false;
    renderDetail(data);
  }

  function renderDetail(anime) {
    const imageUrl = getImageUrl(anime.images);
    const mainTitle = anime.title || (anime.titles && anime.titles[0]?.title) || 'Sin título';
    const synopsis = anime.synopsis || 'Sin sinopsis.';
    const titles = anime.titles || [];
    const aired = anime.aired || {};
    const from = aired.from || null;
    const to = aired.to || null;

    detailImage.src = imageUrl || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect fill="%232a2a3a" width="300" height="400"/><text x="50%" y="50%" fill="%238888a0" text-anchor="middle" dy=".3em" font-size="14">Sin imagen</text></svg>';
    detailImage.alt = mainTitle;
    detailMainTitle.textContent = mainTitle;
    detailSynopsis.textContent = synopsis;
    detailAiredFrom.textContent = formatDate(from);
    detailAiredTo.textContent = formatDate(to);

    detailTitlesList.innerHTML = '';
    if (titles.length > 0) {
      titles.forEach(function (t) {
        const li = document.createElement('li');
        const type = t.type ? ' (' + t.type + ')' : '';
        li.textContent = (t.title || '') + type;
        detailTitlesList.appendChild(li);
      });
    } else {
      const li = document.createElement('li');
      li.textContent = mainTitle;
      detailTitlesList.appendChild(li);
    }
  }

  function fetchAnimeFull(id) {
    const url = `${API_BASE}/anime/${encodeURIComponent(id)}/full`;
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error('Error ' + res.status);
      return res.json();
    });
  }

  function init() {
    const id = getAnimeId();
    if (!id) {
      showEmpty();
      return;
    }

    showLoading();
    fetchAnimeFull(id)
      .then(function (json) {
        const data = json.data;
        if (!data) {
          showEmpty();
          return;
        }
        showDetail(data);
      })
      .catch(function (err) {
        if (err.message === 'Error 404') {
          showEmpty();
        } else {
          showError(err.message || 'No se pudo cargar el detalle.');
        }
      });
  }

  init();
}
