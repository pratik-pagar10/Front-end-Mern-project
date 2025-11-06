import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext'; // AuthContext इम्पोर्ट करा

function StudentRegisterScreen() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rollNumber, setRollNumber] = useState(''); // रोल नंबर ऍड करा
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const navigate = useNavigate();
    const { login } = useContext(AuthContext); // लॉगिन फंक्शन वापरा (रजिस्ट्रेशननंतर थेट लॉगिनसाठी)

    const submitHandler = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        setLoading(true);

        if (!name || !email || !password || !rollNumber) {
            setError('Please fill in all fields.');
            setLoading(false);
            return;
        }

        try {
            const config = {
                headers: { 'Content-Type': 'application/json' },
            };

            // युजरला Student म्हणून रजिस्टर करा
            const { data } = await axios.post(
                '/api/users', 
                { name, email, password, rollNumber, role: 'Student' }, // role: 'Student' hardcoded
                config
            );

            setSuccessMessage('Registration successful! You can now log in.');
            
            // तात्काळ लॉगिन (ऐच्छिक)
            // login(data); 
            // navigate('/dashboard'); 

        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Check if email is already in use.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={containerStyle}>
            <h2 style={{ textAlign: 'center' }}>Student Registration</h2>
            {error && <p style={errorStyle}>{error}</p>}
            {successMessage && <p style={successStyle}>{successMessage}</p>}

            <form onSubmit={submitHandler} style={formStyle}>
                
                {/* Roll Number */}
                <input
                    type="text"
                    placeholder="Enter Roll Number (e.g., S005)"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    style={inputStyle}
                    required
                />

                {/* Name */}
                <input
                    type="text"
                    placeholder="Enter Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={inputStyle}
                    required
                />

                {/* Email */}
                <input
                    type="email"
                    placeholder="Enter Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={inputStyle}
                    required
                />

                {/* Password */}
                <input
                    type="password"
                    placeholder="Enter Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={inputStyle}
                    required
                />
                
                <button type="submit" disabled={loading} style={buttonStyle}>
                    {loading ? 'Registering...' : 'Register as Student'}
                </button>
                <div style={{ textAlign: 'center', marginTop: '15px' }}>
                    Already have an account? <Link to="/login">Login Here</Link>
                </div>
            </form>
        </div>
    );
}

// Styles
const containerStyle = { maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' };
const formStyle = { display: 'flex', flexDirection: 'column', gap: '15px' };
const inputStyle = { padding: '10px', borderRadius: '4px', border: '1px solid #ddd' };
const buttonStyle = { padding: '10px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' };
const errorStyle = { color: 'red', textAlign: 'center', fontWeight: 'bold' };
const successStyle = { color: 'green', textAlign: 'center', fontWeight: 'bold' };


export default StudentRegisterScreen;