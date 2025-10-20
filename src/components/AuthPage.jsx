import React, { useState } from 'react';
import { FaArrowLeft } from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';

const AuthPage = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/"; // Get redirect path or default to home

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isLogin && (formData.password !== formData.confirmPassword)) {
      return setError('Passwords do not match.');
    }
    if (formData.password.length < 5) {
      return setError('Password must be at least 5 characters long.');
    }
    
    const url = `http://localhost:5000/api/users/${isLogin ? 'login' : 'signup'}`;
    const body = isLogin
      ? { email: formData.email, password: formData.password }
      : { name: formData.name, email: formData.email, password: formData.password };
      
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.msg || 'Something went wrong');
      }

      onLoginSuccess(data.token, from); // Pass token and redirect path back to App.jsx

    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <div className="absolute top-8 left-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors">
          <FaArrowLeft />
          Back
        </button>
      </div>

      <div className="w-full max-w-md bg-black/50 backdrop-blur-sm p-8 rounded-lg border border-gray-700">
        <h2 className="text-3xl font-bold text-center mb-6">{isLogin ? 'Login' : 'Sign Up'}</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {!isLogin && (
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-300">Name</label>
              <input type="text" name="name" id="name" required onChange={handleInputChange} className="mt-1 block w-full bg-gray-800 border border-gray-600 rounded-md p-3 text-white focus:ring-yellow-400 focus:border-yellow-400" />
            </div>
          )}
          
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300">Email Address</label>
            <input type="email" name="email" id="email" required onChange={handleInputChange} className="mt-1 block w-full bg-gray-800 border border-gray-600 rounded-md p-3 text-white focus:ring-yellow-400 focus:border-yellow-400" />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-300">Password</label>
            <input type="password" name="password" id="password" required onChange={handleInputChange} className="mt-1 block w-full bg-gray-800 border border-gray-600 rounded-md p-3 text-white focus:ring-yellow-400 focus:border-yellow-400" />
          </div>
          
          {!isLogin && (
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300">Confirm Password</label>
              <input type="password" name="confirmPassword" id="confirmPassword" required onChange={handleInputChange} className="mt-1 block w-full bg-gray-800 border border-gray-600 rounded-md p-3 text-white focus:ring-yellow-400 focus:border-yellow-400" />
            </div>
          )}

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

          <div>
            <button type="submit" className="w-full bg-yellow-400 text-black font-bold py-3 px-4 rounded-md hover:bg-yellow-500 transition-colors">
              {isLogin ? 'Login' : 'Create Account'}
            </button>
          </div>
        </form>

        <p className="text-center text-gray-400 mt-6">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button onClick={() => setIsLogin(!isLogin)} className="font-medium text-yellow-400 hover:text-yellow-300">
            {isLogin ? 'Sign Up' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default AuthPage;