const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Booking = require('../models/Booking');
const Bed = require('../models/Bed');
const User = require('../models/User');


const { check, validationResult } = require('express-validator');
// Helper function to verify token
const verifyPatientToken = async (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Decoded token:', decoded); // Add this for debug
    const user = await User.findById(decoded.user.id);
    if (!user || user.role !== 'patient') {
  console.log('User not found or role mismatch:', user);
  throw new Error('Invalid user or role');
}
    return user;
  } catch (err) {
    console.error('Token verification failed:', err.message);
    throw new Error('Invalid token');
  }
};
const verifyHospitalToken = async (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.user.id);
    if (!user || user.role !== 'hospital') {
      throw new Error('Invalid user or role');
    }
    return user;
  } catch (err) {
    throw new Error('Invalid token');
  }
};

// Get all bookings for a hospital
router.get('/', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ success: false, message: 'No token provided' });
        }

        const user = await verifyHospitalToken(token);

        const bookings = await Booking.find({ hospital: user.id })
            .populate('patient', 'name email')
            .sort({ createdAt: -1 });

        res.json({ success: true, data: bookings });
    } catch (err) {
        res.status(401).json({ success: false, message: err.message });
    }
});

// Update booking status
router.put('/:id', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ success: false, message: 'No token provided' });
        }

        const user = await verifyHospitalToken(token);

        const { action } = req.body;
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found' });
        }

        if (booking.hospital.toString() !== user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        if (action === 'approve') {
            const bed = await Bed.findOne({
                hospital: user.id,
                bedType: booking.bedType,
                availableBeds: { $gt: 0 }
            });

            if (!bed) {
                return res.status(400).json({
                    success: false,
                    message: 'No available beds of this type'
                });
            }

            booking.status = 'Approved';
            booking.bed = bed._id;
            bed.availableBeds -= 1;
            await bed.save();
        }
        else if (action === 'reject') {
            booking.status = 'Rejected';
        }
        else if (action === 'complete') {
            booking.status = 'Completed';
            if (booking.bed) {
                const bed = await Bed.findById(booking.bed);
                if (bed) {
                    bed.availableBeds += 1;
                    await bed.save();
                }
            }
        }
        else {
            return res.status(400).json({
                success: false,
                message: 'Invalid action'
            });
        }

        await booking.save();
        res.json({ success: true, data: booking });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
});




// patient--------------------------------------------------------------------------------

// Create new booking
router.post('/', [
    check('hospital').isMongoId().withMessage('Invalid hospital ID'),
    check('bedType').notEmpty().withMessage('Bed type is required'),
    check('startDate').isISO8601().withMessage('Invalid start date'),
    check('endDate').isISO8601().withMessage('Invalid end date')
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            errors: errors.array().map(err => err.msg)
        });
    }

    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'No token provided'
            });
        }

        const user = await verifyPatientToken(token);

        const { hospital, bedType, startDate, endDate } = req.body;

        // Validate dates
        if (new Date(startDate) >= new Date(endDate)) {
            return res.status(400).json({
                success: false,
                message: 'End date must be after start date'
            });
        }

        // Check bed availability
        const bed = await Bed.findOne({
            hospital,
            bedType,
            availableBeds: { $gt: 0 }
        });

        if (!bed) {
            return res.status(400).json({
                success: false,
                message: 'No available beds of this type'
            });
        }

        // Calculate duration and total amount
        const durationDays = Math.ceil(
            (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)
        );
        const totalAmount = durationDays * bed.pricePerDay;

        // Create booking
        const newBooking = new Booking({
            patient: user._id,
            hospital,
            bedType,
            bed: bed._id,
            startDate,
            endDate,
            totalAmount,
            status: 'Pending'
        });

        await newBooking.save();

        res.status(201).json({
            success: true,
            data: newBooking
        });
    } catch (err) {
        console.error('POST /api/bookings error:', err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// Get user bookings
// In routes/bookings.js
router.get('/user', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'No token provided'
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.user.id);

        const bookings = await Booking.find({ patient: user._id })
            .populate('hospital', 'name address')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: bookings
        });
    } catch (err) {
        console.error('GET /api/bookings/user error:', err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});
// Cancel booking
router.delete('/:id', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'No token provided'
            });
        }

        const user = await verifyPatientToken(token);

        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        if (booking.patient.toString() !== user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        // Only allow cancellation of pending bookings
        if (booking.status !== 'Pending') {
            return res.status(400).json({
                success: false,
                message: 'Only pending bookings can be cancelled'
            });
        }

        await booking.deleteOne();

        res.json({
            success: true,
            message: 'Booking cancelled successfully'
        });
    } catch (err) {
        console.error('DELETE /api/bookings/:id error:', err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});







// Add this to your bookings.js router
router.get('/weekly-trends', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ success: false, message: 'No token provided' });
        }

        const user = await verifyHospitalToken(token);
        const hospitalId = user._id;

        // Calculate date 6 weeks ago
        const sixWeeksAgo = new Date();
        sixWeeksAgo.setDate(sixWeeksAgo.getDate() - 42); // 6 weeks * 7 days

        const bookings = await Booking.aggregate([
            {
                $match: {
                    hospital: hospitalId,
                    createdAt: { $gte: sixWeeksAgo }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: "$createdAt" },
                        week: { $week: "$createdAt" }
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { "_id.year": 1, "_id.week": 1 }
            },
            {
                $project: {
                    _id: 0,
                    week: {
                        $concat: [
                            { $toString: "$_id.year" },
                            "-W",
                            { $toString: "$_id.week" }
                        ]
                    },
                    count: 1
                }
            }
        ]);

        res.json({
            success: true,
            data: bookings
        });
    } catch (err) {
        console.error('Error fetching weekly booking trends:', err);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching weekly booking trends'
        });
    }
});



module.exports = router;