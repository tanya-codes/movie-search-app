import React, { useState } from 'react';
import './App.css';

const API_KEY = 'b4e7f008';

const App = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [mediaType, setMediaType] = useState('movie');
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [brokenPosters, setBrokenPosters] = useState({});

  async function searchMovie(e) {
    e.preventDefault();
    const query = searchTerm.trim();
    if (!query) return;

    const typeParam = mediaType ? `&type=${encodeURIComponent(mediaType)}` : '';
    const url = `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(query)}${typeParam}`;

    try {
      setLoading(true);
      setError(null);
      setResults([]);
      setBrokenPosters({});
      setHasSearched(true);

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Network error while fetching movies');
      }

      const data = await response.json();
      if (data.Response === 'True') {
        setResults(data.Search || []);
      } else {
        throw new Error(data.Error || 'Movie not found');
      }
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleImageError(imdbID) {
    setBrokenPosters((prev) => ({ ...prev, [imdbID]: true }));
  }

  return (
    <div className="container">
      <h1>Movie Search App</h1>
      <form onSubmit={searchMovie} className="search-form">
        <input
          type="search"
          placeholder="Search for a movie..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          value={mediaType}
          onChange={(e) => setMediaType(e.target.value)}
          aria-label="Filter by type"
        >
          <option value="">All Types</option>
          <option value="movie">Movies</option>
          <option value="series">Series</option>
          <option value="episode">Episodes</option>
        </select>
        <button type="submit" disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}
      {loading && <p>Loading...</p>}

      {hasSearched && !loading && !error && results.length === 0 && (
        <p>No results found.</p>
      )}

      <div className="results">
        {results.map((movie) => {
          const showPoster = movie.Poster && movie.Poster !== 'N/A' && !brokenPosters[movie.imdbID];

          return (
            <div key={movie.imdbID} className="movie-card">
              {showPoster ? (
                <img
                  src={movie.Poster}
                  alt={movie.Title}
                  onError={() => handleImageError(movie.imdbID)}
                />
              ) : (
                <div className="no-poster">No Poster</div>
              )}
              <h3>{movie.Title}</h3>
              <p>{movie.Year}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default App;