import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaStar } from 'react-icons/fa';
import Header from '../components/Header';

const generateDates = () => {
  const dates = [];
  const today = new Date();
  const options = { weekday: 'short', month: 'short', day: 'numeric' };
  for (let i = 0; i < 5; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    let label;
    if (i === 0) label = 'Today';
    else if (i === 1) label = 'Tomorrow';
    else label = date.toLocaleDateString('en-US', options);
    dates.push({ label, value: date.toISOString() });
  }
  return dates;
};

const MovieDetailPage = ({ token, onLogout }) => {
  const [movie, setMovie] = useState(null);
  const { id } = useParams();
  const navigate = useNavigate();

  const [dates] = useState(generateDates());
  const [selectedTheatre, setSelectedTheatre] = useState('');
  const [selectedDate, setSelectedDate] = useState(dates[0].value);
  const [selectedTime, setSelectedTime] = useState('');
  
  const times = ['10:00 AM', '1:30 PM', '4:00 PM', '7:30 PM', '10:00 PM'];
  const isBookingEnabled = selectedTheatre && selectedDate && selectedTime;

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/movies/${id}`);
        const data = await response.json();
        setMovie(data);
      } catch (error) {
        console.error("Failed to fetch movie details:", error);
      }
    };
    fetchMovie();
  }, [id]);

  const handleBookNow = () => {
    if (!isBookingEnabled) return;
    const bookingDetails = {
      theatre: selectedTheatre,
      date: dates.find(d => d.value === selectedDate).label,
      time: selectedTime,
    };
    navigate('/book', { state: { movie, showtime: bookingDetails } });
  };
  
  if (!movie) {
    return <div className="bg-black text-white text-center p-10">Loading movie...</div>;
  }

  return (
    <>
      <Header 
        onLoginClick={() => navigate('/login')} 
        token={token}
        onLogout={onLogout}
        onNavigateToHistory={() => navigate('/history')}
      />
      <main>
        {/* All the JSX from your old MovieDetailPage.jsx goes here */}
        {/* I've included the full JSX below for you */}
        <div className="h-[40vh] bg-cover bg-center" style={{ backgroundImage: `linear-gradient(to top, rgba(0,0,0,1), rgba(0,0,0,0.5)), url(${movie.heroUrl})` }}></div>
        <div className="container mx-auto px-6 md:px-12 -mt-24">
          <div className="max-w-4xl mx-auto">
            {/* ... Header Section ... */}
            <div className="flex justify-between items-start mb-6">
              <div>
                <h1 className="text-4xl font-bold mb-2">{movie.title}</h1>
                <div className="flex items-center space-x-4 text-gray-400">
                  <span>{movie.genres?.split(',')[0]}</span>
                  <span>•</span><span>{movie.duration}</span>
                  <span>•</span><span className="border border-gray-500 px-2 py-0.5 rounded text-sm">{movie.pgRating}</span>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <span className="text-xs text-gray-400">IMDb RATING</span>
                <div className="flex items-center space-x-2">
                  <FaStar className="text-yellow-400 text-2xl" />
                  <span className="text-2xl font-bold">{movie.rating?.toFixed(1) ?? 'N/A'}</span>
                  <span className="text-gray-400 self-end">/ 10</span>
                </div>
              </div>
            </div>
            {/* ... Synopsis ... */}
            <p className="text-gray-300 mb-10">{movie.synopsis}</p>
            {/* ... Cast ... */}
            <div className="mb-10">
              <h2 className="text-2xl font-bold mb-4">Cast</h2>
              <div className="flex space-x-6">
                {movie.cast?.map(actor => (
                  <div key={actor.name} className="text-center">
                    <div className="w-24 h-24 bg-gray-800 rounded-full mb-2 bg-cover bg-center" style={{ backgroundImage: `url(${actor.image})` }}></div>
                    <span className="text-sm">{actor.name}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* ... Showtimes & Tickets ... */}
            <div>
              <h2 className="text-2xl font-bold mb-4">Showtimes & Tickets</h2>
              <div className="bg-gray-900/50 p-6 rounded-lg">
                <select value={selectedTheatre} onChange={(e) => setSelectedTheatre(e.target.value)} className="bg-gray-800 w-full p-3 rounded mb-6">
                  <option value="" disabled>Select Theatre</option>
                  <option value="Cineplex Downtown">Cineplex Downtown</option>
                  <option value="Metro Cinema">Metro Cinema</option>
                </select>
                <div className="flex border-b border-gray-700 mb-6 overflow-x-auto">
                  {dates.map(date => (
                    <button key={date.value} onClick={() => setSelectedDate(date.value)} className={`px-4 py-2 text-sm flex-shrink-0 ${selectedDate === date.value ? 'border-b-2 border-yellow-400 text-white' : 'text-gray-400'}`}>{date.label}</button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-between">
                  <div className="flex flex-wrap gap-4">
                    {times.map(time => (
                      <button key={time} onClick={() => setSelectedTime(time)} className={`px-4 py-2 rounded ${selectedTime === time ? 'bg-yellow-400 text-black' : 'bg-gray-800 text-white'}`}>{time}</button>
                    ))}
                  </div>
                  <button onClick={handleBookNow} disabled={!isBookingEnabled} className="bg-red-600 text-white font-bold py-3 px-8 rounded hover:bg-red-700 mt-4 md:mt-0 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors">Book Now</button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="text-center py-10">
          <button onClick={() => navigate('/')} className="text-yellow-400 hover:underline">← Back to Home</button>
        </div>
      </main>
    </>
  );
};

export default MovieDetailPage;