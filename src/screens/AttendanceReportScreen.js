// frontend/src/screens/AttendanceReportScreen.js

import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

function AttendanceReportScreen() {
    const [report, setReport] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const { userInfo } = useContext(AuthContext);
    const { id: classId } = useParams(); // URL मधून क्लास ID मिळवा
    const navigate = useNavigate();

    useEffect(() => {
        if (!userInfo || userInfo.role !== 'Teacher') {
            navigate('/login');
            return;
        }

        const fetchReport = async () => {
            try {
                const config = {
                    headers: {
                        Authorization: `Bearer ${userInfo.token}`,
                    },
                };
                
                // Attedance Controller मधील रिपोर्ट API ला कॉल
                const { data } = await axios.get(`/api/attendance/report/${classId}`, config);
                
                setReport(data);
                setLoading(false);

            } catch (err) {
                setError(err.response?.data?.message || 'Failed to fetch attendance report.');
                setLoading(false);
            }
        };

        fetchReport();
    }, [classId, userInfo, navigate]);


    if (loading) return <div style={{padding: '20px'}}>Loading Report...</div>;
    if (error) return <div style={{padding: '20px', color: 'red'}}>Error: {error}</div>;

    return (
        <div style={containerStyle}>
            <button 
                onClick={() => navigate('/dashboard')}
                style={backButtonStyle}
            >
                ← Back to Classes
            </button>
            
            <h2 style={{ borderBottom: '2px solid #333', paddingBottom: '10px' }}>
                Attendance Report 
            </h2>
            
            {report.length === 0 ? (
                <p>No attendance records found for this class.</p>
            ) : (
                <table style={tableStyle}>
                    <thead>
                        <tr style={{ background: '#f2f2f2' }}>
                            <th style={tableHeaderStyle}>Roll No.</th>
                            <th style={tableHeaderStyle}>Student Name</th>
                            <th style={tableHeaderStyle}>Present Count</th>
                            <th style={tableHeaderStyle}>Total Records</th>
                            <th style={tableHeaderStyle}>Attendance %</th>
                        </tr>
                    </thead>
                    <tbody>
                        {report.map((record) => (
                            <tr key={record.studentId} style={tableRowStyle}>
                                <td style={tableCellStyle}>{record.rollNumber || 'N/A'}</td>
                                <td style={tableCellStyle}>{record.name}</td>
                                <td style={tableCellStyle}>{record.presentCount}</td>
                                <td style={tableCellStyle}>{record.totalRecords}</td>
                                <td style={tableCellStyle}>
                                    {record.presentPercentage.toFixed(2)}%
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
            <p style={{marginTop: '20px', fontSize: '0.9em', color: '#555'}}>Note: This report calculates Present Percentage based on Present/Absent/Late records.</p>
        </div>
    );
}

// Simple Styles
const containerStyle = { padding: '20px', maxWidth: '800px', margin: 'auto', textAlign: 'left' };
const backButtonStyle = { marginBottom: '20px', padding: '8px 15px', cursor: 'pointer', border: '1px solid #333', background: '#f5f5f5', borderRadius: '5px' };
const tableStyle = { width: '100%', borderCollapse: 'collapse', marginTop: '20px' };
const tableHeaderStyle = { border: '1px solid #ddd', padding: '10px', textAlign: 'left' };
const tableCellStyle = { border: '1px solid #ddd', padding: '10px' };
const tableRowStyle = { '&:nth-child(even)': { backgroundColor: '#f9f9f9' } };


export default AttendanceReportScreen;