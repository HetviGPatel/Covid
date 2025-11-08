import React from 'react';
import '../styles/BedManagementView.css';

const BedManagementView = ({
    bedTypes,
    formData,
    editMode,
    handleInputChange,
    handleSubmit,
    handleEdit,
    handleDelete,
    setEditMode,
    setFormData
}) => {
    return (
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
};

export default BedManagementView;