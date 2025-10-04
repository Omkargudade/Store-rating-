// File: frontend/src/components/StoreDetail.js
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { storesAPI, ratingsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import RatingForm from './RatingForm';


const StoreDetail = () => {
 const { id } = useParams();
 const [store, setStore] = useState(null);
 const [userRating, setUserRating] = useState(null);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState('');
 const { user, isUser } = useAuth();


 const fetchStoreDetails = useCallback(async () => {
    try {
      setLoading(true);
      const response = await storesAPI.getStoreById(id);
      setStore(response.data.data.store);
    } catch (error) {
      setError('Failed to fetch store details');
      console.error('Error fetching store:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);
 
  const fetchUserRating = useCallback(async () => {
    if (!isUser) return;
    try {
      const response = await ratingsAPI.getUserStoreRating(id);
      if (response.data.data.rating) {
        setUserRating(response.data.data.rating);
      }
    } catch (error) {
      // User hasn't rated this store yet, which is fine
      console.log('No existing rating found for this user.');
    }
  }, [id, isUser]);
 
  useEffect(() => {
    fetchStoreDetails();
    fetchUserRating();
  }, [fetchStoreDetails, fetchUserRating]);


 const handleRatingSubmitted = (newRating, updatedStore) => {
   setUserRating(newRating);
   setStore(updatedStore);
 };


 if (loading) {
   return <div className="loading">Loading store details...</div>;
 }


 if (error) {
   return <div className="alert alert-error">{error}</div>;
 }


 if (!store) {
   return <div className="alert alert-error">Store not found</div>;
 }


 return (
   <div className="container">
     <div className="card">
       <h1>{store.name}</h1>
      
       <div className="form-group">
         <label>Email:</label>
         <p>{store.email}</p>
       </div>

       <div className="form-group">
         <label>Address:</label>
         <p>{store.address}</p>
       </div>

       <div className="form-group">
         <label>Owner:</label>
         <p>{store.owner_name || 'Not assigned'}</p>
       </div>

       <div className="form-group">
         <label>Average Rating:</label>
         <div className="rating">
           {store.average_rating ? (
             <span>{store.average_rating}/5 ⭐ ({store.total_ratings} reviews)</span>
           ) : (
             <span>No ratings yet</span>
           )}
         </div>
       </div>
      
       <div className="form-group">
         <label>Created:</label>
         <p>{new Date(store.created_at).toLocaleDateString()}</p>
       </div>


       <div style={{ marginTop: '20px' }}>
         <Link to="/stores" className="btn btn-primary">
           Back to Stores
         </Link>
         <Link to={`/stores/${store.id}/ratings`} className="btn btn-primary">
           View All Ratings
         </Link>
       </div>
     </div>


     {/* Rating Form for regular users */}
     {isUser && (
       <div className="card">
         <h3>{userRating ? 'Update Your Rating' : 'Rate This Store'}</h3>
         <RatingForm
           storeId={store.id}
           existingRating={userRating}
           onRatingSubmitted={handleRatingSubmitted}
         />
       </div>
     )}
   </div>
 );
};


export default StoreDetail;
