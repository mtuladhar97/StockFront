import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/DashboardNavbar';
import KeyFeatures from '../components/KeyFeatures';
import Button from '../components/Button';
import Card from '../components/Card';
import Footer from '../components/Footer';
import axios from 'axios';

const Home = () => {
  const [marketData, setMarketData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const keyFeaturesRef = useRef(null);
  const navigate = useNavigate();

  // Function to fetch market data
  const fetchMarketData = async () => {
    try {
      const response = await axios.get("http://localhost:8000/market_data");
      setMarketData(response.data.marketData);
      setError(null);
    } catch (err) {
      console.error("Error fetching market data:", err);
      setError("Failed to load market data");
    } finally {
      setIsLoading(false);
    }
  };

  // Initial fetch and setup polling
  useEffect(() => {
    fetchMarketData(); // Initial fetch
    
    // Set up polling every 5 seconds
    const intervalId = setInterval(fetchMarketData, 5000);
    
    // Clean up interval on component unmount
    return () => clearInterval(intervalId);
  }, []);

  const handleViewFeaturesClick = () => {
    keyFeaturesRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleGetStartedClick = () => {
    navigate('/signup');
  };

  const handleDemoClick = () => {
    navigate('/demoDashboard');
  };

  return (
    <div>
      <Navbar />
      <main className="pt-32 pb-20 px-6 flex flex-col md:flex-row items-center justify-center gap-16 max-w-screen-xl mx-auto">
        <div className="flex-1 max-w-lg">
          <h1 className="text-6xl font-bold mb-8 text-center md:text-left leading-tight">
            Smart Stock Recommendations
          </h1>
          <p className="text-xl text-gray-600 mb-10 text-center md:text-left">
            Track your investments and get personalized stock recommendations based on your portfolio and market trends.
          </p>
          <div className="flex gap-6 justify-center md:justify-start">
            <Button text="Get Started" variant="outline" onClick={handleGetStartedClick} />
            <Button text="View Features" variant="outline" onClick={handleViewFeaturesClick} />
            <Button text="View Demo >" onClick={handleDemoClick} />
          </div>
        </div>

        <div className="flex-1 flex justify-center items-center w-full">
          <Card title="Market Overview">
            {isLoading ? (
              <div className="text-center py-4">Loading market data...</div>
            ) : error ? (
              <div className="text-red-500 text-center py-4">{error}</div>
            ) : marketData.length === 0 ? (
              <div className="text-center py-4">No market data available</div>
            ) : (
              <div className="space-y-5">
                {marketData.map((stock) => (
                  <div key={stock.symbol} className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold">{stock.symbol}</p>
                      <p className="text-gray-500 text-sm">{stock.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{stock.price}</p>
                      <p className={`text-sm ${stock.change.startsWith("+") ? "text-green-500" : "text-red-500"}`}>
                        {stock.change}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </main>
      <section ref={keyFeaturesRef} className="pt-24 pb-32 px-12 bg-gray-50">
        <KeyFeatures />
      </section>
      <Footer />
    </div>
  );
};

export default Home;