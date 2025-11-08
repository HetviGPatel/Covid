// const express = require('express');
// const router = express.Router();
// const Bed = require('../models/Bed');
// const User = require('../models/User');

// // Public route to search available beds by type, location, date range (simplified)
// router.get('/available', async (req, res) => {
//   try {
//     const { bedType, location } = req.query;

//     let hospitalFilter = { role: 'hospital' };
//     if (location) {
//       hospitalFilter['address.city'] = location;
//     }
//     const hospitals = await User.find(hospitalFilter).select('_id name address');
//     const hospitalIds = hospitals.map(h => h._id);

//     // Build query object for Bed
//     const bedQuery = {
//       hospital: { $in: hospitalIds },
//       availableBeds: { $gt: 0 },
//       ...(bedType ? { bedType } : {})  // Apply bedType filter only if specified
//     };

//     const beds = await Bed.find(bedQuery).populate('hospital', 'name address');

//     res.json({ success: true, data: beds });
//   } catch (err) {
//     console.error('GET /api/beds/available error:', err);
//     res.status(500).json({ success: false, message: 'Server error' });
//   }
// });




// module.exports = router;







const express = require('express');
const router = express.Router();
const Bed = require('../models/Bed');
const User = require('../models/User');

// @route   GET /api/beds/search
// @desc    Search beds by city and bed type
// @access  Public
router.get('/search', async (req, res) => {
  try {
    const { city, bedType } = req.query;

    // Validate input
    if (!city || !bedType) {
      return res.status(400).json({ 
        success: false,
        message: 'Both city and bedType parameters are required' 
      });
    }

    // Find hospitals in the specified city first
    const hospitalsInCity = await User.find({
      role: 'hospital',
      'address.city': new RegExp(city, 'i') // Case-insensitive search
    }).select('_id');

    if (!hospitalsInCity.length) {
      return res.status(404).json({ 
        success: false,
        message: 'No hospitals found in the specified city' 
      });
    }

    // Find beds matching both hospital IDs and bed type
    const beds = await Bed.find({
      hospital: { $in: hospitalsInCity.map(h => h._id) },
      bedType: bedType,
      availableBeds: { $gt: 0 } // Only show beds with availability
    })
    .populate('hospital', 'name address phone description avatar')
    .select('-createdAt -updatedAt -__v');

    if (!beds.length) {
      return res.status(404).json({ 
        success: false,
        message: `No ${bedType} beds available in ${city}` 
      });
    }

    res.json({
      success: true,
      count: beds.length,
      data: beds
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
});

module.exports = router;