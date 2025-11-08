import React from 'react';
// import './ReviewModal.css';

const ReviewModal = ({
    showReviewModal,
    currentBookingForReview,
    reviewData,
    setReviewData,
    handleReviewSubmit,
    setShowReviewModal
}) => {
    if (!showReviewModal) return null;

    return (
        <div className="review-modal">
            <div className="modal-content">
                <h2>Patient Review</h2>
                <p>Please ask the patient to rate their experience with {currentBookingForReview.patient?.name || 'the patient'}.</p>

                <div className="rating-section">
                    <label>Rating:</label>
                    <div className="star-rating">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <span
                                key={star}
                                className={`star ${star <= reviewData.rating ? 'filled' : ''}`}
                                onClick={() => setReviewData({ ...reviewData, rating: star })}
                            >
                                ★
                            </span>
                        ))}
                    </div>
                </div>

                <div className="form-group">
                    <label>Comments:</label>
                    <textarea
                        value={reviewData.comment}
                        onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                        placeholder="Optional comments about the stay..."
                    />
                </div>

                <div className="modal-actions">
                    <button
                        className="submit-btn"
                        onClick={handleReviewSubmit}
                        disabled={reviewData.rating === 0}
                    >
                        Submit Review
                    </button>
                    <button
                        className="cancel-btn"
                        onClick={() => {
                            setShowReviewModal(false);
                            setReviewData({ rating: 0, comment: '' });
                        }}
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ReviewModal;