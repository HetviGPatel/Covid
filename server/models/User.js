
// const mongoose = require('mongoose');

// const UserSchema = new mongoose.Schema({
//     name: { type: String, required: true },

//     email: { type: String, required: true, unique: true },

//     // Password optional because OAuth users may not have it initially
//     password: { type: String },
//     role: {
//         type: String,
//         enum: ['customer', 'patient', 'hospital', 'admin'], // expand as needed
//         required: true
//     },

//     is_oauth_user: { type: Boolean, default: false },  // added to track OAuth signups

//     avatar: { type: String }  // optional user avatar URL, e.g., from Google profile photo
// }, { timestamps: true });

// // Validation: password required if not OAuth user
// UserSchema.pre('validate', function (next) {
//     if (!this.is_oauth_user && !this.password) {
//         this.invalidate('password', 'Password is required for non-OAuth signup');
//     }
//     next();
// });



// models/User.js
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String },
    role: {
        type: String,
        enum: [ 'patient', 'hospital', 'admin'],
        required: true
    },
    is_oauth_user: { type: Boolean, default: false },
    avatar: { type: String },
    address: {
        street: { type: String },
        city: { type: String },
        state: { type: String },
        zipCode: { type: String },
        country: { type: String }
    },
    phone: { type: String },
    description: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
