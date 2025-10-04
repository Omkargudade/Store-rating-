// File: frontend/src/components/StoreList.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { storesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';


const StoreList = () => {
 const [stores, setStores] = useState([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState('');
 const { user, isAdmin, isStoreOwner } = useAuth();


 useEffect(() => {
   fetchStores();
 }, []);


 const fetchStores = async () => {
   try {
     const response = await storesAPI.getAllStores();
     setStores(response.data.data.stores);
   } catch (error) {
     setError('Failed to fetch stores');
     console.error('Error fetching stores:', error);
   } finally {
     setLoading(false);
   }
 };


 const handleDeleteStore = async (storeId) => {
   if (!window.confirm('Are you sure you want to delete this store?')) {
     return;
   }


   try {
     await storesAPI.deleteStore(storeId);
     setStores(stores.filter(store => store.id !== storeId));
   } catch (error) {
     setError('Failed to delete store');
     console.error('Error deleting store:', error);
   }
 };


 if (loading) {
   return <div className="loading">Loading stores...</div>;
 }


 return (
   <div className="container">
     <div className="card">
       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
         <h2>Stores</h2>
         {(isAdmin || isStoreOwner) && (
           <Link to="/stores/create" className="btn btn-primary">
             Create New Store
           </Link>
         )}
       </div>


       {error && <div className="alert alert-error">{error}</div>}


       {stores.length === 0 ? (
         <p>No stores found.</p>
       ) : (
         <div className="grid">
           {stores.map((store) => (
             <div key={store.id} className="card">
               <h3>{store.name}</h3>
               <p><strong>Email:</strong> {store.email}</p>
               <p><strong>Address:</strong> {store.address}</p>
               <p><strong>Owner:</strong> {store.owner_name || 'Not assigned'}</p>
               <div className="rating">
                 <strong>Rating:</strong> {store.average_rating != null ? `${Number(store.average_rating).toFixed(1)}/5` : 'No ratings'}
                 {store.total_ratings && (
                   <span> ({store.total_ratings} reviews)</span>
                 )}
               </div>
              
               <div style={{ marginTop: '15px' }}>
                 <Link to={`/stores/${store.id}`} className="btn btn-primary">
                   View Details
                 </Link>
                 <Link to={`/stores/${store.id}/ratings`} className="btn btn-primary">
                   View Ratings
                 </Link>
                 {(isAdmin || (isStoreOwner && user.id === store.owner_id)) && (
                   <>
                     <Link to={`/stores/${store.id}/edit`} className="btn btn-primary">
                       Edit
                     </Link>
                     <button
                       className="btn btn-danger"
                       onClick={() => handleDeleteStore(store.id)}
                     >
                       Delete
                     </button>
                   </>
                 )}
               </div>
             </div>
           ))}
         </div>
       )}
     </div>
   </div>
 );
};


export default StoreList;
