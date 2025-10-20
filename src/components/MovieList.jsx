import React from 'react';
import MovieCard from './MovieCard';

const MovieList = ({ movies, onMovieSelect }) => {
  return (
    <section className="bg-black py-12 px-6 md:px-12">
      <div className="container mx-auto">
        <h2 className="text-3xl font-bold text-white mb-8 text-center">Trending Movies</h2>
        <div className="text-center">
          <div className="inline-grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
            {movies.map((movie) => (
              <MovieCard
                key={movie._id} // Changed: Use movie._id, which is the unique ID from MongoDB
                movie={movie}
                onMovieSelect={onMovieSelect}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MovieList;