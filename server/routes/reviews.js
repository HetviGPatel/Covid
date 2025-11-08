const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Review = require('../models/Review');
const Booking = require('../models/Booking');
const User = require('../models/User');

// Helper function to verify token
const verifyToken = (req) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return null;

    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        return null;
    }
};


router.post('/', async (req, res) => {
    try {
        const decoded = verifyToken(req);
        if (!decoded) {
            return res.status(401).json({ success: false, message: 'Not authenticated' });
        }

        const { bookingId, hospitalId, patientId, rating, comment } = req.body;

        console.log('Received review submission:', req.body); // Debug log

        // Validate input - more detailed error messages
        if (!bookingId) {
            return res.status(400).json({ success: false, message: 'Booking ID is required' });
        }
        if (!hospitalId) {
            return res.status(400).json({ success: false, message: 'Hospital ID is required' });
        }
        if (!patientId) {
            return res.status(400).json({ success: false, message: 'Patient ID is required' });
        }
        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: 'Rating is required and must be between 1 and 5'
            });
        }

        // Check if user is authorized (hospital admin)
        const user = await User.findById(decoded.user.id);
        if (!user) {
            return res.status(401).json({ success: false, message: 'User not found' });
        }

        if (user._id.toString() !== hospitalId && user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to submit this review'
            });
        }

        // Check if booking exists and is completed
        const booking = await Booking.findById(bookingId);
        if (!booking) {
            return res.status(400).json({
                success: false,
                message: 'Booking not found'
            });
        }
        if (booking.status !== 'Completed') {
            return res.status(400).json({
                success: false,
                message: 'Cannot review incomplete bookings'
            });
        }

        // Check if review already exists for this booking
        const existingReview = await Review.findOne({ booking: bookingId });
        if (existingReview) {
            return res.status(400).json({
                success: false,
                message: 'Review already submitted for this booking'
            });
        }

        // Create new review
        const review = new Review({
            booking: bookingId,
            hospital: hospitalId,
            patient: patientId,
            rating,
            comment: comment || ''
        });

        await review.save();

        // Update booking with review reference
        booking.review = review._id;
        await booking.save();

        res.status(201).json({
            success: true,
            data: review,
            message: 'Review submitted successfully'
        });

    } catch (err) {
        console.error('Error submitting review:', err);
        res.status(500).json({
            success: false,
            message: 'Server error while submitting review',
            error: err.message // Include error details for debugging
        });
    }
});

router.get('/my-reviews', async (req, res) => {
    try {
        const decoded = verifyToken(req);
        if (!decoded) {
            return res.status(401).json({ success: false, message: 'Not authenticated' });
        }

        const user = await User.findById(decoded.user.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Check if user is a patient (or you might want to allow other roles too)
        if (user.role !== 'patient') {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        // Fetch all reviews and populate relevant information
        const reviews = await Review.find({})
            .populate('patient', 'name')  // Include patient name
            .populate('hospital', 'name')
            .populate('booking', 'bedType startDate endDate');

        res.json({
            success: true,
            data: reviews
        });

    } catch (err) {
        console.error('Error fetching all reviews:', err);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching reviews'
        });
    }
});

// Get all reviews for a hospital
router.get('/hospital/:hospitalId', async (req, res) => {
    try {
        const { hospitalId } = req.params;

        const reviews = await Review.find({ hospital: hospitalId })
            .populate('patient', 'name')
            .populate('booking', 'bedType startDate endDate');

        // Calculate average rating
        const averageRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length || 0;

        res.json({
            success: true,
            data: {
                reviews,
                averageRating: averageRating.toFixed(1),
                totalReviews: reviews.length
            }
        });

    } catch (err) {
        console.error('Error fetching reviews:', err);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching reviews'
        });
    }
});

// Get all reviews by a patient
router.get('/patient/:patientId', async (req, res) => {
    try {
        const decoded = verifyToken(req);
        if (!decoded) {
            return res.status(401).json({ success: false, message: 'Not authenticated' });
        }

        const { patientId } = req.params;

        // Check if user is authorized
        const user = await User.findById(decoded.user.id);
        if (user._id.toString() !== patientId && user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const reviews = await Review.find({ patient: patientId })
            .populate('hospital', 'name')
            .populate('booking', 'bedType startDate endDate');

        res.json({
            success: true,
            data: reviews
        });

    } catch (err) {
        console.error('Error fetching patient reviews:', err);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching patient reviews'
        });
    }
});



const mongoose = require('mongoose');
const { Types } = mongoose; // Add this line at the top

// ... (your existing code)

router.get('/weekly-trends', async (req, res) => {
    try {
        const decoded = verifyToken(req);
        if (!decoded) {
            return res.status(401).json({ success: false, message: 'Not authenticated' });
        }

        // Get hospital ID from token or request
        const hospitalId = new Types.ObjectId(decoded.user.id); // Updated this line

        // Calculate date 6 weeks ago
        const sixWeeksAgo = new Date();
        sixWeeksAgo.setDate(sixWeeksAgo.getDate() - 42); // 6 weeks * 7 days

        const reviews = await Review.aggregate([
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
                    averageRating: { $avg: "$rating" },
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
                    averageRating: { $round: ["$averageRating", 2] },
                    count: 1
                }
            }
        ]);

        res.json({
            success: true,
            data: reviews
        });
    } catch (err) {
        console.error('Error fetching weekly trends:', err);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching weekly trends'
        });
    }
});




router.get('/city-comparison/:city', async (req, res) => {
    try {
        const { city } = req.params;
        
        // First get all hospitals in the city
        const hospitals = await User.find({
            role: 'hospital',
            'address.city': new RegExp(city, 'i')
        });

        // Then get review aggregates for these hospitals
        const reviewsAggregate = await Review.aggregate([
            {
                $lookup: {
                    from: 'users',
                    localField: 'hospital',
                    foreignField: '_id',
                    as: 'hospitalData'
                }
            },
            {
                $unwind: '$hospitalData'
            },
            {
                $match: {
                    'hospitalData.address.city': new RegExp(city, 'i')
                }
            },
            {
                $group: {
                    _id: '$hospital',
                    hospitalName: { $first: '$hospitalData.name' },
                    averageRating: { $avg: '$rating' },
                    reviewCount: { $sum: 1 }
                }
            }
        ]);

        // Combine results to include all hospitals, even those without reviews
        const result = hospitals.map(hospital => {
            const reviewData = reviewsAggregate.find(r => r._id.equals(hospital._id));
            return {
                hospitalId: hospital._id,
                hospitalName: hospital.name,
                averageRating: reviewData?.averageRating ? Number(reviewData.averageRating.toFixed(2)) : 0,
                reviewCount: reviewData?.reviewCount || 0
            };
        }).sort((a, b) => b.averageRating - a.averageRating);

        res.json({
            success: true,
            data: result
        });
    } catch (err) {
        console.error('Error fetching city comparison:', err);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching city comparison'
        });
    }
});

module.exports = router;