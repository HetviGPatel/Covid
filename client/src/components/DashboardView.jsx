import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import axios from 'axios';
import '../styles/DashboardView.css';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const DashboardView = ({ totalBeds, availableBeds, occupiedBeds, occupancyRate }) => {
  const [reviewData, setReviewData] = useState(null);
  const [bookingData, setBookingData] = useState(null);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const config = {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        };

        // Fetch both review and booking data in parallel
        const [reviewsResponse, bookingsResponse] = await Promise.all([
          axios.get('http://localhost:5000/api/reviews/weekly-trends', config),
          axios.get('http://localhost:5000/api/bookings/weekly-trends', config)
        ]);

        setReviewData(reviewsResponse.data.data);
        setBookingData(bookingsResponse.data.data);
        setLoadingReviews(false);
        setLoadingBookings(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch data');
        setLoadingReviews(false);
        setLoadingBookings(false);
      }
    };

    fetchData();
  }, []);

  // Prepare review chart data
  const reviewChartData = {
    labels: reviewData?.map(item => item.week) || [],
    datasets: [
      {
        label: 'Average Rating',
        data: reviewData?.map(item => item.averageRating) || [],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.1,
        fill: true
      },
      {
        label: 'Number of Reviews',
        data: reviewData?.map(item => item.count) || [],
        borderColor: 'rgb(53, 162, 235)',
        backgroundColor: 'rgba(53, 162, 235, 0.5)',
        yAxisID: 'y1',
      }
    ]
  };

  // Prepare booking chart data
  const bookingChartData = {
    labels: bookingData?.map(item => item.week) || [],
    datasets: [
      {
        label: 'Number of Bookings',
        data: bookingData?.map(item => item.count) || [],
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        tension: 0.1,
        fill: true
      }
    ]
  };

  const reviewOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Weekly Review Trends',
      },
    },
    scales: {
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        min: 0,
        max: 5,
        title: {
          display: true,
          text: 'Average Rating'
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        min: 0,
        title: {
          display: true,
          text: 'Number of Reviews'
        },
        grid: {
          drawOnChartArea: false,
        },
      },
    },
  };

  const bookingOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Weekly Booking Trends',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Number of Bookings'
        }
      }
    }
  };

  return (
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

      <div className="dashboard-chart">
        <h3>Review Trends</h3>
        {loadingReviews ? (
          <p>Loading review data...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : (
          <div className="chart-container">
            <Line data={reviewChartData} options={reviewOptions} />
          </div>
        )}
      </div>

      <div className="dashboard-chart">
        <h3>Booking Trends</h3>
        {loadingBookings ? (
          <p>Loading booking data...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : (
          <div className="chart-container">
            <Line data={bookingChartData} options={bookingOptions} />
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardView;