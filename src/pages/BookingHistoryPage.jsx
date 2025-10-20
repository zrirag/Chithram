import React, { useState, useEffect } from 'react';

const BookingHistoryPage = ({ onBackClick }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBookings = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('You must be logged in to view your bookings.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch('http://localhost:5000/api/bookings/my-bookings', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch bookings.');
        }

        const data = await response.json();
        setBookings(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  if (loading) return <div className="bg-black text-white text-center p-10">Loading booking history...</div>;
  if (error) return <div className="bg-black text-red-500 text-center p-10">{error}</div>;

  return (
    <div className="bg-black text-white min-h-screen p-8">
      <div className="container mx-auto">
        <button onClick={onBackClick} className="text-yellow-400 hover:underline mb-6">← Back to Home</button>
        <h1 className="text-4xl font-bold mb-8">My Booking History</h1>

        {bookings.length === 0 ? (
          <p className="text-gray-400">You have no bookings yet.</p>
        ) : (
          <div className="space-y-6">
            {bookings.map(booking => (
              <div key={booking._id} className="bg-gray-900 rounded-lg p-4 flex flex-col md:flex-row gap-4">
                <img src={booking.movie.imageUrl} alt={booking.movie.title} className="w-full md:w-24 md:h-36 object-cover rounded" />
                <div className="flex-grow">
                  <h2 className="text-2xl font-bold">{booking.movie.title}</h2>
                  <p className="text-gray-400">{booking.theatre}</p>
                  <p className="text-gray-400">{booking.showdate} at {booking.showtime}</p>
                  <p className="mt-2">Seats: <span className="font-bold text-yellow-400">{booking.seats.join(', ')}</span></p>
                  <p>Total: <span className="font-bold">${booking.totalAmount.toFixed(2)}</span></p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingHistoryPage;