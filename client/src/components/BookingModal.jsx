import React from 'react';
// import './BookingModal.css';

const BookingModal = ({
    showBookingForm,
    selectedHospital,
    bookingForm,
    handleBookingChange,
    submitBooking,
    setShowBookingForm
}) => {
    if (!showBookingForm) return null;

    return (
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
    );
};

export default BookingModal;