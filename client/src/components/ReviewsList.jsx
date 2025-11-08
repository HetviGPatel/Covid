import React from 'react';
import { FaMapMarkerAlt, FaBed } from 'react-icons/fa';
import '../styles/ReviewsList.css';

const ReviewsList = ({ reviews }) => {
    return (
        <div className="reviews-view">
            <h2 >Patient Reviews</h2>
            {reviews.length > 0 ? (
                <div className="reviews-container">
                    {reviews.map(review => (
                        <div key={review._id} className="review-card">
                            <div className="review-header">
                                <div className="reviewer-info">
                                    {review.patient?.profilePicture && (
                                        <img 
                                            src={review.patient.profilePicture} 
                                            alt={review.patient.name} 
                                            className="reviewer-avatar"
                                        />
                                    )}
                                    <div>
                                        <h3>{review.patient?.name || 'Anonymous'}</h3>
                                        <p className="review-for">
                                            Review for <strong>{review.hospital?.name || 'Unknown Hospital'}</strong>
                                        </p>
                                    </div>
                                </div>
                                <div className="review-rating">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                        <span key={i} className={i < review.rating ? 'filled' : ''}>★</span>
                                    ))}
                                </div>
                            </div>
                            <p className="review-date">
                                {new Date(review.createdAt).toLocaleDateString()}
                            </p>
                            {review.hospital?.address && (
                                <p className="hospital-location">
                                    <FaMapMarkerAlt /> {review.hospital.address.city}, {review.hospital.address.state}
                                </p>
                            )}
                            {review.comment && (
                                <p className="review-comment">"{review.comment}"</p>
                            )}
                            {review.booking && (
                                <div className="booking-details">
                                    <p>
                                        <FaBed /> Booked {review.booking.bedType} bed
                                        {review.booking.startDate && (
                                            <span> from {new Date(review.booking.startDate).toLocaleDateString()}</span>
                                        )}
                                    </p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <p className="no-reviews">No reviews yet.</p>
            )}
        </div>
    );
};

export default ReviewsList;