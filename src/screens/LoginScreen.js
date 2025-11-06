

import React, { useState, useContext } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom'; // 🎯 Link इम्पोर्ट करा
import { AuthContext } from '../context/AuthContext'; 

function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    
    const { login } = useContext(AuthContext); 

    const submitHandler = async (e) => {
        e.preventDefault();
        setError('');

        try {
            
            const { data } = await axios.post('/api/users/login', { email, password });
            
            
            login(data); 


        } catch (err) {
            setError(err.response && err.response.data.message
                ? err.response.data.message
                : 'Login failed. Check server status.');
        }
    };

    const containerStyle = { 
        padding: '20px', 
        maxWidth: '400px', 
        margin: '50px auto', 
        border: '1px solid #ccc', 
        borderRadius: '5px' 
    };
    const inputStyle = { 
        margin: '10px 0', 
        padding: '10px', 
        width: '100%', 
        boxSizing: 'border-box',
        borderRadius: '4px',
        border: '1px solid #ddd'
    };
    const loginButtonStyle = { 
        padding: '10px 20px', 
        width: '100%', 
        background: '#4CAF50', 
        color: 'white', 
        border: 'none', 
        cursor: 'pointer',
        borderRadius: '4px',
        fontWeight: 'bold'
    };
    const registerLinkStyle = {
        padding: '8px 15px',
        background: '#007bff', 
        color: 'white',
        textDecoration: 'none',
        borderRadius: '4px',
        display: 'inline-block',
        marginTop: '15px'
    };
    const studentRegisterLinkStyle = {
        padding: '8px 15px',
        background: '#ffc107', 
        color: '#333',
        textDecoration: 'none',
        borderRadius: '4px',
        display: 'inline-block',
        marginTop: '10px',
        fontWeight: 'bold'
    };

    return (
        <div style={containerStyle}>
            <h2 style={{textAlign: 'center', marginBottom: '20px'}}>User Login</h2>
            {error && <p style={{ color: 'red', fontWeight: 'bold', textAlign: 'center' }}>Error: {error}</p>}
            
            <form onSubmit={submitHandler}>
                <input 
                    type="email" 
                    placeholder="Enter Email (e.g., teacher@school.com)" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    required 
                    style={inputStyle}
                />
                <input 
                    type="password" 
                    placeholder="Enter Password (e.g., 123456)" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    required 
                    style={inputStyle}
                />
                <button type="submit" style={loginButtonStyle}>
                    Login
                </button>
            </form>
            
            {/* 🎯 Student Registration Link ऍड करा */}
            <div style={{ textAlign: 'center', marginTop: '15px' }}>
                <Link to="/register/student" style={studentRegisterLinkStyle}>
                    Register as Student
                </Link>
            </div>
            
            {/* ॲडिशनल (इतर युजर्ससाठी, गरज असल्यास) */}
            {/* <div style={{ textAlign: 'center', marginTop: '15px' }}>
                <Link to="/register/teacher" style={registerLinkStyle}>
                    Register as Teacher
                </Link>
            </div> */}
        </div>
    );
}

export default LoginScreen;