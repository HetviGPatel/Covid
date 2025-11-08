import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/SignupModal.css';

const SignupModal = ({ onClose, onSignupSuccess, showLogin }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState('patient');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Hospital-specific fields
    const [address, setAddress] = useState({
        street: '',
        city: '',
        state: '',
        country: 'India',
        zipCode: ''
    });

    // Google Identity script load
    useEffect(() => {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        document.body.appendChild(script);

        script.onload = () => {
            if (window.google) {
                google.accounts.id.initialize({
                    client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
                    callback: handleGoogleResponse
                });

                google.accounts.id.renderButton(
                    document.getElementById('googleSignUpBtn'),
                    { theme: 'outline', size: 'large', width: '100%' }
                );
            }
        };

        return () => {
            document.body.removeChild(script);
        };
    }, []);

    const handleAddressChange = (e) => {
        const { name, value } = e.target;
        setAddress(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleGoogleResponse = async (response) => {
        try {
            const userData = {
                credential: response.credential,
                role
            };

            if (role === 'hospital') {
                userData.address = address;
            }

            const { data } = await axios.post('http://localhost:5000/api/users/auth/google', userData);

            if (data.success) {
                onSignupSuccess(data);
                onClose(); // ✅ Close modal after successful signup
            } else {
                setError(data.message || 'Google signup failed');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Google signup failed');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (role === 'hospital' && (!address.city || !address.state)) {
            setError('City and State are required for hospitals');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const userData = {
                name: name.trim(),
                email: email.trim().toLowerCase(),
                password,
                role
            };

            if (role === 'hospital') {
                userData.address = address;
            }

            const { data } = await axios.post('http://localhost:5000/api/users', userData);

            if (data.success) {
                onSignupSuccess(data);
                onClose(); // ✅ Close modal after success
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Signup failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="signup-modal-overlay" onClick={onClose}>
            <div className="signup-modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="signup-close-btn" onClick={onClose}>×</button>

                {error && <div className="signup-error">{error}</div>}

                <h2 className="signup-title">Sign Up</h2>

                <div id="googleSignUpBtn" style={{ marginBottom: '1rem' }}></div>
                <p className="or-divider">or</p>

                <form className="signup-form" onSubmit={handleSubmit}>
                    <div className="signup-field-group">
                        <div className="signup-field">
                            <label className="signup-label">Name</label>
                            <input className="signup-input" type="text" value={name} onChange={e => setName(e.target.value)} required />
                        </div>
                        <div className="signup-field">
                            <label className="signup-label">Email</label>
                            <input className="signup-input" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                        </div>
                    </div>

                    <div className="signup-field-group">
                        <div className="signup-field">
                            <label className="signup-label">Password</label>
                            <input className="signup-input" type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength="6" />
                        </div>
                        <div className="signup-field">
                            <label className="signup-label">Confirm Password</label>
                            <input className="signup-input" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required />
                        </div>
                    </div>

                    <div className="signup-field-full">
                        <label className="signup-label">Select Role</label>
                        <select className="signup-input" value={role} onChange={(e) => setRole(e.target.value)} required>
                            <option value="patient">Patient</option>
                            <option value="hospital">Hospital</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>

                    {role === 'hospital' && (
                        <div className="hospital-fields">
                            <h4 className="hospital-fields-title">Hospital Information</h4>
                            <div className="signup-field-group">
                                <div className="signup-field">
                                    <label className="signup-label">City*</label>
                                    <input className="signup-input" type="text" name="city" value={address.city} onChange={handleAddressChange} required />
                                </div>
                                <div className="signup-field">
                                    <label className="signup-label">State*</label>
                                    <input className="signup-input" type="text" name="state" value={address.state} onChange={handleAddressChange} required />
                                </div>
                            </div>
                            <div className="signup-field-group">
                                <div className="signup-field">
                                    <label className="signup-label">Street Address</label>
                                    <input className="signup-input" type="text" name="street" value={address.street} onChange={handleAddressChange} />
                                </div>
                                <div className="signup-field">
                                    <label className="signup-label">Zip Code</label>
                                    <input className="signup-input" type="text" name="zipCode" value={address.zipCode} onChange={handleAddressChange} />
                                </div>
                            </div>
                        </div>
                    )}

                    <button className={`signup-btn ${loading ? 'loading' : ''}`} disabled={loading}>
                        {loading ? 'Signing up...' : 'Sign Up'}
                    </button>
                </form>

                <div className="signup-login-link">
                    Already have an account? <span onClick={showLogin}>Login</span>
                </div>
            </div>
        </div>
    );
};

export default SignupModal;
