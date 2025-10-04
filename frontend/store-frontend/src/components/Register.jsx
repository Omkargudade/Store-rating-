// File: frontend/src/components/Register.js
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';


const Register = () => {
 const [formData, setFormData] = useState({
   name: '',
   email: '',
   password: '',
   confirmPassword: '',
   address: '',
   role: 'user',
 });
 const [error, setError] = useState('');
 const [loading, setLoading] = useState(false);
  const { register } = useAuth();
 const navigate = useNavigate();


 const handleChange = (e) => {
   setFormData({
     ...formData,
     [e.target.name]: e.target.value,
   });
 };


 const handleSubmit = async (e) => {
   e.preventDefault();
   setError('');


   if (formData.password !== formData.confirmPassword) {
     setError('Passwords do not match');
     return;
   }

   if (formData.name.length < 20 || formData.name.length > 60) {
     setError('Name must be between 20 and 60 characters');
     return;
   }


   setLoading(true);


   const { confirmPassword, ...registrationData } = formData;
   const result = await register(registrationData);
  
   if (result.success) {
     navigate('/dashboard');
   } else {
     setError(result.message);
   }
  
   setLoading(false);
 };


 return (
   <div className="container">
     <div className="card center" style={{ maxWidth: '500px', margin: '50px auto' }}>
       <h2>Register</h2>
       {error && <div className="alert alert-error">{error}</div>}
      
       <form onSubmit={handleSubmit}>
         <div className="form-group">
           <label htmlFor="name">Full Name (20-60 characters):</label>
           <input
             type="text"
             id="name"
             name="name"
             value={formData.name}
             onChange={handleChange}
             minLength={20}
             maxLength={60}
             required
           />
         </div>
        
         <div className="form-group">
           <label htmlFor="email">Email:</label>
           <input
             type="email"
             id="email"
             name="email"
             value={formData.email}
             onChange={handleChange}
             required
           />
         </div>
        
         <div className="form-group">
           <label htmlFor="password">Password:</label>
           <input
             type="password"
             id="password"
             name="password"
             value={formData.password}
             onChange={handleChange}
             required
           />
         </div>
        
         <div className="form-group">
           <label htmlFor="confirmPassword">Confirm Password:</label>
           <input
             type="password"
             id="confirmPassword"
             name="confirmPassword"
             value={formData.confirmPassword}
             onChange={handleChange}
             required
           />
         </div>
        
         <div className="form-group">
           <label htmlFor="address">Address:</label>
           <textarea
             id="address"
             name="address"
             value={formData.address}
             onChange={handleChange}
             maxLength={400}
             rows={3}
           />
         </div>
        
         <div className="form-group">
           <label htmlFor="role">Role:</label>
           <select
             id="role"
             name="role"
             value={formData.role}
             onChange={handleChange}
           >
             <option value="user">User</option>
             <option value="store_owner">Store Owner</option>
           </select>
         </div>
        
         <button type="submit" className="btn btn-primary" disabled={loading}>
           {loading ? 'Registering...' : 'Register'}
         </button>
       </form>
      
       <p style={{ marginTop: '20px', textAlign: 'center' }}>
         Already have an account? <Link to="/login">Login here</Link>
       </p>
     </div>
   </div>
 );
};


export default Register;
