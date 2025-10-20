// seeder.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fetch = require('node-fetch');
const Movie = require('./models/movie.model');

// Load environment variables from .env file
dotenv.config();

const apiKey = process.env.TMDB_API_KEY;

// The list of TMDb IDs for the movies you want in your database
const movieIds = [
  240179, // Spadikam (1995)
  84368,   // Manichithrathazhu (1993)
  240157,   // Devadoothan (2000)
  240160,   // Raavanaprabhu (2001)
  143010,   // Thuppakki (2012)
  1038392
];

const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';
const BACKDROP_BASE_URL = 'https://image.tmdb.org/t/p/original';
const PROFILE_BASE_URL = 'https://image.tmdb.org/t/p/w185';

// Utility function to add delay between requests
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Fetch with retry logic
const fetchWithRetry = async (url, retries = 3, delayMs = 2000) => {
  for (let i = 0; i < retries; i++) {
    try {
      console.log(`Fetching: ${url} (Attempt ${i + 1}/${retries})`);
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Chithram-Seeder/1.0'
        },
        timeout: 10000 // 10 second timeout
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log(`✓ Successfully fetched: ${url.match(/movie\/(\d+)/)?.[1]}`);
      return data;
    } catch (error) {
      console.warn(`⚠ Attempt ${i + 1} failed: ${error.message}`);
      
      if (i === retries - 1) {
        throw error; // Throw on last attempt
      }
      
      // Exponential backoff
      const waitTime = delayMs * Math.pow(2, i);
      console.log(`Waiting ${waitTime}ms before retry...`);
      await delay(waitTime);
    }
  }
};

// Fetch movie details including cast
const fetchMovieWithCast = async (movieId) => {
  try {
    // Fetch basic movie details
    const movieUrl = `https://api.themoviedb.org/3/movie/${movieId}?api_key=${apiKey}&language=en-US`;
    const movieData = await fetchWithRetry(movieUrl);
    
    // Add delay before fetching credits
    await delay(500);
    
    // Fetch credits (cast and crew)
    const creditsUrl = `https://api.themoviedb.org/3/movie/${movieId}/credits?api_key=${apiKey}`;
    const creditsData = await fetchWithRetry(creditsUrl);
    
    return {
      movie: movieData,
      credits: creditsData
    };
  } catch (error) {
    console.error(`Failed to fetch complete data for movie ID ${movieId}: ${error.message}`);
    throw error;
  }
};

const importData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Database connected for seeding...');

    // Verify API key
    if (!apiKey) {
      throw new Error('TMDB_API_KEY not found in environment variables');
    }
    console.log(`Using API Key: ${apiKey.substring(0, 8)}...`);

    // Fetch data for each movie ID sequentially with delays
    console.log('\nFetching data from TMDb...');
    const movieApiData = [];
    
    for (const id of movieIds) {
      try {
        console.log(`\n--- Processing Movie ID: ${id} ---`);
        const data = await fetchMovieWithCast(id);
        movieApiData.push(data);
        
        // Add delay between movies to avoid overwhelming the API
        await delay(1000);
      } catch (error) {
        console.error(`Failed to fetch movie ID ${id} after retries: ${error.message}`);
        console.log('Continuing with remaining movies...\n');
      }
    }

    if (movieApiData.length === 0) {
      throw new Error('No movies were successfully fetched from TMDb');
    }

    console.log(`\n✓ Successfully fetched ${movieApiData.length}/${movieIds.length} movies\n`);

    // Format the data to match our database schema
    const formattedMovies = movieApiData.map(({ movie, credits }) => {
      // Handle missing data gracefully
      const runtime = movie.runtime || 0;
      
      // Extract top 10 cast members
      const cast = credits.cast
        ? credits.cast.slice(0, 10).map(actor => ({
            name: actor.name,
            character: actor.character || 'Unknown',
            profilePath: actor.profile_path 
              ? `${PROFILE_BASE_URL}${actor.profile_path}` 
              : null
          }))
        : [];
      
      console.log(`  Cast for "${movie.title}": ${cast.length} actors`);
      
      return {
        tmdb_id: movie.id,
        title: movie.title || 'Unknown Title',
        genres: movie.genres ? movie.genres.map(g => g.name).join(', ') : 'Unknown',
        imageUrl: movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : '',
        heroUrl: movie.backdrop_path ? `${BACKDROP_BASE_URL}${movie.backdrop_path}` : '',
        overview: movie.overview || 'No overview available',
        rating: movie.vote_average || 0,
        duration: runtime > 0 ? `${Math.floor(runtime / 60)}h ${runtime % 60}m` : 'N/A',
        pgRating: 'PG-13',
        cast: cast,
      };
    });

    // Delete all existing movies to prevent duplicates
    console.log('\nDeleting old data...');
    const deleteResult = await Movie.deleteMany();
    console.log(`✓ Deleted ${deleteResult.deletedCount} existing records`);

    // Insert the new, freshly fetched movies
    console.log('\nImporting new data...');
    const insertResult = await Movie.insertMany(formattedMovies);
    console.log(`✓ Imported ${insertResult.length} movies successfully`);

    console.log('\n🎬 Data Import Complete! ✅\n');
    console.log('Imported movies:');
    formattedMovies.forEach((movie, index) => {
      console.log(`  ${index + 1}. ${movie.title} (TMDb ID: ${movie.tmdb_id})`);
      console.log(`     Cast: ${movie.cast.slice(0, 3).map(c => c.name).join(', ')}...`);
    });

    process.exit(0);
  } catch (error) {
    console.error(`\n❌ Error: ${error.message}`);
    console.error('\nTroubleshooting tips:');
    console.error('1. Check your internet connection');
    console.error('2. Verify your TMDb API key is correct');
    console.error('3. Try running the script again (network issues can be temporary)');
    console.error('4. Check if your firewall/antivirus is blocking the connection');
    process.exit(1);
  }
};

// Run the function
importData();