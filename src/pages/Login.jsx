import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/DashboardNavbar';
import Footer from '../components/Footer';

const Login = () => {
  const navigate = useNavigate();

  // State to hold form inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    const loginData = {
      email,
      password,
    };

    try {
      const response = await fetch('http://localhost:8000/login', {  // fastapi ho hai
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        setErrorMessage(errorData.detail || 'Login failed, please try again.');
      } else {
        const data = await response.json();
        localStorage.setItem('userName', data.name);
        localStorage.setItem('userEmail', data.email);
        localStorage.setItem('userId', data.user_id);
        navigate('/dashboard');  // dashboard ma lagne directly 
      }
    } catch (error) {
      setErrorMessage('An error occurred. Please try again.');
    }
  };

  return (
    <div className="pb-28">
      <Navbar />

      <div className="flex justify-center items-center h-screen bg-white">
        <div className="max-w-md w-full p-8 border rounded-lg shadow">
          <h2 className="text-3xl font-bold mb-4">Login</h2>
          <p className="text-gray-600 mb-6">Enter your email and password to access your account</p>

          {errorMessage && (
            <div className="text-red-500 mb-4">
              <p>{errorMessage}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Email"
              className="w-full p-3 mb-4 border rounded"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              className="w-full p-3 mb-4 border rounded"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <div className="flex justify-between mb-6">
              <p className="text-black font-medium text-sm"> </p>
              <a href="#" className="text-gray-500 font-medium text-sm">Forgot password?</a>
            </div>

            <div className="flex justify-center">
              <button
                type="submit"
                className="w-full px-4 py-3 bg-black text-white rounded"
              >
                Login
              </button>
            </div>
          </form>

          <p className="text-center text-gray-600 mt-6">
            Don't have an account?{' '}
            <a href="#" className="text-black font-medium" onClick={() => navigate('/signup')}>
              Sign up
            </a>
          </p>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Login;
