const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware');
const Booking = require('../models/booking.model');
const Movie = require('../models/movie.model');
const fetch = require('node-fetch');

// @route   POST api/bookings/create
// @desc    Create a new booking
// @access  Private (requires user to be logged in)
router.post('/create', auth, async (req, res) => {
  try {
    const { movieId, theatre, showtime, showdate, seats, totalAmount } = req.body;
    
    // Find our internal movie _id from the tmdb_id
    const movie = await Movie.findOne({ tmdb_id: movieId });
    if (!movie) {
      return res.status(404).json({ msg: 'Movie not found' });
    }

    const newBooking = new Booking({
      user: req.user.id,
      movie: movie._id,
      theatre,
      showtime,
      showdate,
      seats,
      totalAmount,
    });

    const booking = await newBooking.save();
    res.status(201).json(booking);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/bookings/my-bookings
// @desc    Get all bookings for the logged-in user
// @access  Private
router.get('/my-bookings', auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate('movie') // Replaces the movie ID with the full movie document
      .sort({ createdAt: -1 }); // Show most recent first

    res.json(bookings);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/bookings/occupied-seats
// @desc    Get occupied seats for a specific show
// @access  Public
router.get('/occupied-seats', async (req, res) => {
  try {
    const { movieId, theatre, showdate, showtime } = req.query;

    const movie = await Movie.findOne({ tmdb_id: movieId });
    if (!movie) {
      return res.json([]);
    }

    const bookings = await Booking.find({
      movie: movie._id,
      theatre,
      showdate,
      showtime,
    });

    const occupiedSeats = bookings.flatMap(booking => booking.seats);
    res.json(occupiedSeats);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/bookings/all
// @desc    Get all bookings in the system
// @access  Admin only
router.get('/all', [auth, admin], async (req, res) => {
  try {
    const bookings = await Booking.find({})
      .populate('user', 'name email') // Get user's name and email
      .populate('movie', 'title')    // Get movie's title
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;