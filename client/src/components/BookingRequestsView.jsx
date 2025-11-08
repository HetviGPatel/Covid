import React from 'react';
import '../styles/BookingRequestsView.css';

const BookingRequestsView = ({
    filteredBookings,
    bookings,
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    handleBookingAction
}) => {
    return (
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
                                                    className="approve-btn-b"
                                                    onClick={() => handleBookingAction(booking._id, 'approve')}
                                                >
                                                    Approve
                                                </button>
                                                <button
                                                    className="reject-btn-b"
                                                    onClick={() => handleBookingAction(booking._id, 'reject')}
                                                >
                                                    Reject
                                                </button>
                                            </>
                                        )}
                                        {booking.status === 'Approved' && (
                                            <button
                                                className="complete-btn-b"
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
};

export default BookingRequestsView;