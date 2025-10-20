import React from 'react';
import { NavLink, Outlet } from 'react-router-dom'; // Changed: Import Outlet
import { FaTachometerAlt, FaFilm, FaVideo, FaTicketAlt, FaUsers, FaCog, FaSignOutAlt } from 'react-icons/fa';

// Changed: Accept onLogout function as a prop
const AdminPage = ({ onLogout }) => {
  
  // Helper for NavLink styles
  const getNavLinkClass = ({ isActive }) => 
    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
      isActive ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
    }`;

  return (
    <div className="flex h-screen bg-black text-white">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 p-6 flex flex-col justify-between">
        <div>
          <header className="mb-10">
            <h1 className="text-2xl font-bold">Chithram</h1>
            <p className="text-sm text-gray-400">Admin Panel</p>
          </header>
          <nav className="space-y-2">
            <NavLink to="/admin/dashboard" className={getNavLinkClass}><FaTachometerAlt /> Dashboard</NavLink>
            <NavLink to="/admin/movies" className={getNavLinkClass}><FaFilm /> Movie Management</NavLink>
            <NavLink to="/admin/showtimes" className={getNavLinkClass}><FaVideo /> Screen/Showtime</NavLink>
            <NavLink to="/admin/bookings" className={getNavLinkClass}><FaTicketAlt /> Bookings Overview</NavLink>
            <NavLink to="/admin/users" className={getNavLinkClass}><FaUsers /> Users</NavLink>
            <NavLink to="/admin/settings" className={getNavLinkClass}><FaCog /> Settings</NavLink>
          </nav>
        </div>
        <button 
          onClick={onLogout} // Changed: Use the logout function from App.jsx
          className="flex items-center justify-center gap-3 w-full bg-red-600/80 hover:bg-red-600 text-white font-bold py-3 rounded-lg"
        >
          <FaSignOutAlt />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <h1 className="text-3xl font-bold mb-8">Admin Control Panel – Chithram Cinemas</h1>
        {/* Changed: The Outlet is where child components like the bookings table will be rendered */}
        <Outlet />
      </main>
    </div>
  );
};

export default AdminPage;