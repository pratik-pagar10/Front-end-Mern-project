// frontend/src/context/AuthContext.js

import React, { createContext, useReducer } from 'react';

// Initial State आणि Reducer
const initialState = {
    userInfo: localStorage.getItem('userInfo') 
        ? JSON.parse(localStorage.getItem('userInfo')) 
        : null,
};

const authReducer = (state, action) => {
    switch (action.type) {
        case 'USER_LOGIN':
            return { userInfo: action.payload };
        case 'USER_LOGOUT':
            return { userInfo: null };
        default:
            return state;
    }
};

// Context तयार करा
export const AuthContext = createContext(initialState);

// Provider Component तयार करा
export const AuthProvider = ({ children }) => {
    const [state, dispatch] = useReducer(authReducer, initialState);

    // Login Action
    const login = (data) => {
        dispatch({ type: 'USER_LOGIN', payload: data });
        localStorage.setItem('userInfo', JSON.stringify(data));
    };

    // Logout Action
    const logout = () => {
        dispatch({ type: 'USER_LOGOUT' });
        localStorage.removeItem('userInfo');
    };

    return (
        <AuthContext.Provider value={{ userInfo: state.userInfo, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};