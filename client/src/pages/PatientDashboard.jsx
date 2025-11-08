import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';
import { FaHome, FaBed, FaRobot, FaSignOutAlt } from 'react-icons/fa'; // Import icons
import '../styles/PatientDashboard.css';

function ErrorFallback({ error, resetErrorBoundary }) {
    return (
        <div className="error-fallback">
            <h2>Something went wrong</h2>
            <p>{error.message}</p>
            <button onClick={resetErrorBoundary}>Try again</button>
        </div>
    );
}

const PatientDashboard = () => {
    const [hospitals, setHospitals] = useState([]);
    const [availableBeds, setAvailableBeds] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeView, setActiveView] = useState('search'); // 'search' or 'bookings'
    const [searchParams, setSearchParams] = useState({
        bedType: 'General',
        location: '',
        startDate: '',
        endDate: ''
    });
    const [bookingForm, setBookingForm] = useState({
        hospitalId: '',
        bedType: '',
        startDate: '',
        endDate: ''
    });
    const [showBookingForm, setShowBookingForm] = useState(false);
    const [selectedHospital, setSelectedHospital] = useState(null);
    const navigate = useNavigate();
    // Add this state variable
    const [reviews, setReviews] = useState([]);
    // Fetch patient data on component mount
    useEffect(() => {
        const fetchPatientData = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    navigate('/login');
                    return;
                }

                const config = {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                };

                // Fetch patient bookings
                const bookingsResponse = await axios.get('http://localhost:5000/api/bookings/user', config);
                setBookings(bookingsResponse.data?.data || []);

                setLoading(false);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to fetch data');
                setLoading(false);
            }
        };

        fetchPatientData();
    }, [navigate]);


    // Add this useEffect to fetch reviews
    // Update the reviews useEffect in PatientDashboard.jsx
    useEffect(() => {
        const fetchPatientReviews = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    navigate('/login');
                    return;
                }

                const config = {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                };

                // Use the new endpoint that automatically gets reviews for the current patient
                const response = await axios.get('http://localhost:5000/api/reviews/my-reviews', config);
                setReviews(response.data?.data || []);
            } catch (err) {
                console.error('Failed to fetch reviews:', err);
                setError(err.response?.data?.message || err.message || 'Failed to fetch reviews');

                // If unauthorized, redirect to login
                if (err.response?.status === 401) {
                    navigate('/login');
                }
            }
        };

        if (activeView === 'reviews') {
            fetchPatientReviews();
        }
    }, [activeView, navigate]);


    const handleSearchChange = (e) => {
        const { name, value } = e.target;
        setSearchParams(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleBookingChange = (e) => {
        const { name, value } = e.target;
        setBookingForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const searchAvailableBeds = async (e) => {
        e.preventDefault();
        setError('');

        // Validate required fields
        if (!searchParams.location) {
            setError('Please enter a city/location');
            return;
        }

        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                params: {
                    city: searchParams.location,
                    bedType: searchParams.bedType
                }
            };

            // Use the new search endpoint
            const response = await axios.get('http://localhost:5000/api/beds/search', config);

            // Filter beds that have availability for the selected dates
            const bedsWithAvailability = response.data?.data || [];

            // Store the original beds data (optional, if you need it later)
            setAvailableBeds(bedsWithAvailability);

            setLoading(false);
        } catch (err) {
            setError(err.response?.data?.message || 'Search failed');
            setLoading(false);
        }
    };

    const prepareBookingForm = (hospital, bedType) => {
        setSelectedHospital(hospital);
        setBookingForm({
            hospital: hospital.hospital._id,  // use 'hospital' key!
            bedType: bedType,
            startDate: searchParams.startDate,
            endDate: searchParams.endDate
        });

        setShowBookingForm(true);
    };

    const submitBooking = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post('http://localhost:5000/api/bookings', bookingForm, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });


            // Refresh bookings list
            const bookingsResponse = await axios.get('http://localhost:5000/api/bookings/user', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            setBookings(bookingsResponse.data?.data || []);

            // Reset form and close
            setShowBookingForm(false);
            setAvailableBeds([]);
        } catch (err) {
            setError(err.response?.data?.message || 'Booking failed');
        }
    };

    const cancelBooking = async (bookingId) => {
        if (window.confirm('Are you sure you want to cancel this booking?')) {
            try {
                const token = localStorage.getItem('token');
                await axios.delete(`http://localhost:5000/api/bookings/${bookingId}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                // Refresh bookings list
                const bookingsResponse = await axios.get('http://localhost:5000/api/bookings/user', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                setBookings(bookingsResponse.data?.data || []);
            } catch (err) {
                setError(err.response?.data?.message || 'Cancellation failed');
            }
        }
    };


   const ReviewsView = () => (
    <div className="reviews-view">
        <h2>Patient Reviews</h2>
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
    if (loading) {
        return <div className="dashboard-loading">Loading dashboard...</div>;
    }

    return (
        <div className="patient-dashboard-container">
            {/* Sidebar Navigation */}
            <div className="sidebar">
                <div className="sidebar-header">
                    <h2>Patient Portal</h2>
                </div>
                <nav className="sidebar-nav">
                    <ul>
                        <li
                            className={activeView === 'search' ? 'active' : ''}
                            onClick={() => setActiveView('search')}
                        >
                            <FaHome className="nav-icon" />
                            Dashboard
                        </li>
                        <li
                            className={activeView === 'bookings' ? 'active' : ''}
                            onClick={() => setActiveView('bookings')}
                        >
                            <FaBed className="nav-icon" />
                            Your Bookings
                        </li>
                        <li onClick={() => navigate('/ai-friend')}>
                            <FaRobot className="nav-icon" />
                            AI Health Friend
                        </li>
                        <li
                            className={activeView === 'reviews' ? 'active' : ''}
                            onClick={() => setActiveView('reviews')}
                        >
                            Patient Reviews
                        </li>
                    </ul>
                </nav>
                <div className="sidebar-footer">
                    <button
                        className="sidebar-btn logout-btn"
                        onClick={() => {
                            localStorage.removeItem('token');
                            navigate('/');
                        }}
                    >
                        <FaSignOutAlt className="btn-icon" />
                        Logout
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="main-content">
                <header className="dashboard-header">
                    <h1>
                        {activeView === 'search' ? 'Find Available Beds' : 'Your Bookings'}
                    </h1>
                </header>
                {activeView === 'reviews' && <ReviewsView />}
                {error && <div className="dashboard-error">{error}</div>}

                {activeView === 'search' && (
                    <>
                        <div className="dashboard-section">
                            <h2>Search for Available Beds</h2>
                            <form onSubmit={searchAvailableBeds} className="search-form">
                                <div className="form-group">
                                    <label>Bed Type</label>
                                    <select
                                        name="bedType"
                                        value={searchParams.bedType}
                                        onChange={handleSearchChange}
                                        required
                                    >
                                        <option value="General">General</option>
                                        <option value="ICU">ICU</option>
                                        <option value="Ventilator">Ventilator</option>
                                        <option value="Oxygen">Oxygen</option>
                                        <option value="Private">Private</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Location (City)</label>
                                    <input
                                        type="text"
                                        name="location"
                                        value={searchParams.location}
                                        onChange={handleSearchChange}
                                        placeholder="Enter city name"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Start Date</label>
                                    <input
                                        type="date"
                                        name="startDate"
                                        value={searchParams.startDate}
                                        onChange={handleSearchChange}
                                        required
                                        min={new Date().toISOString().split('T')[0]}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>End Date</label>
                                    <input
                                        type="date"
                                        name="endDate"
                                        value={searchParams.endDate}
                                        onChange={handleSearchChange}
                                        required
                                        min={searchParams.startDate || new Date().toISOString().split('T')[0]}
                                    />
                                </div>
                                <button type="submit" className="search-btn">
                                    Search Beds
                                </button>
                            </form>
                        </div>

                        {availableBeds.length > 0 && (
                            <div className="dashboard-section">
                                <h2>Available Beds</h2>
                                <div className="beds-table-container">
                                    <table className="beds-table">
                                        <thead>
                                            <tr>
                                                <th>Hospital</th>
                                                <th>Location</th>
                                                <th>Bed Type</th>
                                                <th>Available</th>
                                                <th>Price/Day</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {availableBeds.map((bed, index) => (
                                                <tr key={index}>
                                                    <td>{bed.hospital.name}</td>
                                                    <td>{bed.hospital.address?.city || 'N/A'}</td>
                                                    <td>{bed.bedType}</td>
                                                    <td>{bed.availableBeds}</td>
                                                    <td>₹{bed.pricePerDay}</td>
                                                    <td>
                                                        <button
                                                            className="book-btn"
                                                            onClick={() => prepareBookingForm(bed, bed.bedType)}
                                                        >
                                                            Book Now
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {showBookingForm && selectedHospital && (
                            <div className="booking-modal">
                                <div className="modal-content">
                                    <h2>Confirm Booking</h2>
                                    <div className="hospital-info">
                                        <h3>{selectedHospital.hospital.name}</h3>
                                        <p>
                                            <strong>Location:</strong> {selectedHospital.hospital.address?.city || 'N/A'},
                                            {selectedHospital.hospital.address?.state || ''}
                                        </p>
                                        <p>
                                            <strong>Bed Type:</strong> {bookingForm.bedType}
                                        </p>
                                    </div>
                                    <form onSubmit={submitBooking} className="booking-form">
                                        <div className="form-group">
                                            <label>Start Date</label>
                                            <input
                                                type="date"
                                                name="startDate"
                                                value={bookingForm.startDate}
                                                onChange={handleBookingChange}
                                                required
                                                min={new Date().toISOString().split('T')[0]}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>End Date</label>
                                            <input
                                                type="date"
                                                name="endDate"
                                                value={bookingForm.endDate}
                                                onChange={handleBookingChange}
                                                required
                                                min={bookingForm.startDate}
                                            />
                                        </div>
                                        <div className="form-actions">
                                            <button type="submit" className="confirm-btn">
                                                Confirm Booking
                                            </button>
                                            <button
                                                type="button"
                                                className="cancel-btn"
                                                onClick={() => setShowBookingForm(false)}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {activeView === 'bookings' && (
                    <div className="dashboard-section">
                        <h2>Your Bookings</h2>
                        {bookings.length > 0 ? (
                            <div className="bookings-table-container">
                                <table className="bookings-table">
                                    <thead>
                                        <tr>
                                            <th>Hospital</th>
                                            <th>Bed Type</th>
                                            <th>Start Date</th>
                                            <th>End Date</th>
                                            <th>Status</th>
                                            <th>Amount</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {bookings.map(booking => (
                                            <tr key={booking._id}>
                                                <td>{booking.hospital?.name || 'Unknown Hospital'}</td>
                                                <td>{booking.bedType}</td>
                                                <td>{new Date(booking.startDate).toLocaleDateString()}</td>
                                                <td>{new Date(booking.endDate).toLocaleDateString()}</td>
                                                <td className={`status-${booking.status.toLowerCase()}`}>
                                                    {booking.status}
                                                </td>
                                                <td>₹{booking.totalAmount || 'N/A'}</td>
                                                <td>
                                                    {booking.status === 'Pending' && (
                                                        <button
                                                            className="cancel-booking-btn"
                                                            onClick={() => cancelBooking(booking._id)}
                                                        >
                                                            Cancel
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="no-bookings">You don't have any bookings yet.</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default function PatientDashboardWithBoundary() {
    return (
        <ErrorBoundary
            FallbackComponent={ErrorFallback}
            onReset={() => window.location.reload()}
        >
            <PatientDashboard />
        </ErrorBoundary>
    );
}