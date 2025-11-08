
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');

const router = express.Router();

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const createToken = (user) => {
    return jwt.sign(
        { 
            user: { 
                id: user.id,
                role: user.role  // Now we're using the passed user object
            } 
        }, 
        process.env.JWT_SECRET, 
        { expiresIn: '5d' }
    );
};

// Email and password signup
router.post('/', async (req, res) => {
    try {
        const { name, email, password, role, address } = req.body;
        // Add this validation in your signup route
        const validRoles = ['admin', 'hospital', 'patient'];
        if (!validRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid role specified'
            });
        }

        // Prevent self-assignment of admin role
        if (role === 'admin' && req.user?.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Only admins can create admin accounts'
            });
        }
        if (!name || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: 'Name, email, password, and role are required'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters'
            });
        }

        // Validate hospital address
        if (role === 'hospital' && (!address || !address.city || !address.state)) {
            return res.status(400).json({
                success: false,
                message: 'City and State are required for hospitals'
            });
        }

        const normalizedEmail = email.toLowerCase();

        let user = await User.findOne({ email: normalizedEmail });
        if (user) {
            return res.status(400).json({
                success: false,
                message: 'User already exists'
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const userFields = {
            name,
            email: normalizedEmail,
            password: hashedPassword,
            is_oauth_user: false,
            role
        };

        if (role === 'hospital') {
            userFields.address = {
                street: address.street || '',
                city: address.city,
                state: address.state,
                country: address.country || 'India',
                zipCode: address.zipCode || ''
            };
        }

        user = new User(userFields);
        await user.save();

        const token = createToken(user);

        res.status(201).json({
            success: true,
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                address: user.address
            }
        });

    } catch (err) {
        console.error('Signup error:', err);
        res.status(500).json({
            success: false,
            message: 'Server error during signup'
        });
    }
});

// Email and password login
router.post('/login', async (req, res) => {
    try {
        let { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password required'
            });
        }

        const normalizedEmail = email.toLowerCase();

        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        if (user.is_oauth_user && (!user.password || user.password.length === 0)) {
            return res.status(400).json({
                success: false,
                message: 'Please login using Google sign-in'
            });
        }

        const isMatch = await bcrypt.compare(password, user.password || '');
        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        const token = createToken(user);

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                address: user.address
            }
        });

    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({
            success: false,
            message: 'Server error during login'
        });
    }
});

// Google OAuth login/signup
router.post('/auth/google', async (req, res) => {
    try {
        const { credential, role, address } = req.body;

        if (!credential) {
            return res.status(400).json({
                success: false,
                message: 'No Google token provided'
            });
        }

        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();
        const { email, name, picture } = payload;

        const normalizedEmail = email.toLowerCase();

        let user = await User.findOne({ email: normalizedEmail });

        if (!user) {
            const userFields = {
                name,
                email: normalizedEmail,
                password: '',
                is_oauth_user: true,
                avatar: picture || null,
                role: role || 'patient'
            };

            if (role === 'hospital') {
                if (!address || !address.city || !address.state) {
                    return res.status(400).json({
                        success: false,
                        message: 'City and State are required for hospitals'
                    });
                }
                userFields.address = {
                    street: address.street || '',
                    city: address.city,
                    state: address.state,
                    country: address.country || 'India',
                    zipCode: address.zipCode || ''
                };
            }

            user = new User(userFields);
            await user.save();
        }

        const token = createToken(user);

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                address: user.address
            }
        });

    } catch (err) {
        console.error('Google Auth Error:', err);
        res.status(400).json({
            success: false,
            message: 'Google authentication failed'
        });
    }
});
// Add this to your user.js routes
// Enhance the validate endpoint to return user info
router.get('/validate', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ success: false });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.user.id).select('-password');

        if (!user) {
            return res.status(401).json({ success: false });
        }

        res.json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                address: user.address
            }
        });
    } catch (err) {
        res.status(401).json({ success: false });
    }
});

module.exports = router;