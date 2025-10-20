import React from 'react';

const MovieCard = ({ movie, onMovieSelect }) => {
  
  return (
    // Changed: Added onClick handler
    <div onClick={() => onMovieSelect(movie)} className="relative group rounded-lg overflow-hidden cursor-pointer">
      <img
        src={movie.imageUrl}
        alt={movie.title}
        className="w-full h-72 md:h-80 object-cover transition-transform duration-300 group-hover:scale-105"
      />
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
        <h3 className="text-white text-lg font-bold">{movie.title}</h3>
        <p className="text-gray-300 text-sm">{movie.genres}</p>
      </div>
    </div>
  );
};

export default MovieCard;