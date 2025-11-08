import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';
import DashboardView from '../components/DashboardView';
import BedManagementView from '../components/BedManagementView';
import BookingRequestsView from '../components/BookingRequestsView';
import Sidebar from '../components/Sidebar';
import ErrorFallback from '../components/ErrorFallback';
import ReviewModal from '../components/ReviewModal';
import '../styles/HospitalDashboard.css';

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
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [currentBookingForReview, setCurrentBookingForReview] = useState(null);
    const [reviewData, setReviewData] = useState({
        rating: 0,
        comment: ''
    });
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

    const handleReviewSubmit = async () => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            };

            const reviewPayload = {
                bookingId: currentBookingForReview._id,
                hospitalId: currentBookingForReview.hospital._id || currentBookingForReview.hospital,
                patientId: currentBookingForReview.patient._id || currentBookingForReview.patient,
                rating: reviewData.rating,
                comment: reviewData.comment
            };

            await axios.post(
                'http://localhost:5000/api/reviews',
                reviewPayload,
                config
            );

            // Refresh bookings data
            const bookingResponse = await axios.get('http://localhost:5000/api/bookings', config);
            setBookings(bookingResponse.data?.data || []);

            // Close modal and reset
            setShowReviewModal(false);
            setCurrentBookingForReview(null);
            setReviewData({ rating: 0, comment: '' });
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit review');
        }
    };

    const handleBookingAction = async (bookingId, action) => {
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            };

            if (action === 'complete') {
                await axios.put(
                    `http://localhost:5000/api/bookings/${bookingId}`,
                    { action: 'complete' },
                    config
                );

                const booking = bookings.find(b => b._id === bookingId);
                if (booking) {
                    setCurrentBookingForReview(booking);
                    setShowReviewModal(true);
                }

                const bookingResponse = await axios.get('http://localhost:5000/api/bookings', config);
                setBookings(bookingResponse.data?.data || []);
                return;
            }

            await axios.put(
                `http://localhost:5000/api/bookings/${bookingId}`,
                { action },
                config
            );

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
                response = await axios.post(
                    'http://localhost:5000/api/hospital/beds/add',
                    bedData,
                    config
                );
            }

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

    return (
        <div className="hospital-dashboard-container">
            <Sidebar activeView={activeView} setActiveView={setActiveView} />
            
            <div className="main-content">
                <header className="dashboard-header">
                    {/* <h1>{activeView === 'dashboard' ? 'Dashboard' :
                        activeView === 'bed-management' ? 'Bed Management' : 'Booking Requests'}</h1> */}
                </header>

                {error && <div className="dashboard-error">{error}</div>}

                {activeView === 'dashboard' && (
                    <DashboardView 
                        totalBeds={totalBeds}
                        availableBeds={availableBeds}
                        occupiedBeds={occupiedBeds}
                        occupancyRate={occupancyRate}
                    />
                )}
                
                {activeView === 'bed-management' && (
                    <BedManagementView
                        bedTypes={bedTypes}
                        formData={formData}
                        editMode={editMode}
                        handleInputChange={handleInputChange}
                        handleSubmit={handleSubmit}
                        handleEdit={handleEdit}
                        handleDelete={handleDelete}
                        setEditMode={setEditMode}
                        setFormData={setFormData}
                    />
                )}
                
                {activeView === 'booking-requests' && (
                    <BookingRequestsView
                        filteredBookings={filteredBookings}
                        bookings={bookings}
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                        statusFilter={statusFilter}
                        setStatusFilter={setStatusFilter}
                        handleBookingAction={handleBookingAction}
                    />
                )}
            </div>
            
            <ReviewModal
                showReviewModal={showReviewModal}
                currentBookingForReview={currentBookingForReview}
                reviewData={reviewData}
                setReviewData={setReviewData}
                handleReviewSubmit={handleReviewSubmit}
                setShowReviewModal={setShowReviewModal}
            />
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