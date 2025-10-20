import React, { useState, useEffect } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

// Changed: The component now accepts `promotedMovies` as a prop
const Hero = ({ promotedMovies }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // FIXED: Moved useEffect BEFORE the early return
  // This ensures hooks are always called in the same order
  useEffect(() => {
    // Make sure we don't run the interval if there's only one or zero movies
    if (promotedMovies && promotedMovies.length > 1) {
      const slideInterval = setInterval(() => {
        setCurrentIndex(prevIndex => {
          const isLastSlide = prevIndex === promotedMovies.length - 1;
          return isLastSlide ? 0 : prevIndex + 1;
        });
      }, 5000);
      return () => clearInterval(slideInterval);
    }
  }, [promotedMovies]);

  // NOW it's safe to do the early return (after all hooks)
  if (!promotedMovies || promotedMovies.length === 0) {
    return <div className="relative h-[70vh] bg-gray-900 animate-pulse"></div>;
  }

  const prevSlide = () => {
    const isFirstSlide = currentIndex === 0;
    const newIndex = isFirstSlide ? promotedMovies.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
  };

  const nextSlide = () => {
    const isLastSlide = currentIndex === promotedMovies.length - 1;
    const newIndex = isLastSlide ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  };

  const goToSlide = (slideIndex) => setCurrentIndex(slideIndex);
  
  const currentMovie = promotedMovies[currentIndex];

  return (
    <div className="relative h-[70vh] text-white overflow-hidden">
      {/* Background Images */}
      {promotedMovies.map((movie, index) => (
        <div
          key={movie.id}
          className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out ${index === currentIndex ? 'opacity-100' : 'opacity-0'}`}
          style={{ backgroundImage: `url(${movie.imageUrl})` }}
        />
      ))}
      <div className="absolute inset-0 bg-black/60"></div>

      {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-end h-full text-center px-4 pb-20">
        <div key={currentIndex} className="w-full">
          {/* Note: The subtitle now comes from the API data (movie.overview) */}
          <h1 className="text-5xl md:text-6xl font-extrabold leading-tight animate-[slideUp]">{currentMovie.title}</h1>
          <p className="mt-4 text-lg md:text-xl animate-[slideUp] [animation-delay:200ms]">{currentMovie.subtitle}</p>
        </div>
      </div>

      {/* Arrow Buttons */}
      <button
        onClick={prevSlide}
        className="absolute top-1/2 left-5 -translate-y-1/2 z-20 bg-black/40 text-white p-3 rounded-full hover:bg-black/60 transition-colors"
        aria-label="Previous Slide"
      >
        <FaChevronLeft />
      </button>
      <button
        onClick={nextSlide}
        className="absolute top-1/2 right-5 -translate-y-1/2 z-20 bg-black/40 text-white p-3 rounded-full hover:bg-black/60 transition-colors"
        aria-label="Next Slide"
      >
        <FaChevronRight />
      </button>

      {/* Dots Navigation */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex space-x-3">
        {promotedMovies.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-colors duration-300 ${currentIndex === index ? 'bg-white' : 'bg-gray-500/50 hover:bg-gray-400'}`}
            aria-label={`Go to slide ${index + 1}`}
          ></button>
        ))}
      </div>
    </div>
  );
};

export default Hero;