// index.js

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

// Load environment variables from .env file
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json()); // To parse JSON request bodies

// --- Database Connection ---
const uri = process.env.MONGO_URI;
mongoose.connect(uri);
const connection = mongoose.connection;
connection.once('open', () => {
  console.log("MongoDB database connection established successfully");
});
// -------------------------

// --- API Routes ---
const moviesRouter = require('./routes/movies');
const usersRouter = require('./routes/users');
const bookingsRouter = require('./routes/bookings');

app.use('/api/movies', moviesRouter);
app.use('/api/users', usersRouter);
app.use('/api/bookings', bookingsRouter); 
// ------------------

// --- Start the server ---
app.listen(port, () => {
  console.log(`Server is running on port: ${port}`);
});