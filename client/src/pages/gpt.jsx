// Add this state variable
const [reviews, setReviews] = useState([]);

// Add this useEffect to fetch reviews
useEffect(() => {
  const fetchReviews = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      };

      const response = await axios.get('http://localhost:5000/api/reviews/hospital', config);
      setReviews(response.data?.data || []);
    } catch (err) {
      console.error('Failed to fetch reviews:', err);
    }
  };

  if (activeView === 'reviews') {
    fetchReviews();
  }
}, [activeView]);

// Add this new view component
const ReviewsView = () => (
  <div className="reviews-view">
    <h2>Patient Reviews</h2>
    {reviews.length > 0 ? (
      <div className="reviews-container">
        {reviews.map(review => (
          <div key={review._id} className="review-card">
            <div className="review-header">
              <h3>{review.patient?.name || 'Anonymous'}</h3>
              <div className="review-rating">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className={i < review.rating ? 'filled' : ''}>★</span>
                ))}
              </div>
            </div>
            <p className="review-date">
              {new Date(review.createdAt).toLocaleDateString()}
            </p>
            {review.comment && (
              <p className="review-comment">"{review.comment}"</p>
            )}
          </div>
        ))}
      </div>
    ) : (
      <p className="no-reviews">No reviews yet.</p>
    )}
  </div>
);

// Add 'reviews' to the activeView options in the sidebar nav
// Update the sidebar navigation to include the Reviews link
<li
  className={activeView === 'reviews' ? 'active' : ''}
  onClick={() => setActiveView('reviews')}
>
  Patient Reviews
</li>

// Add the ReviewsView to the main content render
{activeView === 'reviews' && <ReviewsView />}