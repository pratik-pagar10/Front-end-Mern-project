// frontend/src/screens/ClassListScreen.js

import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

function ClassListScreen() {
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const { userInfo } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        if (!userInfo) {
            navigate('/login'); // जर युजर लॉगिन नसेल तर लॉगिन पेजवर जा
            return;
        }

        const fetchClasses = async () => {
            try {
                // टोकन Headers मध्ये ऍड करा
                const config = {
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                    },
                };
                
                // API कॉल
                const { data } = await axios.get('/api/classes/myclasses', config);
                setClasses(data);
                setLoading(false);

            } catch (err) {
                setError('Failed to fetch classes.');
                setLoading(false);
                // जर टोकन फेल झाले तर, लॉगिन पेजवर रिडायरेक्ट करा
                if (err.response && err.response.status === 401) {
                    navigate('/login');
                }
            }
        };

        fetchClasses();
    }, [userInfo, navigate]);

    // डमी क्लास तयार करण्याचे फंक्शन (नंतर अधिक व्यवस्थित करू)
    const handleCreateClass = () => {
        navigate('/createclass');
        // नंतर navigate('/createclass') ऍड करू
    };

    if (loading) return <div style={{padding: '20px'}}>Loading Classes...</div>;
    if (error) return <div style={{padding: '20px', color: 'red'}}>Error: {error}</div>;

    return (
        <div style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}>
            <h2>My Classes</h2>
            <button 
                onClick={handleCreateClass} 
                style={{ 
                    padding: '10px 15px', 
                    background: '#007bff', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '5px', 
                    cursor: 'pointer',
                    marginBottom: '20px'
                }}>
                + Create New Class
            </button>
            
            {classes.length === 0 ? (
                <p>You have not created any classes yet.</p>
            ) : (
                <ul style={{ listStyleType: 'none', padding: 0 }}>
                    {classes.map((cls) => (
                        <li 
                            key={cls._id} 
                            style={{ 
                                border: '1px solid #ccc', 
                                padding: '15px', 
                                margin: '10px 0', 
                                borderRadius: '5px', 
                                textAlign: 'left',
                                cursor: 'pointer',
                                background: '#f9f9f9',
                                display: 'flex',
                                justifyContent: 'space-between'
                            }}
                            onClick={() => navigate(`/class/${cls._id}`)} 
                        >
                            <h3 style={{ margin: '0 0 5px 0' }}>{cls.name}</h3>
                            <p style={{ margin: 0, color: '#555' }}>Subject: {cls.subject}</p>
                            <p style={{ margin: 0, fontSize: '0.9em' }}>Students: {cls.students.length}</p>

                            <button
            onClick={(e) => {
                e.stopPropagation(); 
                navigate(`/report/${cls._id}`);
            }}
            style={{ padding: '8px 15px', background: '#28a745', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
        >
            View Report
        </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
        
    );
}

export default ClassListScreen;