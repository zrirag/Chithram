import React from 'react';
import { FaMapMarkerAlt, FaSearch } from 'react-icons/fa';
import logo from '../assets/logo.png';

const Header = ({ onLoginClick, token, onLogout, onNavigateToHistory }) => {
  const currentPath = window.location.pathname;

  return (
    <header className="bg-black text-white z-30">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        
        <div className="flex-1">
          <a href="/"><img src={logo} alt="Cineplex Logo" className="h-20" /></a>
        </div>

        <nav className="hidden md:flex items-center space-x-8">
          <a href="/" className={`transition-colors ${currentPath === '/' ? 'text-yellow-400' : 'hover:text-yellow-400'}`}>Home</a>
          <a href="#" className="hover:text-yellow-400 transition-colors">Movies</a>
          <a href="#" className="hover:text-yellow-400 transition-colors">Theatres</a>
          <a href="#" className="hover:text-yellow-400 transition-colors">Offers</a>
          <a href="#" className="hover:text-yellow-400 transition-colors">Contact</a>
          {token && (
            <button onClick={onNavigateToHistory} className="hover:text-yellow-400 transition-colors">My Bookings</button>
          )}
        </nav>

        <div className="flex flex-1 justify-end items-center space-x-6">
          <div className="flex items-center space-x-2"><FaMapMarkerAlt /><span>New York</span></div>
          {token ? (
            <button onClick={onLogout} className="bg-red-600 text-white font-bold px-5 py-2 rounded-md hover:bg-red-700 transition-colors">Logout</button>
          ) : (
            <button onClick={onLoginClick} className="bg-yellow-400 text-black font-bold px-5 py-2 rounded-md hover:bg-yellow-500 transition-colors">Login/Signup</button>
          )}
          <FaSearch className="text-xl cursor-pointer" />
        </div>

      </div>
    </header>
  );
};

export default Header;