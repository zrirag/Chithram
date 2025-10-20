import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Hero from '../components/Hero';
import MovieList from '../components/MovieList';

const HomePage = ({ token, onLogout }) => {
  const [movies, setMovies] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/movies');
        const data = await response.json();
        setMovies(data);
      } catch (error) {
        console.error("Failed to fetch movies from backend:", error);
      }
    };
    fetchMovies();
  }, []);

  const handleMovieSelect = (movie) => {
    navigate(`/movie/${movie.tmdb_id}`);
  };
  
  const promotedMovies = movies.slice(0, 4).map(movie => ({
    id: movie.tmdb_id,
    title: movie.title,
    subtitle: movie.overview,
    imageUrl: movie.heroUrl
  }));

  return (
    <>
      <Header 
        onLoginClick={() => navigate('/login')} 
        token={token}
        onLogout={onLogout}
        onNavigateToHistory={() => navigate('/history')}
      />
      <main>
        <Hero promotedMovies={promotedMovies} />
        <MovieList movies={movies} onMovieSelect={handleMovieSelect} />
      </main>
    </>
  );
};

export default HomePage;