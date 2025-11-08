const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Bed = require('../models/Bed');

// Get all hospitals with their bed availability
router.get('/', async (req, res) => {
    try {
        // Find all users with role 'hospital' and populate their beds
        const hospitals = await User.find({ role: 'hospital' })
            .select('name email address phone avatar')
            .lean();

        // Get bed availability for each hospital
        const hospitalsWithBeds = await Promise.all(hospitals.map(async (hospital) => {
            const beds = await Bed.find({ hospital: hospital._id });
            const bedSummary = beds.reduce((acc, bed) => {
                acc[bed.bedType] = {
                    available: bed.availableBeds,
                    total: bed.totalBeds,
                    price: bed.pricePerDay
                };
                return acc;
            }, {});

            return {
                ...hospital,
                beds: bedSummary
            };
        }));

        res.json({
            success: true,
            data: hospitalsWithBeds
        });
    } catch (err) {
        console.error('GET /api/hospitals error:', err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

module.exports = router;