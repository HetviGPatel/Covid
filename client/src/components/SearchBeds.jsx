import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import '../styles/Searchbeds.css'
// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const SearchBeds = ({
  searchParams,
  handleSearchChange,
  searchAvailableBeds,
  availableBeds,
  prepareBookingForm,
  error,
  loading
}) => {
  const [showComparison, setShowComparison] = useState(false);
  const [comparisonData, setComparisonData] = useState(null);
  const [comparisonLoading, setComparisonLoading] = useState(false);
  const [comparisonError, setComparisonError] = useState('');

  const fetchComparisonData = async (city) => {
    try {
      setComparisonLoading(true);
      setComparisonError('');
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      };

      const response = await axios.get(
        `http://localhost:5000/api/reviews/city-comparison/${city}`,
        config
      );
      
      setComparisonData(response.data.data);
    } catch (err) {
      setComparisonError(err.response?.data?.message || 'Failed to fetch comparison data');
    } finally {
      setComparisonLoading(false);
    }
  };

  const handleShowComparison = () => {
    if (!showComparison && searchParams.location) {
      fetchComparisonData(searchParams.location);
    }
    setShowComparison(!showComparison);
  };

  const chartData = {
    labels: comparisonData?.map(item => item.hospitalName) || [],
    datasets: [
      {
        label: 'Average Rating',
        data: comparisonData?.map(item => item.averageRating) || [],
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1
      },
      {
        label: 'Number of Reviews',
        data: comparisonData?.map(item => item.reviewCount) || [],
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        borderColor: 'rgba(255, 99, 132, 1)',
        borderWidth: 1,
        yAxisID: 'y1'
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: `Hospital Reviews Comparison in ${searchParams.location || ''}`,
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

  return (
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
              required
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
          <div className="form-actions">
            <button type="submit" className="search-btn">
              Search Beds
            </button>
            {availableBeds.length > 0 && (
              <button
                type="button"
                className="comparison-btn"
                onClick={handleShowComparison}
                disabled={!searchParams.location}
              >
                {showComparison ? 'Hide Comparison' : 'Show Reviews Comparison'}
              </button>
            )}
          </div>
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

      {showComparison && (
        <div className="dashboard-section">
          <h2>Hospital Reviews Comparison</h2>
          {comparisonLoading ? (
            <div>Loading comparison data...</div>
          ) : comparisonError ? (
            <div className="error-message">{comparisonError}</div>
          ) : comparisonData?.length ? (
            <div className="comparison-chart">
              <Bar data={chartData} options={chartOptions} />
            </div>
          ) : (
            <div>No review data available for hospitals in {searchParams.location}</div>
          )}
        </div>
      )}
    </>
  );
};

export default SearchBeds;