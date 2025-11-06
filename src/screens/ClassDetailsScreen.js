// frontend/src/screens/ClassDetailsScreen.js

import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

function ClassDetailsScreen() {
    const [classInfo, setClassInfo] = useState({});
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [attendanceStatus, setAttendanceStatus] = useState({}); // studentId: status
    const [markLoading, setMarkLoading] = useState(false);
    const [message, setMessage] = useState('');

    const { userInfo } = useContext(AuthContext);
    const { id: classId } = useParams();
    const navigate = useNavigate();

    // नवीन Hooks: Add Student साठी
    const [newStudentRollNumber, setNewStudentRollNumber] = useState(''); 
    const [newStudentName, setNewStudentName] = useState('');
    const [newStudentEmail, setNewStudentEmail] = useState(''); 
    const [addStudentLoading, setAddStudentLoading] = useState(false);
    const [addStudentError, setAddStudentError] = useState('');
    const [addStudentSuccess, setAddStudentSuccess] = useState('');

    // विद्यार्थ्यांचा डेटा Fetch करणारे मुख्य फंक्शन
    const fetchClassData = async () => {
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${userInfo.token}`,
                },
            };
            
            const { data } = await axios.get(`/api/attendance/class/${classId}`, config);
            
            setClassInfo(data.classInfo);
            setStudents(data.students);
            setLoading(false);

            // उपस्थितीचा प्रारंभिक status 'Present' म्हणून सेट करा
            const initialStatus = {};
            data.students.forEach(student => {
                initialStatus[student._id] = 'Present';
            });
            setAttendanceStatus(initialStatus);

        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load class and student data.');
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!userInfo || userInfo.role !== 'Teacher') {
            navigate('/login');
            return;
        }
        // युजर लॉगिन झाल्यावर डेटा Fetch करा
        fetchClassData(); 
    }, [classId, userInfo, navigate]);


    // [नवीन फंक्शन]: विद्यार्थी ऍड करण्यासाठी
    const handleAddStudent = async (e) => {
        e.preventDefault();
        setAddStudentLoading(true);
        setAddStudentError('');
        setAddStudentSuccess('');

        if (!newStudentEmail || !newStudentRollNumber || !newStudentName) {
            setAddStudentError('Please fill in Roll No., Name, and Email.');
            setAddStudentLoading(false);
            return;
        }

        try {
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${userInfo.token}`,
                },
            };

            // विद्यार्थ्याला ईमेलने ऍड करण्यासाठी API कॉल (बॅकएंड लॉजिकनुसार)
            await axios.put(
                `/api/classes/${classId}/students`, 
                { studentIdentifiers: [newStudentEmail] }, 
                config
            );

            setAddStudentSuccess(`Student ${newStudentName} (Roll No: ${newStudentRollNumber}) added successfully!`);
            setAddStudentLoading(false);
            
            // फॉर्म साफ करा
            setNewStudentEmail('');
            setNewStudentRollNumber('');
            setNewStudentName('');

            // विद्यार्थ्यांना त्वरित लिस्टमध्ये ऍड करण्यासाठी डेटा पुन्हा Fetch करा
            await fetchClassData(); 

        } catch (err) {
            setAddStudentError(err.response?.data?.message || 'Error adding student. Make sure the user exists and is a "Student".');
            setAddStudentLoading(false);
        }
    };

    // [मूळ फंक्शन]: उपस्थिती स्थिती बदलण्यासाठी हँडलर
    const handleStatusChange = (studentId, status) => {
        setAttendanceStatus(prev => ({
            ...prev,
            [studentId]: status,
        }));
    };

    // [मूळ फंक्शन]: उपस्थिती मार्क करण्यासाठी सबमिट हँडलर
    const submitAttendance = async () => {
        setMarkLoading(true);
        setMessage('');
        
        try {
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${userInfo.token}`,
                },
            };

            const attendanceRecords = students.map(student => ({
                studentId: student._id,
                status: attendanceStatus[student._id],
            }));
            
            const { data } = await axios.post('/api/attendance', {
                classId,
                attendanceRecords,
            }, config);

            setMessage(data.message);
            setMarkLoading(false);

        } catch (err) {
            setError(err.response?.data?.message || 'Error marking attendance.');
            setMarkLoading(false);
        }
    };


    if (loading) return <div style={{padding: '20px'}}>Loading Class Data...</div>;
    if (error) return <div style={{padding: '20px', color: 'red'}}>Error: {error}</div>;

    return (
        <div style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}>
            <button 
                onClick={() => navigate('/dashboard')}
                style={{ marginBottom: '20px', padding: '8px 15px', cursor: 'pointer' }}
            >
                ← Back to Classes
            </button>
            
            <h2 style={{ borderBottom: '2px solid #333', paddingBottom: '10px' }}>
                {classInfo.name} ({classInfo.subject}) - Class Details
            </h2>

            {/* View Report Buttom */}
            <div style={{textAlign: 'right', marginBottom: '15px'}}>
                <button
                    onClick={() => navigate(`/report/${classId}`)}
                    style={{ padding: '10px 20px', background: '#28a745', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
                >
                    View Attendance Report
                </button>
            </div>


            {/* [नवीन UI]: विद्यार्थ्याला क्लासमध्ये ऍड करण्यासाठीचा फॉर्म */}
            <div style={addStudentContainerStyle}>
                <h3 style={{marginTop: 0}}>Add Student to Class</h3>
                {addStudentError && <p style={{ color: 'red', fontWeight: 'bold' }}>{addStudentError}</p>}
                {addStudentSuccess && <p style={{ color: 'green', fontWeight: 'bold' }}>{addStudentSuccess}</p>}
                
                <form onSubmit={handleAddStudent} style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
                    
                    {/* रोल नंबर */}
                    <input
                        type="number"
                        placeholder="Enter Roll No."
                        value={newStudentRollNumber}
                        onChange={(e) => setNewStudentRollNumber(e.target.value)}
                        style={inputStyle}
                        required
                    />

                    {/* विद्यार्थी नाव */}
                    <input
                        type="text"
                        placeholder="Enter Student Name"
                        value={newStudentName}
                        onChange={(e) => setNewStudentName(e.target.value)}
                        style={inputStyle}
                        required
                    />

                    {/* ईमेल (बॅकएंडसाठी आवश्यक) */}
                    <input
                        type="email"
                        placeholder="Enter Student Email (Must be registered as 'Student')"
                        value={newStudentEmail}
                        onChange={(e) => setNewStudentEmail(e.target.value)}
                        style={inputStyle}
                        required
                    />
                    
                    <button type="submit" disabled={addStudentLoading} style={addStudentButtonStyle}>
                        {addStudentLoading ? 'Adding...' : 'Add Student'}
                    </button>
                </form>
            </div>
            
            <hr style={{margin: '30px 0'}} />
            <h3 style={{marginTop: 0}}>Mark Attendance Today</h3>

            {/* [मूळ UI]: उपस्थिती मार्क करण्यासाठीचा टेबल */}
            {message && <p style={{ color: 'green', fontWeight: 'bold' }}>{message}</p>}

            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
                <thead>
                    <tr style={{ background: '#f2f2f2' }}>
                        <th style={tableHeaderStyle}>Roll No.</th>
                        <th style={tableHeaderStyle}>Student Name</th>
                        <th style={tableHeaderStyle}>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {students.map((student) => (
                        <tr key={student._id} style={tableRowStyle}>
                            <td style={tableCellStyle}>{student.rollNumber || 'N/A'}</td>
                            <td style={tableCellStyle}>{student.name}</td>
                            <td style={tableCellStyle}>
                                <select
                                    value={attendanceStatus[student._id]}
                                    onChange={(e) => handleStatusChange(student._id, e.target.value)}
                                    style={selectStyle}
                                >
                                    <option value="Present">Present</option>
                                    <option value="Absent">Absent</option>
                                    <option value="Late">Late</option>
                                </select>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <button 
                onClick={submitAttendance} 
                disabled={markLoading}
                style={submitButtonStyle}
            >
                {markLoading ? 'Marking...' : 'Mark Attendance'}
            </button>
        </div>
    );
}

// Simple styles (तुम्ही CSS मध्ये ऍड करू शकता)
const tableHeaderStyle = { border: '1px solid #ddd', padding: '10px', textAlign: 'left' };
const tableCellStyle = { border: '1px solid #ddd', padding: '10px' };
const tableRowStyle = { '&:nth-child(even)': { backgroundColor: '#f9f9f9' } };
const selectStyle = { padding: '8px', borderRadius: '4px' };
const submitButtonStyle = { 
    marginTop: '20px', 
    padding: '12px 30px', 
    background: '#4CAF50', 
    color: 'white', 
    border: 'none', 
    borderRadius: '5px', 
    cursor: 'pointer',
    fontSize: '1em'
};

// Add Student साठी स्टाईल्स
const addStudentContainerStyle = { 
    padding: '20px', 
    border: '1px solid #ddd', 
    borderRadius: '8px', 
    marginBottom: '20px',
    textAlign: 'left'
};
const addStudentButtonStyle = {
    padding: '10px 15px', 
    background: '#ffc107', 
    color: '#333', 
    border: 'none', 
    borderRadius: '4px', 
    cursor: 'pointer'
};
const inputStyle = { 
    padding: '10px', 
    borderRadius: '4px', 
    border: '1px solid #ccc' 
};


export default ClassDetailsScreen;