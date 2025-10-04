// File: frontend/src/components/Profile.js
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';


const Profile = () => {
 const { user, updateProfile } = useAuth();
 const [editing, setEditing] = useState(false);
 const [formData, setFormData] = useState({
   name: user?.name || '',
   email: user?.email || '',
   address: user?.address || '',
 });
 const [message, setMessage] = useState('');
 const [error, setError] = useState('');
 const [loading, setLoading] = useState(false);


 const handleChange = (e) => {
   setFormData({
     ...formData,
     [e.target.name]: e.target.value,
   });
 };


 const handleSubmit = async (e) => {
   e.preventDefault();
   setError('');
   setMessage('');
   setLoading(true);

   if (formData.name.length < 20 || formData.name.length > 60) {
     setError('Name must be between 20 and 60 characters');
     setLoading(false);
     return;
   }


   const result = await updateProfile(formData);
  
   if (result.success) {
     setMessage('Profile updated successfully');
     setEditing(false);
   } else {
     setError(result.message);
   }
  
   setLoading(false);
 };


 const handleCancel = () => {
   setFormData({
     name: user?.name || '',
     email: user?.email || '',
     address: user?.address || '',
   });
   setEditing(false);
   setError('');
   setMessage('');
 };


 if (!user) {
   return <div className="loading">Loading...</div>;
 }


 return (
   <div className="container">
     <div className="card">
       <h2>My Profile</h2>
      
       {message && <div className="alert alert-success">{message}</div>}
       {error && <div className="alert alert-error">{error}</div>}
      
       {!editing ? (
         <div>
           <div className="form-group">
             <label>Name:</label>
             <p>{user.name}</p>
           </div>
          
           <div className="form-group">
             <label>Email:</label>
             <p>{user.email}</p>
           </div>
          
           <div className="form-group">
             <label>Address:</label>
             <p>{user.address || 'Not provided'}</p>
           </div>
          
           <div className="form-group">
             <label>Role:</label>
             <p style={{ textTransform: 'capitalize' }}>
               {user.role.replace('_', ' ')}
             </p>
           </div>
          
           <div className="form-group">
             <label>Member Since:</label>
             <p>{new Date(user.created_at).toLocaleDateString()}</p>
           </div>
          
           <button
             className="btn btn-primary"
             onClick={() => setEditing(true)}
           >
             Edit Profile
           </button>
         </div>
       ) : (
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
          
           <div>
             <button type="submit" className="btn btn-primary" disabled={loading}>
               {loading ? 'Updating...' : 'Update Profile'}
             </button>
             <button
               type="button"
               className="btn btn-primary"
               onClick={handleCancel}
               style={{ marginLeft: '10px' }}
             >
               Cancel
             </button>
           </div>
         </form>
       )}
     </div>
   </div>
 );
};


export default Profile;
