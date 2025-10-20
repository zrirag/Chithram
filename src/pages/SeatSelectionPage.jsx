import React, { useState, useEffect } from 'react';
import { FaCheckCircle } from 'react-icons/fa';

const seatLayout = [
  { row: 'A', seats: Array.from({ length: 12 }, (_, i) => ({ id: `A${i + 1}`, status: 'available' })) },
  { row: 'B', seats: Array.from({ length: 12 }, (_, i) => ({ id: `B${i + 1}`, status: 'available' })) },
  { row: 'C', seats: Array.from({ length: 12 }, (_, i) => ({ id: `C${i + 1}`, status: 'available' })) },
  { row: 'D', seats: Array.from({ length: 12 }, (_, i) => ({ id: `D${i + 1}`, status: 'available' })) },
];

const TICKET_PRICE = 15.00;
const SERVICE_FEE = 2.50;

const Seat = ({ status, id, onSelect }) => {
  const isSelected = status === 'selected';
  const isOccupied = status === 'occupied';
  let seatClass = 'w-6 h-6 md:w-8 md:h-8 rounded bg-gray-600 hover:bg-gray-500 cursor-pointer';
  if (isSelected) seatClass = 'w-6 h-6 md:w-8 md:h-8 rounded bg-yellow-400 cursor-pointer';
  else if (isOccupied) seatClass = 'w-6 h-6 md:w-8 md:h-8 rounded bg-gray-800 cursor-not-allowed';
  return <button onClick={() => onSelect(id, status)} className={seatClass} disabled={isOccupied}></button>;
};

const SeatSelectionPage = ({ movie, showtime, onBackToDetail, onBookingComplete, onLoginRedirect }) => {
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOccupiedSeats = async () => {
      if (!movie || !showtime) return;
      setLoading(true);
      try {
        const { theatre, date, time } = showtime;
        const response = await fetch(`http://localhost:5000/api/bookings/occupied-seats?movieId=${movie.tmdb_id}&theatre=${theatre}&showdate=${date}&showtime=${time}`);
        const data = await response.json();
        setOccupiedSeats(data);
      } catch (err) {
        console.error("Failed to fetch occupied seats:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOccupiedSeats();
  }, [movie, showtime]);

  const handleSeatClick = (seatId, status) => {
    if (status === 'occupied') return;
    setSelectedSeats(prev => prev.includes(seatId) ? prev.filter(id => id !== seatId) : [...prev, seatId]);
  };
  
  const totalTicketPrice = selectedSeats.length * TICKET_PRICE;
  const totalPrice = totalTicketPrice > 0 ? totalTicketPrice + SERVICE_FEE : 0;

  const handleCheckout = async () => {
    setError('');
    const token = localStorage.getItem('token');
    if (!token) {
      onLoginRedirect();
      return;
    }
    if (selectedSeats.length === 0) {
      return setError('Please select at least one seat.');
    }

    const bookingDetails = {
      movieId: movie.tmdb_id,
      theatre: showtime.theatre,
      showtime: showtime.time,
      showdate: showtime.date,
      seats: selectedSeats,
      totalAmount: totalPrice,
    };

    try {
      const response = await fetch('http://localhost:5000/api/bookings/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(bookingDetails),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.msg || 'Booking failed. Please try again.');
      }
      
      setShowSuccessPopup(true);
      
      setTimeout(() => {
        onBookingComplete();
      }, 3000);

    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="bg-black text-white min-h-screen p-4 md:p-8 relative">
      {showSuccessPopup && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-800 p-8 rounded-lg text-center border border-gray-600">
            <FaCheckCircle className="text-green-500 text-5xl mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Booking Confirmed!</h2>
            <p className="text-gray-300">Redirecting to homepage...</p>
          </div>
        </div>
      )}

      <button onClick={onBackToDetail} className="text-yellow-400 hover:underline mb-6">← Back to Movie Details</button>
      
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
        {/* Left Side: Seat Map */}
        <div className="flex-grow">
          <h1 className="text-3xl font-bold">Select Your Seats</h1>
          <p className="text-gray-400 mb-8">{movie.title} | {showtime.theatre} | {showtime.time}</p>

          <div className="py-8 px-2 md:px-8 bg-gray-900 rounded-lg">
            <div className="w-full h-4 bg-gray-700 rounded-b-full blur-sm mb-2" style={{ boxShadow: '0px 15px 20px 0px #ffffff40' }}></div>
            <p className="text-center text-gray-400 text-sm mb-8">SCREEN</p>
            
            <div className="flex flex-col items-center gap-4">
              {loading ? (
                <p>Loading Seats...</p>
              ) : (
                seatLayout.map(({ row, seats }) => (
                  <div key={row} className="flex items-center justify-center gap-3">
                    <span className="w-4 text-gray-400">{row}</span>
                    <div className="flex flex-wrap justify-center gap-1.5 md:gap-2">
                      {seats.map(seat => {
                        let status = 'available';
                        if (occupiedSeats.includes(seat.id)) {
                          status = 'occupied';
                        } else if (selectedSeats.includes(seat.id)) {
                          status = 'selected';
                        }
                        return <Seat key={seat.id} id={seat.id} status={status} onSelect={handleSeatClick} />;
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          
          <div className="flex justify-center space-x-6 mt-8">
            <div className="flex items-center space-x-2"><div className="w-5 h-5 rounded bg-gray-600"></div><span>Available</span></div>
            <div className="flex items-center space-x-2"><div className="w-5 h-5 rounded bg-yellow-400"></div><span>Selected</span></div>
            <div className="flex items-center space-x-2"><div className="w-5 h-5 rounded bg-gray-800"></div><span>Occupied</span></div>
          </div>
        </div>

        {/* Right Side: Order Summary */}
        <div className="w-full lg:w-80 flex-shrink-0">
          <div className="bg-gray-900 p-6 rounded-lg">
            <h2 className="text-2xl font-bold border-b border-gray-700 pb-4 mb-4">Your Order</h2>
            <div className="space-y-4 mb-6">
              <div className="flex justify-between"><span className="text-gray-400">Seats</span><span className="font-bold truncate">{selectedSeats.join(', ') || 'None'}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Ticket Price</span><span className="font-bold">${TICKET_PRICE.toFixed(2)} x {selectedSeats.length}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Service Fee</span><span className="font-bold">{totalTicketPrice > 0 ? `$${SERVICE_FEE.toFixed(2)}` : '$0.00'}</span></div>
            </div>
            <div className="border-t border-gray-700 pt-4 flex justify-between items-center"><span className="text-xl font-bold">Total</span><span className="text-xl font-bold">${totalPrice.toFixed(2)}</span></div>
            <button onClick={handleCheckout} className="bg-yellow-400 text-black font-bold w-full py-3 rounded-lg mt-6 hover:bg-yellow-500 transition-colors">Checkout</button>
            {error && <p className="text-red-500 text-sm text-center mt-4">{error}</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatSelectionPage;