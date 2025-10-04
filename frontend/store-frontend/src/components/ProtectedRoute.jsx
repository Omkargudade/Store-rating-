// File: frontend/src/components/ProtectedRoute.js
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';


const ProtectedRoute = ({ children, requireAdmin = false, requireStoreOwner = false }) => {
 const { isAuthenticated, isAdmin, isStoreOwner, loading } = useAuth();


 if (loading) {
   return <div className="loading">Loading...</div>;
 }


 if (!isAuthenticated) {
   return <Navigate to="/login" replace />;
 }


 if (requireAdmin && !isAdmin) {
   return (
     <div className="container">
       <div className="alert alert-error">
         Access denied. Admin privileges required.
       </div>
     </div>
   );
 }


 if (requireStoreOwner && !isStoreOwner && !isAdmin) {
   return (
     <div className="container">
       <div className="alert alert-error">
         Access denied. Store owner privileges required.
       </div>
     </div>
   );
 }


 return children;
};


export default ProtectedRoute;



