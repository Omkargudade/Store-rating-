// File: frontend/src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';


const AuthContext = createContext();


export const useAuth = () => {
 const context = useContext(AuthContext);
 if (!context) {
   throw new Error('useAuth must be used within an AuthProvider');
 }
 return context;
};


export const AuthProvider = ({ children }) => {
 const [user, setUser] = useState(null);
 const [loading, setLoading] = useState(true);
 const [token, setToken] = useState(localStorage.getItem('token'));


 useEffect(() => {
   const initAuth = async () => {
     const savedToken = localStorage.getItem('token');
     const savedUser = localStorage.getItem('user');
    
     if (savedToken && savedUser) {
       setToken(savedToken);
       setUser(JSON.parse(savedUser));
      
       try {
         // Verify token is still valid
         await authAPI.verifyToken();
       } catch (error) {
         // Token is invalid, clear auth data
         logout();
       }
     }
     setLoading(false);
   };


   initAuth();
 }, []);


 const login = async (credentials) => {
   try {
     const response = await authAPI.login(credentials);
     const { token: newToken, user: userData } = response.data.data;
    
     setToken(newToken);
     setUser(userData);
     localStorage.setItem('token', newToken);
     localStorage.setItem('user', JSON.stringify(userData));
    
     return { success: true };
   } catch (error) {
     return {
       success: false,
       message: error.response?.data?.message || 'Login failed'
     };
   }
 };


 const register = async (userData) => {
   try {
     const response = await authAPI.register(userData);
     const { token: newToken, user: newUser } = response.data.data;
    
     setToken(newToken);
     setUser(newUser);
     localStorage.setItem('token', newToken);
     localStorage.setItem('user', JSON.stringify(newUser));
    
     return { success: true };
   } catch (error) {
     return {
       success: false,
       message: error.response?.data?.message || 'Registration failed'
     };
   }
 };


 const logout = () => {
   setToken(null);
   setUser(null);
   localStorage.removeItem('token');
   localStorage.removeItem('user');
 };


 const updateProfile = async (profileData) => {
   try {
     const response = await authAPI.updateProfile(profileData);
     const updatedUser = response.data.data.user;
    
     setUser(updatedUser);
     localStorage.setItem('user', JSON.stringify(updatedUser));
    
     return { success: true };
   } catch (error) {
     return {
       success: false,
       message: error.response?.data?.message || 'Profile update failed'
     };
   }
 };


 const value = {
   user,
   token,
   loading,
   login,
   register,
   logout,
   updateProfile,
   isAuthenticated: !!token,
   isAdmin: user?.role === 'admin',
   isStoreOwner: user?.role === 'store_owner',
   isUser: user?.role === 'user',
 };


 return (
   <AuthContext.Provider value={value}>
     {children}
   </AuthContext.Provider>
 );
};





