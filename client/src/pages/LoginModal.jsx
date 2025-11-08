import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';  // ✅ bring back navigation
import '../styles/LoginModal.css';

const LoginModal = ({ onClose, showSignup }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate(); // ✅ hook for redirect

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const payload = {
                email: email.trim().toLowerCase(),
                password
            };
            const { data } = await axios.post('http://localhost:5000/api/users/login', payload);

            console.log('Login API response:', data);

            if (data.success) {
                // ✅ Save token + user
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));

                // ✅ Redirect based on role
                if (data.user.role === 'admin') {
                    navigate('/admin-dashboard');
                } else if (data.user.role === 'hospital') {
                    navigate('/hospital-dashboard');
                } else {
                    navigate('/user-dashboard');
                }

                // ✅ close modal after successful login
                onClose?.();
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-modal-overlay">
            <div className="login-modal-content">
                {/* ❌ Close button works by calling onClose() */}
                <button className="login-close-btn" onClick={onClose}>×</button>
                <h2 className="login-title">Login</h2>
                {error && <div className="login-error">{error}</div>}
                <form className="login-form" onSubmit={handleSubmit}>
                    <label className="login-label">Email</label>
                    <input
                        className="login-input"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <label className="login-label">Password</label>
                    <input
                        className="login-input"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <button className="login-btn" type="submit" disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>
                <div className="login-signup-link">
                    Don't have an account? <span onClick={showSignup}>Sign up</span>
                </div>
            </div>
        </div>
    );
};

export default LoginModal;
