import React, { useState, useEffect } from 'react';
import Navbar from '../components/DashboardNavbar';
import Footer from '../components/Footer';
import axios from 'axios';
import BuyPopup from '../components/BuyPopup';
import SellPopup from '../components/SellPopup';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('Overview');
  const [firstName, setFirstName] = useState('');
  const [overviewData, setOverviewData] = useState(null);
  const [portfolioData, setPortfolioData] = useState([]);
  const [recommendationsData, setRecommendationsData] = useState([]);
  const [showBuyPopup, setShowBuyPopup] = useState(false);
  const [showSellPopup, setShowSellPopup] = useState(false);
  const [selectedStock, setSelectedStock] = useState(null);

  const userId = localStorage.getItem('userId');

  useEffect(() => {
    const fullName = localStorage.getItem('userName') || 'User';
    const first = fullName.split(' ')[0];
    setFirstName(first);
  }, []);

  useEffect(() => {
    if (userId) {
      if (activeTab === 'Overview') {
        fetchOverview();
      } else if (activeTab === 'Portfolio') {
        fetchPortfolio();
      } else if (activeTab === 'Recommendations') {
        fetchRecommendations();
      }
    }
  }, [activeTab, userId]);

  const fetchOverview = async () => {
    try {
      const res = await axios.get(`http://localhost:8000/dashboard_overview/${userId}`);
      setOverviewData(res.data);
    } catch (error) {
      console.error('Error fetching overview:', error);
    }
  };

  const fetchPortfolio = async () => {
    try {
      const res = await axios.get(`http://localhost:8000/portfolio/${userId}`);
      setPortfolioData(res.data || []);
    } catch (error) {
      console.error('Error fetching portfolio:', error);
      setPortfolioData([]);
    }
  };

  const fetchRecommendations = async () => {
    try {
      const res = await axios.get(`http://localhost:8000/recommendations/${userId}`);
      setRecommendationsData(res.data.recommendations || []);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      setRecommendationsData([]);
    }
  };

  // Handle Buy button click from Recommendations tab
  const handleBuyClick = (stock) => {
    setSelectedStock(stock);
    setShowBuyPopup(true);
  };

  // Handle Sell button click from Portfolio tab
  const handleSellClick = (stock) => {
    setSelectedStock(stock);
    setShowSellPopup(true);
  };

  const handleBuyConfirm = async (quantity) => {
    try {
      const response = await axios.post('http://localhost:8000/add_to_portfolio', null, {
        params: {
          user_id: userId,
          symbol: selectedStock['Stock Symbol'] || selectedStock.symbol,
          quantity,
        },
      });
      alert(`Successfully bought ${quantity} of ${selectedStock['Stock Symbol'] || selectedStock.symbol}`);

      // Update portfolioData from response if available
      if (response.data && Array.isArray(response.data.portfolio)) {
        setPortfolioData(response.data.portfolio);
      } else {
        // fallback: fetch portfolio again
        fetchPortfolio();
      }
      setActiveTab('Portfolio'); // Redirect to portfolio tab after buying
    } catch (error) {
      console.error('Error buying stock:', error);
      alert('Something went wrong. Please try again.');
    } finally {
      setShowBuyPopup(false);
    }
  };

  const handleSellConfirm = async (quantity) => {
    try {
      const response = await axios.post('http://localhost:8000/remove_from_portfolio', null, {
        params: {
          user_id: userId,
          symbol: selectedStock['Stock Symbol'] || selectedStock.symbol,
          quantity,
        },
      });

      alert(`Successfully sold ${quantity} of ${selectedStock['Stock Symbol'] || selectedStock.symbol}`);

      if (response.data && Array.isArray(response.data.portfolio)) {
        setPortfolioData(response.data.portfolio);
      } else {
        fetchPortfolio();
      }

      setActiveTab('Portfolio'); 
    } catch (error) {
      console.error('Error selling stock:', error);
      alert('Something went wrong while selling.');
    } finally {
      setShowSellPopup(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <div className="flex-1 overflow-y-auto pt-20 pb-24">
        <div className="max-w-screen-xl mx-auto p-6">
          <h1 className="text-3xl font-bold mb-4">Welcome back, {firstName}</h1>
          <p className="text-gray-600 mb-8">Here’s your personalized stock dashboard overview</p>

          <div className="flex gap-4 mb-6 border-b pb-2">
            {['Overview', 'Portfolio', 'Recommendations'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded ${
                  activeTab === tab ? 'bg-black text-white' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === 'Overview' && overviewData && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <OverviewCard
                title="Total Value"
                value={`${overviewData.total_value}`}
                change={`+${overviewData.todays_change}`}
              />
              <OverviewCard title="Today's Change" value={`+ ${overviewData.todays_change}`} />
              <OverviewCard
                title="Top Performer"
                value={overviewData.top_performer.symbol}
                change={`+${overviewData.top_performer.change}%`}
              />
              <OverviewCard title="New Recommendations" value={overviewData.recommendations_count} />
              <OverviewCard
                title="Watchlist Gains"
                value={`${overviewData.watchlist_gains}`}
                customClass="text-sm text-gray-500"
              />
              <OverviewCard
                title="Market News"
                value={`${overviewData.market_news_count} new updates`}
                customClass="text-xs text-gray-400"
              />
            </div>
          )}

          {activeTab === 'Portfolio' && (
            <div>
              <h2 className="text-xl font-bold mb-4">Your Portfolio</h2>
              {!portfolioData || portfolioData.length === 0 ? (
                <p className="text-gray-600">No holdings yet — start adding stocks to your portfolio!</p>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {portfolioData.map((stock, index) => (
                    <div key={index} className="relative border rounded p-5 bg-white shadow-sm">
                      <h3 className="text-lg font-semibold mb-2">{stock.symbol}</h3>
                      <p className="text-gray-600">Quantity: {stock.quantity}</p>
                      <p className="text-gray-600">Price: {stock.price}</p>
                      <p className={`text-sm ${stock.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {stock.change >= 0 ? '+' : ''}
                        {stock.change}%
                      </p>
                      <button
                        className="absolute top-3 right-3 text-sm bg-red-500 text-white px-3 py-1 rounded"
                        onClick={() => handleSellClick(stock)}
                      >
                        Sell
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'Recommendations' && (
            <div>
              <h2 className="text-xl font-bold mb-4">Stock Recommendations</h2>
              {recommendationsData.length === 0 ? (
                <p className="text-gray-600">No recommendations available.</p>
              ) : (
                <div>
                  {recommendationsData.map((rec, index) => (
                    <div key={index} className="border rounded p-5 mb-4 bg-white shadow-sm">
                      <div className="flex justify-between items-center">
                        <p className="text-lg font-semibold">{rec['Stock Symbol']}</p>
                        <div>
                          <p className="text-sm text-gray-500">{rec['Stock Name']}</p>
                          <p className="text-xs text-gray-400">{rec.Sector}</p>
                        </div>
                      </div>
                      <div className="flex justify-between items-center mt-4">
                        <span
                          className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded mr-3 cursor-pointer"
                          onClick={() => handleBuyClick(rec)}
                        >
                          Buy
                        </span>
                        <span className="font-semibold">${rec.price}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Footer />

      {/* Show Buy Popup if triggered */}
      {showBuyPopup && selectedStock && (
        <BuyPopup
          symbol={selectedStock['Stock Symbol'] || selectedStock.symbol}
          onClose={() => setShowBuyPopup(false)}
          onConfirm={handleBuyConfirm}
        />
      )}

      {/* Show Sell Popup if triggered */}
      {showSellPopup && selectedStock && (
        <SellPopup
          symbol={selectedStock['Stock Symbol'] || selectedStock.symbol}
          onClose={() => setShowSellPopup(false)}
          onConfirm={handleSellConfirm}
        />
      )}
    </div>
  );
};

const OverviewCard = ({ title, value, change, customClass }) => (
  <div className="border rounded p-5 bg-white shadow-sm">
    <h3 className="text-sm mb-1 text-gray-500">{title}</h3>
    <p className={`text-2xl font-bold ${customClass}`}>{value}</p>
    {change && <p className="text-green-600 text-sm">{change}</p>}
  </div>
);

export default Dashboard;
