import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';

// Import all page components
import HomePage from './pages/HomePage';
import MovieDetailPage from './pages/MovieDetailPage';
import SeatSelectionPage from './pages/SeatSelectionPage';
import BookingHistoryPage from './pages/BookingHistoryPage';
import AuthPage from './components/AuthPage';
import AdminPage from './pages/AdminPage';
import BookingsOverview from './components/admin/BookingsOverview';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const navigate = useNavigate();

  // This effect syncs the token to localStorage whenever it changes
  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }, [token]);

  const handleLoginSuccess = (newToken, redirectPath) => {
    setToken(newToken);
    navigate(redirectPath || '/'); // Navigate to intended path or home
  };

  const handleLogout = () => {
    setToken(null);
    navigate('/');
  };

  return (
    <Routes>
      {/* --- Main User-Facing Pages --- */}
      <Route path="/" element={<HomePage token={token} onLogout={handleLogout} />} />
      <Route path="/movie/:id" element={<MovieDetailPage token={token} onLogout={handleLogout} />} />
      <Route path="/book" element={<SeatSelectionPage />} />
      <Route path="/history" element={<BookingHistoryPage />} />
      <Route path="/login" element={<AuthPage onLoginSuccess={handleLoginSuccess} />} />
      
      {/* --- Admin Pages --- */}
      <Route path="/admin" element={<AdminPage onLogout={handleLogout} />}>
        <Route path="bookings" element={<BookingsOverview />} />
        <Route index element={<div className="text-gray-400">Welcome! Select a section from the sidebar.</div>} />
      </Route>
    </Routes>
  );
}

export default App;