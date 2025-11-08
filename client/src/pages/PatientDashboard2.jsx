import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';
import Sidebar from '../components/SidebarP';
import SearchBeds from '../components/SearchBeds';
import BookingsList from '../components/BookingsList';
import ReviewsList from '../components/ReviewsList';
import BookingModal from '../components/BookingModal';
import ErrorFallback from '../components/ErrorFallback';
import AiFriend from '../components/AIFriend';
import '../styles/PatientDashboard.css';

const PatientDashboard2 = () => {
    const [hospitals, setHospitals] = useState([]);
    const [availableBeds, setAvailableBeds] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeView, setActiveView] = useState('search');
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
    const [reviews, setReviews] = useState([]);
    const navigate = useNavigate();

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

                const response = await axios.get('http://localhost:5000/api/reviews/my-reviews', config);
                setReviews(response.data?.data || []);
            } catch (err) {
                console.error('Failed to fetch reviews:', err);
                setError(err.response?.data?.message || err.message || 'Failed to fetch reviews');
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

            const response = await axios.get('http://localhost:5000/api/beds/search', config);
            setAvailableBeds(response.data?.data || []);
            setLoading(false);
        } catch (err) {
            setError(err.response?.data?.message || 'Search failed');
            setLoading(false);
        }
    };

    const prepareBookingForm = (hospital, bedType) => {
        setSelectedHospital(hospital);
        setBookingForm({
            hospital: hospital.hospital._id,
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

            const bookingsResponse = await axios.get('http://localhost:5000/api/bookings/user', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            setBookings(bookingsResponse.data?.data || []);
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

    if (loading) {
        return <div className="dashboard-loading">Loading dashboard...</div>;
    }

    return (
        <div className="patient-dashboard-container">
            <Sidebar activeView={activeView} setActiveView={setActiveView} />

            <div className="main-content">
                <header className="dashboard-header">
                    {/* <h1>
                        {activeView === 'search' && 'Find Available Beds'}
                        {activeView === 'bookings' && 'Your Bookings'}
                        {activeView === 'reviews' && 'Patient Reviews'}
                    </h1> */}
                </header>

                {error && <div className="dashboard-error">{error}</div>}

                {activeView === 'search' && (
                    <SearchBeds
                        searchParams={searchParams}
                        handleSearchChange={handleSearchChange}
                        searchAvailableBeds={searchAvailableBeds}
                        availableBeds={availableBeds}
                        prepareBookingForm={prepareBookingForm}
                        error={error}
                        loading={loading}
                    />
                )}

                {activeView === 'bookings' && (
                    <BookingsList
                        bookings={bookings}
                        cancelBooking={cancelBooking}
                    />
                )}

                {activeView === 'reviews' && (
                    <ReviewsList reviews={reviews} />
                )}
            </div>
            {activeView === 'ai-friend' && <AiFriend />}
            <BookingModal
                showBookingForm={showBookingForm}
                selectedHospital={selectedHospital}
                bookingForm={bookingForm}
                handleBookingChange={handleBookingChange}
                submitBooking={submitBooking}
                setShowBookingForm={setShowBookingForm}
            />
        </div>
    );
};

export default function PatientDashboardWithBoundary() {
    return (
        <ErrorBoundary
            FallbackComponent={ErrorFallback}
            onReset={() => window.location.reload()}
        >
            <PatientDashboard2 />
        </ErrorBoundary>
    );
}