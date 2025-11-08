const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Bed = require('../models/Bed');
const { check, validationResult } = require('express-validator');
const User = require('../models/User');

// Updated verifyToken middleware
const verifyToken = async (req, res, next) => {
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
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token'
            });
        }

        // Check if user is a hospital
        if (user.role !== 'hospital') {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Hospital role required'
            });
        }

        req.user = user;
        next();
    } catch (err) {
        console.error('Token verification error:', err);
        return res.status(401).json({
            success: false,
            message: 'Invalid token'
        });
    }
};

// Apply verifyToken middleware to all routes
router.use(verifyToken);

// Validation middleware
const validateBedData = [
    check('bedType').notEmpty().withMessage('Bed type is required')
        .isIn(['General', 'ICU', 'Ventilator', 'Oxygen', 'Private']).withMessage('Invalid bed type'),
    check('totalBeds').isInt({ min: 1 }).withMessage('Total beds must be at least 1'),
    check('availableBeds').isInt({ min: 0 }).withMessage('Available beds cannot be negative'),
    check('pricePerDay').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array().map(err => err.msg)
            });
        }

        if (parseInt(req.body.availableBeds) > parseInt(req.body.totalBeds)) {
            return res.status(400).json({
                success: false,
                errors: ['Available beds cannot exceed total beds']
            });
        }
        next();
    }
];

// Add new bed type
router.post('/add', validateBedData, async (req, res) => {
    try {
        const { bedType, totalBeds, availableBeds, pricePerDay } = req.body;

        const newBed = new Bed({
            hospital: req.user.id,
            bedType,
            totalBeds: parseInt(totalBeds),
            availableBeds: parseInt(availableBeds),
            pricePerDay: parseFloat(pricePerDay)
        });

        const bed = await newBed.save();

        res.status(201).json({
            success: true,
            data: bed
        });
    } catch (err) {
        console.error('POST /api/hospital/beds error:', err);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// Get all beds for a hospital
router.get('/list', async (req, res) => {
    try {
        const beds = await Bed.find({ hospital: req.user.id });
        res.json({
            success: true,
            data: beds
        });
    } catch (err) {
        console.error('GET /api/hospital/beds error:', err.message);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// Update bed type
router.put('/:id', validateBedData, async (req, res) => {
    try {
        const bed = await Bed.findById(req.params.id);

        if (!bed) {
            return res.status(404).json({
                success: false,
                message: 'Bed not found'
            });
        }

        // Verify the bed belongs to the requesting hospital
        if (bed.hospital.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        const { bedType, totalBeds, availableBeds, pricePerDay } = req.body;
        bed.bedType = bedType;
        bed.totalBeds = parseInt(totalBeds);
        bed.availableBeds = parseInt(availableBeds);
        bed.pricePerDay = parseFloat(pricePerDay);

        await bed.save();

        res.json({
            success: true,
            data: bed
        });
    } catch (err) {
        console.error('PUT /api/hospital/beds/:id error:', err.message);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// Delete bed type
router.delete('/:id', async (req, res) => {
    try {
        const bed = await Bed.findById(req.params.id);

        if (!bed) {
            return res.status(404).json({
                success: false,
                message: 'Bed not found'
            });
        }

        if (bed.hospital.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        await bed.deleteOne();

        res.json({
            success: true,
            message: 'Bed removed successfully'
        });
    } catch (err) {
        console.error('DELETE /api/hospital/beds/:id error:', err.message);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

module.exports = router;