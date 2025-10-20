// models/movie.model.js

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const movieSchema = new Schema({
  tmdb_id: { type: Number, required: true, unique: true },
  title: { type: String, required: true },
  genres: { type: String },
  imageUrl: { type: String },
  heroUrl: { type: String },
  overview: { type: String },
  rating: { type: Number },
  duration: { type: String },
  pgRating: { type: String },
  cast: { type: Array },
}, {
  timestamps: true,
});

const Movie = mongoose.model('Movie', movieSchema);

module.exports = Movie;