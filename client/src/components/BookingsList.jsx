import React from 'react';
import '../styles/BookingsList.css';

const BookingsList = ({ bookings, cancelBooking }) => {
    return (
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
    );
};

export default BookingsList;