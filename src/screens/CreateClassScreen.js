
import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

function CreateClassScreen() {
    const [name, setName] = useState('');
    const [subject, setSubject] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const { userInfo } = useContext(AuthContext);
    const navigate = useNavigate();

    const submitHandler = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        
        if (!name || !subject) {
            setError('Please fill in all fields.');
            return;
        }

        try {
            setLoading(true);
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${userInfo.token}`,
                },
            };

            
            const { data } = await axios.post('/api/classes', { name, subject }, config);

            setSuccess(`Class "${data.name}" created successfully!`);
            setLoading(false);
            
            setTimeout(() => {
                navigate('/dashboard'); 
            }, 1500);

        } catch (err) {
            setError(err.response?.data?.message || 'Error creating class.');
            setLoading(false);
        }
    };

    return (
        <div style={containerStyle}>
            <button 
                onClick={() => navigate('/dashboard')}
                style={backButtonStyle}
            >
                ← Back to Classes
            </button>
            <h2 style={{ marginBottom: '20px' }}>Create New Class</h2>
            
            {error && <p style={{ color: 'red' }}>{error}</p>}
            {success && <p style={{ color: 'green', fontWeight: 'bold' }}>{success}</p>}

            <form onSubmit={submitHandler} style={formStyle}>
                <div style={inputGroupStyle}>
                    <label>Class Name (उदा. 10th A):</label>
                    <input
                        type="text"
                        placeholder="Enter Class Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        style={inputStyle}
                        required
                    />
                </div>

                <div style={inputGroupStyle}>
                    <label>Subject (उदा. Mathematics):</label>
                    <input
                        type="text"
                        placeholder="Enter Subject Name"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        style={inputStyle}
                        required
                    />
                </div>

                <button type="submit" disabled={loading} style={submitButtonStyle}>
                    {loading ? 'Creating...' : 'Create Class'}
                </button>
            </form>
        </div>
    );
}


const containerStyle = { padding: '20px', maxWidth: '400px', margin: 'auto', textAlign: 'left', border: '1px solid #ccc', borderRadius: '8px' };
const formStyle = { display: 'flex', flexDirection: 'column', gap: '15px' };
const inputGroupStyle = { display: 'flex', flexDirection: 'column' };
const inputStyle = { padding: '10px', borderRadius: '5px', border: '1px solid #ddd', marginTop: '5px' };
const backButtonStyle = { marginBottom: '20px', padding: '8px 15px', cursor: 'pointer', border: '1px solid #333', background: '#f5f5f5', borderRadius: '5px' };
const submitButtonStyle = { 
    padding: '10px', 
    background: '#007bff', 
    color: 'white', 
    border: 'none', 
    borderRadius: '5px', 
    cursor: 'pointer',
    marginTop: '10px'
};


export default CreateClassScreen;