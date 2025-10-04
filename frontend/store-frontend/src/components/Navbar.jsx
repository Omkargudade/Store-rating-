// File: frontend/src/components/Navbar.js
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';


const Navbar = () => {
 const { user, logout, isAuthenticated, isAdmin, isStoreOwner, isUser } = useAuth();
 const navigate = useNavigate();


 const handleLogout = () => {
   logout();
   navigate('/login');
 };


 return (
   <nav className="navbar nav nav-pills $indigo-600">
     <div className="container nav nav-pills $indigo-600">
       <div>
         <Link to="/" >
         {/* style={{ fontSize: '20px', fontWeight: 'bold' }}>  */}
           Store Rating App
         </Link>
       </div>
      
       <div>
         {isAuthenticated ? (
           <>
             <Link to="/dashboard">Dashboard</Link>
             <Link to="/stores">Stores</Link>
            
             {isUser && (
               <Link to="/ratings/my-ratings">My Ratings</Link>
             )}
            
             {isAdmin && (
               <>
                 <Link to="/users">Users</Link>
                 <Link to="/stores/create">Create Store</Link>
               </>
             )}
            
             <Link to="/profile">Profile</Link>
            
             <span style={{ margin: '0 10px' }}>
               Welcome, {user?.name?.split(' ')[0]}!
             </span>
            
             <button
               onClick={handleLogout}
               className="btn btn-secondary"
               style={{ background: '#dc3545' }}
             >
               Logout
             </button>
           </>
         ) : (
           <>
             <Link to="/login">Login</Link>
             <Link to="/register">Register</Link>
           </>
         )}
       </div>
     </div>
   </nav>
 );
};


export default Navbar;


