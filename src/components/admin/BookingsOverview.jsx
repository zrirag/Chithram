import React, { useState, useEffect } from 'react';

const BookingsOverview = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllBookings = async () => {
      const token = localStorage.getItem('token');
      try {
        const response = await fetch('http://localhost:5000/api/bookings/all', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) {
          throw new Error('Failed to fetch bookings or you are not an admin.');
        }
        const data = await response.json();
        setBookings(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllBookings();
  }, []);

  if (loading) return <p className="text-gray-400">Loading bookings...</p>;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Bookings Overview</h2>
      
      <div className="bg-gray-800/50 rounded-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="p-4">Movie Name</th>
                <th className="p-4">Show Time</th>
                <th className="p-4">Seats</th>
                <th className="p-4">User</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(booking => (
                <tr key={booking._id} className="border-b border-gray-700 last:border-b-0 hover:bg-gray-800">
                  <td className="p-4">{booking.movie.title}</td>
                  <td className="p-4">{booking.showtime}</td>
                  <td className="p-4 font-mono">{booking.seats.join(', ')}</td>
                  <td className="p-4">{booking.user.name}</td>
                  <td className="p-4">{new Date(booking.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {bookings.length === 0 && <p className="p-4 text-center text-gray-500">No bookings found.</p>}
        </div>
      </div>
    </div>
  );
};

export default BookingsOverview;