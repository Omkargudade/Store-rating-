// File: frontend/src/components/StoreForm.js
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { storesAPI, usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';


const StoreForm = () => {
 const { id } = useParams();
 const navigate = useNavigate();
 const { user, isAdmin, isStoreOwner } = useAuth();
 const isEditing = !!id;


 const [formData, setFormData] = useState({
   name: '',
   email: '',
   address: '',
   owner_id: '',
 });
 const [storeOwners, setStoreOwners] = useState([]);
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState('');
 const [message, setMessage] = useState('');


 useEffect(() => {
   if (!isAdmin && !isStoreOwner) {
     navigate('/stores');
     return;
   }

   if (isAdmin) {
     fetchStoreOwners();
   }
  
   if (isEditing) {
     fetchStore();
   }
 }, [id, isAdmin, isStoreOwner, navigate, isEditing]);


 const fetchStoreOwners = async () => {
   try {
     const response = await usersAPI.getUsersByRole('store_owner');
     setStoreOwners(response.data.data.users);
   } catch (error) {
     console.error('Error fetching store owners:', error);
   }
 };


 const fetchStore = async () => {
   try {
     const response = await storesAPI.getStoreById(id);
     const store = response.data.data.store;
     setFormData({
       name: store.name,
       email: store.email,
       address: store.address,
       owner_id: store.owner_id || '',
     });
   } catch (error) {
     setError('Failed to fetch store details');
     console.error('Error fetching store:', error);
   }
 };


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


   try {
     let submitData = { ...formData };

     if (isAdmin && isEditing) {
       // For admins editing, only include owner_id if it's being changed.
       // We delete it to avoid accidentally un-assigning an owner.
       delete submitData.owner_id;
       if (formData.owner_id) { // Only add it back if a selection was made
         submitData.owner_id = formData.owner_id;
       }
     } else if (isStoreOwner && !isEditing) {
       // When a store owner creates a store, they are the owner.
       submitData.owner_id = user.id;
     }


     if (isEditing) {
       await storesAPI.updateStore(id, submitData);
       setMessage('Store updated successfully');
     } else {
       await storesAPI.createStore(submitData);
       setMessage('Store created successfully');
     }


     setTimeout(() => {
       navigate('/stores');
     }, 1500);
   } catch (error) {
     setError(error.response?.data?.message || `Failed to ${isEditing ? 'update' : 'create'} store`);
   } finally {
     setLoading(false);
   }
 };

 return (
   <div className="container">
     <div className="card">
       <h2>{isEditing ? 'Edit Store' : 'Create New Store'}</h2>
      
       {message && <div className="alert alert-success">{message}</div>}
       {error && <div className="alert alert-error">{error}</div>}
      
       <form onSubmit={handleSubmit}>
         <div className="form-group">
           <label htmlFor="name">Store Name:</label>
           <input
             type="text"
             id="name"
             name="name"
             value={formData.name}
             onChange={handleChange}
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
             rows={3}
             required
           />
         </div>

         {isAdmin && (
           <div className="form-group">
             <label htmlFor="owner_id">Store Owner (Optional):</label>
             <select
               id="owner_id"
               name="owner_id"
               value={formData.owner_id}
               onChange={handleChange}
             >
               <option value="">Select a store owner...</option>
               {storeOwners.map((owner) => (
                 <option key={owner.id} value={owner.id}>
                   {owner.name} ({owner.email})
                 </option>
               ))}
             </select>
           </div>
         )}

         <div>
           <button type="submit" className="btn btn-primary" disabled={loading}>
             {loading ? (isEditing ? 'Updating...' : 'Creating...') : (isEditing ? 'Update Store' : 'Create Store')}
           </button>
           <button
             type="button"
             className="btn"
             onClick={() => navigate('/stores')}
             style={{ marginLeft: '10px' }}
           >
             Cancel
           </button>
         </div>
       </form>
     </div>
   </div>
 );
};


export default StoreForm;
