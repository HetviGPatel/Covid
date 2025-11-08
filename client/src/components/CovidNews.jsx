import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../styles/CovidNews.css';

const CovidNews = () => { 
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  
  const newsImages = [
    'https://images.unsplash.com/photo-1584118624012-df056829fbd0?w=400&h=250&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&h=250&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1583324113626-70df0f4deaab?w=400&h=250&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=400&h=250&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=250&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1612277795421-9bc7706a4a34?w=400&h=250&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1504813184591-01572f98c85f?w=400&h=250&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&h=250&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1605289355680-75fb41239154?w=400&h=250&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1576671081837-49000212a370?w=400&h=250&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=400&h=250&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1605289982774-9a6fef564df8?w=400&h=250&fit=crop&auto=format'
  ];

  
  const getNewsImage = (index) => {
    return newsImages[index % newsImages.length];
  };

  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:8000/api/news');
        setNews(response.data);
        setError(null);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch news. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

  // Loading skeleton component
  const LoadingSkeleton = () => (
    <div className="news-grid">
      {[...Array(6)].map((_, idx) => (
        <div key={idx} className="news-card skeleton">
          <div className="skeleton-image"></div>
          <div className="skeleton-content">
            <div className="skeleton-title"></div>
            <div className="skeleton-date"></div>
            <div className="skeleton-link"></div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <section className="covid-news">
      <h2>Latest COVID News</h2>
      
      {loading && <LoadingSkeleton />}
      
      {error && !loading && (
        <div className="error-message">
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="retry-btn">
            Try Again
          </button>
        </div>
      )}
      
      {!loading && !error && news.length === 0 && (
        <div className="no-news">
          <p>No news available at the moment.</p>
        </div>
      )}
      
      {!loading && !error && news.length > 0 && (
        <div className="news-grid">
          {news.map((item, idx) => (
            <div key={idx} className="news-card">
              <div className="news-image">
                <img 
                  src={getNewsImage(idx)} 
                  alt={`COVID news ${idx + 1}`}
                  onError={(e) => {
                    e.target.src = `https://via.placeholder.com/400x250/3498db/ffffff?text=COVID+News+${idx + 1}`;
                  }}
                />
              </div>
              <div className="news-content">
                <h3>{item.title}</h3>
                <p className="news-date">{new Date(item.date).toLocaleString()}</p>
                <a href={item.link} target="_blank" rel="noreferrer">Read more ↗</a>
              </div>
            </div>
          ))}
        </div> 
      )}
    </section>
  );
};

export default CovidNews;