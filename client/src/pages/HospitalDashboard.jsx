import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';
import { FaHome, FaSignOutAlt } from 'react-icons/fa';
import '../styles/HospitalDashboard.css';

function ErrorFallback({ error, resetErrorBoundary }) {
    return (
        <div className="error-fallback">
            <h2>Something went wrong</h2>
            <p>{error.message}</p>
            <button onClick={resetErrorBoundary}>Try again</button>
        </div>
    );
}

const HospitalDashboard = () => {
    const [bedTypes, setBedTypes] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        bedType: '',
        totalBeds: '',
        availableBeds: '',
        pricePerDay: ''
    });
    const [editMode, setEditMode] = useState(false);
    const [currentBedId, setCurrentBedId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [activeView, setActiveView] = useState('dashboard');
    const navigate = useNavigate();

    // Fetch hospital data on component mount
    useEffect(() => {
        const fetchHospitalData = async () => {
            try {
                const isValid = await validateToken();
                if (!isValid) return;

                const token = localStorage.getItem('token');
                const config = {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                };

                // Fetch bed types
                const bedResponse = await axios.get('http://localhost:5000/api/hospital/beds/list', config);
                setBedTypes(bedResponse.data?.data || []);

                // Fetch bookings
                const bookingResponse = await axios.get('http://localhost:5000/api/bookings', config);
                setBookings(bookingResponse.data?.data || []);

                setLoading(false);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to fetch data');
                setLoading(false);
            }
        };
        fetchHospitalData();
    }, [navigate]);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [currentBookingForReview, setCurrentBookingForReview] = useState(null);
    const [reviewData, setReviewData] = useState({
        rating: 0,
        comment: ''
    });

    // Add this function to handle review submission
    const handleReviewSubmit = async () => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            };

            // Make sure we're sending the correct data structure
            const reviewPayload = {
                bookingId: currentBookingForReview._id,
                hospitalId: currentBookingForReview.hospital._id || currentBookingForReview.hospital, // handle both object and ID
                patientId: currentBookingForReview.patient._id || currentBookingForReview.patient, // handle both object and ID
                rating: reviewData.rating,
                comment: reviewData.comment
            };

            console.log('Submitting review:', reviewPayload); // Debug log

            const response = await axios.post(
                'http://localhost:5000/api/reviews',
                reviewPayload,
                config
            );

            console.log('Review submission response:', response.data); // Debug log

            // Refresh bookings data
            const bookingResponse = await axios.get('http://localhost:5000/api/bookings', config);
            setBookings(bookingResponse.data?.data || []);

            // Close modal and reset
            setShowReviewModal(false);
            setCurrentBookingForReview(null);
            setReviewData({ rating: 0, comment: '' });

            // Clear any previous errors
            setError('');
        } catch (err) {
            console.error('Error submitting review:', err.response?.data || err.message);
            setError(err.response?.data?.message || 'Failed to submit review');
        }
    };

    // Modify the handleBookingAction function to handle the review modal
    const handleBookingAction = async (bookingId, action) => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            };

            if (action === 'complete') {
                // First mark the booking as completed
                await axios.put(
                    `http://localhost:5000/api/bookings/${bookingId}`,
                    { action: 'complete' },  // Make sure this matches your backend expectation
                    config
                );

                // Then find the booking to show in review modal
                const booking = bookings.find(b => b._id === bookingId);
                if (booking) {
                    setCurrentBookingForReview(booking);
                    setShowReviewModal(true);
                }

                // Refresh bookings data
                const bookingResponse = await axios.get('http://localhost:5000/api/bookings', config);
                setBookings(bookingResponse.data?.data || []);

                return;
            }

            // Existing action handling for approve/reject
            await axios.put(
                `http://localhost:5000/api/bookings/${bookingId}`,
                { action },
                config
            );

            // Refresh both bookings and bed types data
            const [bookingsResponse, bedsResponse] = await Promise.all([
                axios.get('http://localhost:5000/api/bookings', config),
                axios.get('http://localhost:5000/api/hospital/beds/list', config)
            ]);

            setBookings(bookingsResponse.data?.data || []);
            setBedTypes(bedsResponse.data?.data || []);

        } catch (err) {
            setError(err.response?.data?.message || 'Action failed');
        }
    };

    
    // Filter bookings based on search criteria
    const filteredBookings = bookings.filter(booking => {
        const matchesSearch = booking.patient?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            booking.bedType.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || booking.status.toLowerCase() === statusFilter.toLowerCase();
        return matchesSearch && matchesStatus;
    });

    // Calculate summary statistics
    const totalBeds = bedTypes.reduce((sum, bed) => sum + parseInt(bed.totalBeds || 0), 0);
    const availableBeds = bedTypes.reduce((sum, bed) => sum + parseInt(bed.availableBeds || 0), 0);
    const occupiedBeds = totalBeds - availableBeds;
    const occupancyRate = totalBeds > 0 ? ((occupiedBeds / totalBeds) * 100).toFixed(1) : 0;

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Client-side validation
        if (!formData.bedType || !formData.totalBeds || !formData.availableBeds || !formData.pricePerDay) {
            setError('Please fill all fields');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            };

            const bedData = {
                bedType: formData.bedType,
                totalBeds: Number(formData.totalBeds),
                availableBeds: Number(formData.availableBeds),
                pricePerDay: Number(formData.pricePerDay)
            };

            let response;
            if (editMode) {
                response = await axios.put(
                    `http://localhost:5000/api/hospital/beds/${currentBedId}`,
                    bedData,
                    config
                );
            } else {
                // Updated endpoint for adding beds
                response = await axios.post(
                    'http://localhost:5000/api/hospital/beds/add',
                    bedData,
                    config
                );
            }

            // Refresh and reset form - using updated endpoint
            const bedsResponse = await axios.get('http://localhost:5000/api/hospital/beds/list', config);
            setBedTypes(bedsResponse.data?.data || []);
            setFormData({
                bedType: '',
                totalBeds: '',
                availableBeds: '',
                pricePerDay: ''
            });
            setEditMode(false);
            setCurrentBedId(null);
        } catch (err) {
            console.error('Error during submission:', err);
            console.error('Error response:', err.response);

            if (err.response?.data?.errors) {
                setError(err.response.data.errors.join(', '));
            } else {
                setError(err.response?.data?.message || 'Operation failed');
            }
        }
    };

    const validateToken = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return false;
        }

        try {
            const response = await axios.get('http://localhost:5000/api/users/validate', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            return response.data.success;
        } catch (err) {
            localStorage.removeItem('token');
            navigate('/login');
            return false;
        }
    };





    const handleEdit = (bed) => {
        setFormData({
            bedType: bed.bedType,
            totalBeds: bed.totalBeds.toString(),
            availableBeds: bed.availableBeds.toString(),
            pricePerDay: bed.pricePerDay.toString()
        });

        setEditMode(true);
        setCurrentBedId(bed._id);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this bed type?')) {
            try {
                const token = localStorage.getItem('token');
                await axios.delete(`http://localhost:5000/api/hospital/beds/${id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                // Refresh data - using updated endpoint
                const response = await axios.get('http://localhost:5000/api/hospital/beds/list', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                setBedTypes(response.data?.data || []);
            } catch (err) {
                setError(err.response?.data?.message || 'Delete failed');
            }
        }
    };

    if (loading) {
        return <div className="dashboard-loading">Loading dashboard...</div>;
    }

    // Dashboard View Component
    const DashboardView = () => (
        <div className="dashboard-view">
            <h2>Hospital Overview</h2>
            <div className="dashboard-summary">
                <div className="summary-card">
                    <h3>Total Beds</h3>
                    <p>{totalBeds}</p>
                </div>
                <div className="summary-card">
                    <h3>Available Beds</h3>
                    <p>{availableBeds}</p>
                </div>
                <div className="summary-card">
                    <h3>Occupied Beds</h3>
                    <p>{occupiedBeds}</p>
                </div>
                <div className="summary-card">
                    <h3>Occupancy Rate</h3>
                    <p>{occupancyRate}%</p>
                </div>
            </div>
        </div>
    );

    // Bed Management View Component
    const BedManagementView = () => (
        <div className="bed-management-view">
            <h2>Bed Management</h2>
            <div className="dashboard-section">
                <h3>{editMode ? 'Edit Bed Type' : 'Add New Bed Type'}</h3>
                <form onSubmit={handleSubmit} className="bed-form">
                    <div className="form-group">
                        <label>Bed Type</label>
                        <select
                            name="bedType"
                            value={formData.bedType}
                            onChange={handleInputChange}
                            required
                        >
                            <option value="">Select Bed Type</option>
                            <option value="General">General</option>
                            <option value="ICU">ICU</option>
                            <option value="Ventilator">Ventilator</option>
                            <option value="Oxygen">Oxygen</option>
                            <option value="Private">Private</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Total Beds</label>
                        <input
                            type="number"
                            name="totalBeds"
                            value={formData.totalBeds}
                            onChange={handleInputChange}
                            min="0"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Available Beds</label>
                        <input
                            type="number"
                            name="availableBeds"
                            value={formData.availableBeds}
                            onChange={handleInputChange}
                            min="0"
                            max={formData.totalBeds || ''}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Price Per Day (₹)</label>
                        <input
                            type="number"
                            name="pricePerDay"
                            value={formData.pricePerDay}
                            onChange={handleInputChange}
                            min="0"
                            required
                        />
                    </div>
                    <button type="submit" className="submit-btn">
                        {editMode ? 'Update Bed' : 'Add Bed'}
                    </button>
                    {editMode && (
                        <button
                            type="button"
                            className="cancel-btn"
                            onClick={() => {
                                setEditMode(false);
                                setFormData({
                                    bedType: '',
                                    totalBeds: '',
                                    availableBeds: '',
                                    pricePerDay: ''
                                });
                            }}
                        >
                            Cancel
                        </button>
                    )}
                </form>
            </div>
            <div className="dashboard-section">
                <h3>Bed Inventory</h3>
                <div className="bed-table-container">
                    <table className="bed-table">
                        <thead>
                            <tr>
                                <th>Bed Type</th>
                                <th>Total Beds</th>
                                <th>Available</th>
                                <th>Occupied</th>
                                <th>Price/Day</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bedTypes.length > 0 ? (
                                bedTypes.map(bed => (
                                    <tr key={bed._id}>
                                        <td>{bed.bedType}</td>
                                        <td>{bed.totalBeds}</td>
                                        <td>{bed.availableBeds}</td>
                                        <td>{bed.totalBeds - bed.availableBeds}</td>
                                        <td>₹{bed.pricePerDay}</td>
                                        <td>
                                            <button
                                                className="edit-btn"
                                                onClick={() => handleEdit(bed)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                className="delete-btn"
                                                onClick={() => handleDelete(bed._id)}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="no-data">No bed types added yet</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

    // Booking Requests View Component
    const BookingRequestsView = () => (
        <div className="booking-requests-view">
            <h2>Booking Requests</h2>
            <div className="booking-filters">
                <div className="search-filter">
                    <input
                        type="text"
                        placeholder="Search by patient name or bed type..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="status-filter">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="all">All Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>
            </div>
            <div className="booking-table-container">
                <table className="booking-table">
                    <thead>
                        <tr>
                            <th>Patient Name</th>
                            <th>Bed Type</th>
                            <th>Start Date</th>
                            <th>End Date</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredBookings.length > 0 ? (
                            filteredBookings.map(booking => (
                                <tr key={booking._id}>
                                    <td>{booking.patient?.name || 'Unknown'}</td>
                                    <td>{booking.bedType}</td>
                                    <td>{new Date(booking.startDate).toLocaleDateString()}</td>
                                    <td>{new Date(booking.endDate).toLocaleDateString()}</td>
                                    <td className={`status-${booking.status.toLowerCase()}`}>
                                        {booking.status}
                                    </td>
                                    <td>
                                        {booking.status === 'Pending' && (
                                            <>
                                                <button
                                                    className="approve-btn"
                                                    onClick={() => handleBookingAction(booking._id, 'approve')}
                                                >
                                                    Approve
                                                </button>
                                                <button
                                                    className="reject-btn"
                                                    onClick={() => handleBookingAction(booking._id, 'reject')}
                                                >
                                                    Reject
                                                </button>
                                            </>
                                        )}
                                        {booking.status === 'Approved' && (
                                            <button
                                                className="complete-btn"
                                                onClick={() => handleBookingAction(booking._id, 'complete')}
                                            >
                                                Mark as Completed
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="no-data">
                                    {bookings.length === 0 ? 'No booking requests yet' : 'No matching bookings found'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );

    return (
        <div className="hospital-dashboard-container">
            {/* Sidebar Navigation */}
            <div className="sidebar">
                <div className="sidebar-header">
                    <h2>Hospital Admin</h2>
                </div>
                <nav className="sidebar-nav">
                    <ul>
                        <li
                            className={activeView === 'dashboard' ? 'active' : ''}
                            onClick={() => setActiveView('dashboard')}
                        >
                            Dashboard
                        </li>
                        <li
                            className={activeView === 'bed-management' ? 'active' : ''}
                            onClick={() => setActiveView('bed-management')}
                        >
                            Bed Management
                        </li>
                        <li
                            className={activeView === 'booking-requests' ? 'active' : ''}
                            onClick={() => setActiveView('booking-requests')}
                        >
                            Booking Requests
                        </li>
                    </ul>
                </nav>
                <div className="sidebar-footer">
                    <button
                        className="sidebar-btn back-btn"
                        onClick={() => navigate('/')} // Navigate to home page
                    >
                        <FaHome className="btn-icon" />
                        Back to Home
                    </button>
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
                    <h1>{activeView === 'dashboard' ? 'Dashboard' :
                        activeView === 'bed-management' ? 'Bed Management' : 'Booking Requests'}</h1>
                </header>

                {error && <div className="dashboard-error">{error}</div>}

                {/* Render the appropriate view based on activeView state */}
                {activeView === 'dashboard' && <DashboardView />}
                {activeView === 'bed-management' && <BedManagementView />}
                {activeView === 'booking-requests' && <BookingRequestsView />}
            </div>
            {showReviewModal && currentBookingForReview && (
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
            )}
        </div>
    );
};

export default function HospitalDashboardWithBoundary() {
    return (
        <ErrorBoundary
            FallbackComponent={ErrorFallback}
            onReset={() => window.location.reload()}
        >
            <HospitalDashboard />
        </ErrorBoundary>
    );
}

