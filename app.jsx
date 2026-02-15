/**
 * Página principal: Listado de anime usando Jikan API v4
 * Doc: https://docs.api.jikan.moe/#/anime/getanimesearch
 */

import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const API_BASE = 'https://api.jikan.moe/v4';

function App() {
  const [query, setQuery] = useState('');
  const [animeList, setAnimeList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  function getImageUrl(images) {
    if (!images) return '';
    return images.jpg?.large_image_url || images.large_image_url || '';
  }

  function fetchAnimeSearch(searchTerm) {
    const url = searchTerm
      ? `${API_BASE}/anime?q=${encodeURIComponent(searchTerm)}&limit=20`
      : `${API_BASE}/anime?limit=20`;
    
    return fetch(url)
      .then(res => {
        if (!res.ok) throw new Error('Error de red: ' + res.status);
        return res.json();
      });
  }

  function loadAnime(searchTerm = '') {
    setLoading(true);
    setError(null);
    fetchAnimeSearch(searchTerm)
      .then(json => {
        const list = json.data || [];
        setAnimeList(list);
        setSearchQuery(searchTerm);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message || 'No se pudo cargar el listado.');
        setLoading(false);
      });
  }

  function handleSearch(e) {
    e.preventDefault();
    loadAnime(query.trim());
  }

  useEffect(() => {
    loadAnime('');
  }, []);

  return (
    <>
      <header className="header">
        <h1>Anime Explorer</h1>
        <p className="subtitle">Busca anime con la API de Jikan</p>
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar anime..."
            autoComplete="off"
          />
          <button type="submit">Buscar</button>
        </form>
      </header>

      <main className="main">
        {loading && (
          <div className="state state-loading">
            <div className="spinner"></div>
            <p>Cargando anime...</p>
          </div>
        )}

        {error && (
          <div className="state state-error">
            <p className="error-icon">⚠️</p>
            <p>{error}</p>
            <button type="button" onClick={() => loadAnime(query.trim())}>
              Reintentar
            </button>
          </div>
        )}

        {!loading && !error && animeList.length === 0 && (
          <div className="state state-empty">
            <p>No se encontraron resultados. Prueba con otro término.</p>
          </div>
        )}

        {!loading && !error && animeList.length > 0 && (
          <section className="results">
            <h2 className="results-title">
              {searchQuery ? `Resultados para "${searchQuery}"` : 'Anime'}
            </h2>
            <div className="anime-grid">
              {animeList.map((anime) => {
                const title = anime.title || 'Sin título';
                const synopsis = anime.synopsis || 'Sin sinopsis.';
                const imageUrl = getImageUrl(anime.images);
                const id = anime.mal_id;

                return (
                  <article key={id} className="anime-card">
                    <img
                      className="anime-card-image"
                      src={imageUrl || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect fill="%232a2a3a" width="300" height="400"/><text x="50%" y="50%" fill="%238888a0" text-anchor="middle" dy=".3em" font-size="14">Sin imagen</text></svg>'}
                      alt={title}
                    />
                    <div className="anime-card-body">
                      <h3 className="anime-card-title">{title}</h3>
                      <p className="anime-card-synopsis">{synopsis}</p>
                      <a
                        href={`detail.html?id=${encodeURIComponent(id)}`}
                        className="anime-card-btn"
                      >
                        Ver detalle
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </>
  );
}

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}
