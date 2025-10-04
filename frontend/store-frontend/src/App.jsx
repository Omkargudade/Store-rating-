// File: frontend/src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
// import Login from './components/Login';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Profile from './components/Profile';
import StoreList from './components/StoreList';
import StoreDetail from './components/StoreDetail';
import StoreForm from './components/StoreForm';
import RatingList from './components/RatingList';
import UserList from './components/UserList';


function App() {
 return (
   <AuthProvider>
     <Router>
       <div className="App">
         <Navbar />
         <Routes>
           {/* Public Routes */}
           <Route path="/login" element={<Login />} />
           <Route path="/register" element={<Register />} />
          
           {/* Protected Routes */}
           <Route
             path="/dashboard"
             element={
               <ProtectedRoute>
                 <Dashboard />
               </ProtectedRoute>
             }
           />
          
           <Route
             path="/profile"
             element={
               <ProtectedRoute>
                 <Profile />
               </ProtectedRoute>
             }
           />
          
           <Route
             path="/stores"
             element={
               <ProtectedRoute>
                 <StoreList />
               </ProtectedRoute>
             }
           />
          
           <Route
             path="/stores/:id"
             element={
               <ProtectedRoute>
                 <StoreDetail />
               </ProtectedRoute>
             }
           />
          
           <Route
             path="/stores/:id/ratings"
             element={
               <ProtectedRoute>
                 <RatingList />
               </ProtectedRoute>
             }
           />
          
           {/* Admin Only Routes */}
           <Route
             path="/stores/create"
             element={
               <ProtectedRoute requireAdmin={true}>
                 <StoreForm />
               </ProtectedRoute>
             }
           />
          
           <Route
             path="/stores/:id/edit"
             element={
               <ProtectedRoute requireAdmin={true}>
                 <StoreForm />
               </ProtectedRoute>
             }
           />
          
           <Route
             path="/users"
             element={
               <ProtectedRoute requireAdmin={true}>
                 <UserList />
               </ProtectedRoute>
             }
           />
          
           {/* User Ratings */}
           <Route
             path="/ratings/my-ratings"
             element={
               <ProtectedRoute>
                 <RatingList />
               </ProtectedRoute>
             }
           />
          
           {/* Default redirect */}
           <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
           {/* 404 Route */}
           <Route
             path="*"
             element={
               <div className="container">
                 <div className="card">
                   <h2>404 - Page Not Found</h2>
                   <p>The page you're looking for doesn't exist.</p>
                 </div>
               </div>
             }
           />
         </Routes>
       </div>
     </Router>
   </AuthProvider>
 );
}


export default App;





