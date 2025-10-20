// routes/movies.js

const router = require('express').Router();
let Movie = require('../models/movie.model');
const fetch = require('node-fetch');

// This route gets ALL movies (this should already be in your file)
router.route('/').get((req, res) => {
  Movie.find()
    .then(movies => res.json(movies))
    .catch(err => res.status(400).json('Error: ' + err));
});

// --- NEW: Add this route to get a SINGLE movie by its ID ---
router.route('/:id').get(async (req, res) => {
  try {
    // Find the movie in our own database using the tmdb_id
    const movie = await Movie.findOne({ tmdb_id: req.params.id });
    if (!movie) {
      return res.status(404).json('Error: Movie not found');
    }

    // Now, fetch the latest cast from TMDb
    const apiKey = process.env.TMDB_API_KEY;
    const creditsResponse = await fetch(`https://api.themoviedb.org/3/movie/${req.params.id}/credits?api_key=${apiKey}`);
    const creditsData = await creditsResponse.json();

    // Combine our DB data with the fresh cast data
    const movieDataWithCast = {
      ...movie.toObject(), // Convert mongoose doc to plain object
      cast: creditsData.cast.slice(0, 5).map(actor => ({
        name: actor.name,
        image: actor.profile_path ? `https://image.tmdb.org/t/p/w500${actor.profile_path}` : null,
      })),
    };
    
    res.json(movieDataWithCast);
  } catch (err) {
    res.status(400).json('Error: ' + err);
  }
});
// -----------------------------------------------------------

module.exports = router;