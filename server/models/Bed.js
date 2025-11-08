const mongoose = require('mongoose');

const BedSchema = new mongoose.Schema({
  hospital: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  bedType: {
    type: String,
    required: true,
    enum: ['General', 'ICU', 'Ventilator', 'Oxygen', 'Private']
  },
  totalBeds: {
    type: Number,
    required: true,
    min: 1
  },
  availableBeds: {
    type: Number,
    required: true,
    min: 0,
    validate: {
      validator: function(v) {
        return v <= this.totalBeds;
      },
      message: 'Available beds cannot exceed total beds'
    }
  },
  pricePerDay: {
    type: Number,
    required: true,
    min: 0
  }
}, { timestamps: true });

module.exports = mongoose.model('Bed', BedSchema);