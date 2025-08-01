import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import logo from '../assets/images.jpg';
import { FaSearch, FaUserCircle, FaBell } from 'react-icons/fa';
import BuyPopup from './BuyPopup';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showBuyPopup, setShowBuyPopup] = useState(false);
  const [selectedStock, setSelectedStock] = useState(null);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const notifRef = useRef();
  const userRef = useRef();

  const BACKEND_URL = 'http://localhost:8000';

  useEffect(() => {
    const userName = localStorage.getItem('userName');
    const userEmail = localStorage.getItem('userEmail');
    const userId = localStorage.getItem('userId');

    if (userName && userEmail && userId) {
      setUser({
        name: userName,
        email: userEmail,
        id: userId
      });
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notifRef.current && !notifRef.current.contains(event.target) &&
        userRef.current && !userRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = async (event) => {
    const query = event.target.value;
    setSearchQuery(query);
    
    if (query === '') {
      setSearchResults([]);
      return;
    }

    setLoadingSearch(true);
    try {
      const response = await fetch(`${BACKEND_URL}/market_data?search=${query}`);
      const data = await response.json();
      setSearchResults(data.marketData || []);
    } catch (error) {
      console.error("Error fetching search results:", error);
      setSearchResults([]);
    } finally {
      setLoadingSearch(false);
    }
  };

  const handleLogoClick = () => {
    if (location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (user) {
      navigate('/dashboard');
    } else {
      navigate('/');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    navigate('/');
  };

  const handleBuyClick = (stock) => {
    if (!user) return;
    setSelectedStock(stock);
    setShowBuyPopup(true);
  };

  const handleAddToPortfolio = async (quantity) => {
    try {
      const response = await fetch(`${BACKEND_URL}/add_to_portfolio?user_id=${user.id}&symbol=${selectedStock.symbol}&quantity=${quantity}`, {
        method: 'POST',
      });
      const data = await response.json();
      console.log(data);
      alert("Stock added to portfolio successfully!");
      setShowBuyPopup(false);
      setSearchResults([]);
      setSearchQuery('');
    } catch (error) {
      console.error("Error adding stock to portfolio:", error);
      alert("Failed to add stock.");
    }
  };

  const isDemoDashboard = location.pathname === '/demoDashboard';

  return (
    <nav className="fixed top-0 left-0 w-full bg-white z-50 flex items-center justify-between py-3 px-4 border-b shadow">
      <div
        className="text-2xl font-bold flex items-center gap-3 cursor-pointer"
        onClick={handleLogoClick}
      >
        <img src={logo} alt="NepseDai Logo" className="w-10 h-10 rounded-full object-cover" />
        NepseDai
      </div>

      {(user || isDemoDashboard) && (
        <div className="flex gap-4 flex-1 items-center justify-center">
          <div className="relative w-1/3">
            <input
              type="text"
              placeholder="Search stocks..."
              className="w-full px-4 py-2 border rounded"
              value={searchQuery}
              onChange={handleSearchChange}
            />
            <FaSearch className="absolute top-3 right-3 text-gray-500" />
            {loadingSearch && (
              <div className="absolute top-3 right-10 text-gray-400">Searching...</div>
            )}
            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 mt-2 max-h-96 overflow-y-auto bg-white border rounded shadow-lg z-50">
                {searchResults.map((stock) => (
                  <div
                    key={stock.symbol}
                    className="flex justify-between items-center px-4 py-3 hover:bg-gray-50 cursor-pointer border-b"
                    onClick={() => handleBuyClick(stock)}
                  >
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <p className="font-semibold">{stock.symbol}</p>
                        <p className="font-semibold">{stock.price_display}</p>
                      </div>
                      <div className="flex justify-between text-sm">
                        <p className="text-gray-500 truncate">{stock.name}</p>
                        <p className={`${stock.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                          {stock.change}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex gap-4 items-center relative">
        {(user || isDemoDashboard) ? (
          <>
            <div ref={notifRef} className="relative">
              <FaBell
                className="text-black text-2xl cursor-pointer"
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowUserMenu(false);
                }}
              />
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-48 bg-white border rounded shadow p-3 text-sm z-50">
                  <p>No new notifications</p>
                </div>
              )}
            </div>

            <div ref={userRef} className="relative">
              <FaUserCircle
                className="text-black text-2xl cursor-pointer"
                onClick={() => {
                  setShowUserMenu(!showUserMenu);
                  setShowNotifications(false);
                }}
              />
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white border rounded shadow text-sm z-50">
                  {user ? (
                    <>
                      <div className="px-4 py-3 border-b">
                        <p className="font-semibold">{user.name}</p>
                        <p className="text-gray-600">{user.email}</p>
                      </div>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 hover:bg-gray-100"
                      >
                        Logout
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => navigate('/signup')}
                      className="w-full px-4 py-2 bg-black text-white text-sm rounded"
                    >
                      Sign Up for Access
                    </button>
                  )}
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <button className="px-4 py-2 border rounded" onClick={() => navigate('/login')}>Log in</button>
            <button
              className="px-4 py-2 bg-black text-white rounded"
              onClick={() => navigate('/signup')}
            >
              Sign up
            </button>
          </>
        )}
      </div>

      {showBuyPopup && selectedStock && (
        <BuyPopup
          symbol={selectedStock.symbol}
          name={selectedStock.name}
          price={selectedStock.price || 0}
          onClose={() => setShowBuyPopup(false)}
          onConfirm={handleAddToPortfolio}
        />
      )}
    </nav>
  );
};

export default Navbar;