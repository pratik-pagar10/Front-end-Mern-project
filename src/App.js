

import React, { useContext, useEffect, useState } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import LoginScreen from './screens/LoginScreen';
import ClassListScreen from './screens/ClassListScreen'; 
import ClassDetailsScreen from './screens/ClassDetailsScreen';
import CreateClassScreen from './screens/CreateClassScreen';
import AttendanceReportScreen from './screens/AttendanceReportScreen';
import StudentRegisterScreen from './screens/StudentRegisterScreen';
import { AuthContext } from './context/AuthContext'; 
import axios from 'axios';


const TeacherDashboardScreen = () => {
  const { userInfo, logout } = useContext(AuthContext);
  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ color: 'green' }}>Login Successful!</h2>
      <h3>Welcome, {userInfo.name} ({userInfo.role})!</h3>
      <ClassListScreen /> 
      <button 
        onClick={logout} 
        style={{ marginTop: '20px', padding: '10px 20px', background: 'red', color: 'white', border: 'none', cursor: 'pointer' }}
      >
        Logout
      </button>
    </div>
  );
};


const ProtectedRoute = ({ element: Element, ...rest }) => {
    const { userInfo } = useContext(AuthContext);

    if (!userInfo) {
        return <Navigate to="/login" replace />;
    }

    return <Element {...rest} />;
};


function App() {
    const { userInfo } = useContext(AuthContext);
    const [backendStatus, setBackendStatus] = useState('Checking...');

    
    useEffect(() => {
        // '/api/test' ला कॉल करा
        axios.get('/api/test') 
            .then(response => {
                setBackendStatus(response.data.message); 
            })
            .catch(error => {
                setBackendStatus('API Connection FAILED! (Port 5000)');
            });
    }, []);

    return (
        <Router>
            <div className="App" style={{ textAlign: 'center' }}>
                <header>
                    <h1 style={{ borderBottom: '2px solid #333', paddingBottom: '10px' }}>Student Attendance System</h1>
                    <p>Backend Status: <b>{backendStatus}</b></p> 
                </header>
                <main>
                    <Routes>
                        
                        {/* 1. Login Screen (युजर लॉगिन असेल तर त्याला डॅशबोर्डवर पाठवा) */}
                        <Route 
                            path="/login" 
                            element={userInfo ? <Navigate to="/dashboard" replace /> : <LoginScreen />} 
                        />
                        
                        {/* 2. Student Registration Route */}
                        {/* 🎯 जर युजर लॉगिन असेल तर त्यालाही डॅशबोर्डवर पाठवा */}
                        <Route 
                            path="/register/student" 
                            element={userInfo ? <Navigate to="/dashboard" replace /> : <StudentRegisterScreen />} 
                        />

                        {/* 3. Protected Routes (Protected Component चा वापर करून) */}
                        
                        {/* Dashboard Screen */}
                        <Route 
                            path="/dashboard" 
                            element={<ProtectedRoute element={TeacherDashboardScreen} />} 
                        />

                        {/* Create Class Screen */}
                        <Route 
                            path="/createclass" 
                            element={<ProtectedRoute element={CreateClassScreen} />} 
                        />
                        
                        {/* Class Details/Attendance Marking Screen */}
                        <Route 
                            path="/class/:id" 
                            element={<ProtectedRoute element={ClassDetailsScreen} />} 
                        />
                        
                        {/* Attendance Report Screen */}
                        <Route 
                            path="/report/:id" 
                            element={<ProtectedRoute element={AttendanceReportScreen} />} 
                        />

                        {/* 4. Default राऊट (बेस URL "/") */}
                        {/* 🎯 जर युजर लॉगिन असेल तर डॅशबोर्डवर, नसेल तर लॉगिनवर पाठवा */}
                        <Route path="/" element={<Navigate to={userInfo ? "/dashboard" : "/login"} replace />} />
                    </Routes>
                </main>
            </div>
        </Router>
    );
}

export default App;