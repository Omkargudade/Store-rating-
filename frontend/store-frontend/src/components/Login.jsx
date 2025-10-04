// File: frontend/src/components/Login.js
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';


const Login = () => {
 const [formData, setFormData] = useState({
   email: '',
   password: '',
 });
 const [error, setError] = useState('');
 const [loading, setLoading] = useState(false);
  const { login } = useAuth();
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
   setLoading(true);


   const result = await login(formData);
  
   if (result.success) {
     navigate('/dashboard');
   } else {
     setError(result.message);
   }
  
   setLoading(false);
 };


 return (
   <div className="container justify-content-center">
     <div className="card" style={{ maxWidth: '400px', margin: '50px auto' }}>
       <h2>Login</h2>
       {error && <div className="alert alert-error">{error}</div>}
      
       <form onSubmit={handleSubmit}>
         <div className="form-group justify-content-center">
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
        
         <button type="submit" className="btn btn-primary" disabled={loading}>
           {loading ? 'Logging in...' : 'Login'}
         </button>
       </form>
      
       <p style={{ marginTop: '20px', textAlign: 'center' }}>
         Don't have an account? <Link to="/register">Register here</Link>
       </p>
     </div>
   </div>
 );
};


export default Login;

