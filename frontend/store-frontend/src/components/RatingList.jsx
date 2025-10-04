// File: frontend/src/components/RatingList.js
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ratingsAPI, storesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';


const RatingList = () => {
 const { storeId } = useParams();
 const [ratings, setRatings] = useState([]);
 const [store, setStore] = useState(null);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState('');
 const { user, isAdmin } = useAuth();


 const fetchStoreRatings = useCallback(async () => {
    try {
      const response = await ratingsAPI.getStoreRatings(storeId);
      setRatings(response.data.data.ratings);
    } catch (error) {
      setError('Failed to fetch ratings');
      console.error('Error fetching ratings:', error);
    } finally {
      setLoading(false);
    }
  }, [storeId]);
 
  const fetchStoreDetails = useCallback(async () => {
    if (!storeId) return;
    try {
      const response = await storesAPI.getStoreById(storeId);
      setStore(response.data.data.store);
    } catch (error) {
      console.error('Error fetching store details:', error);
    }
  }, [storeId]);
 
  const fetchMyRatings = useCallback(async () => {
    try {
      const response = await ratingsAPI.getMyRatings();
      setRatings(response.data.data.ratings);
    } catch (error)
 {
      setError('Failed to fetch your ratings');
      console.error('Error fetching ratings:', error);
    } finally {
      setLoading(false);
    }
  }, []);
 
  useEffect(() => {
    if (storeId) {
      fetchStoreRatings();
      fetchStoreDetails();
    } else {
      fetchMyRatings();
    }
  }, [storeId, fetchStoreRatings, fetchStoreDetails, fetchMyRatings]);


 const handleDeleteRating = async (ratingId) => {
   if (!window.confirm('Are you sure you want to delete this rating?')) {
     return;
   }


   try {
     await ratingsAPI.deleteRating(ratingId);
     setRatings(ratings.filter(rating => rating.id !== ratingId));
   } catch (error) {
     setError('Failed to delete rating');
     console.error('Error deleting rating:', error);
   }
 };


 const renderStars = (rating) => {
   return '⭐'.repeat(rating);
 };


 if (loading) {
   return <div className="loading">Loading ratings...</div>;
 }


 return (
   <div className="container">
     <div className="card">
       <h2>
         {storeId ? `Ratings for ${store?.name || 'Store'}` : 'My Ratings'}
       </h2>
      
       {storeId && store && (
         <div style={{ marginBottom: '20px' }}>
           <Link to={`/stores/${storeId}`} className="btn">
             Back to Store Details
           </Link>
         </div>
       )}


       {error && <div className="alert alert-error">{error}</div>}


       {ratings.length === 0 ? (
         <p>No ratings found.</p>
       ) : (
         <div>
           {ratings.map((rating) => (
             <div key={rating.id} className="card" style={{ marginBottom: '15px' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                 <div style={{ flex: 1 }}>
                   <div className="rating" style={{ fontSize: '18px', marginBottom: '10px' }}>
                     {renderStars(rating.rating)} ({rating.rating}/5)
                   </div>
                  
                   {rating.comment && (
                     <p style={{ marginBottom: '10px' }}>{rating.comment}</p>
                   )}
                  
                   <div style={{ fontSize: '14px', color: '#666' }}>
                     <p>
                       <strong>By:</strong> {rating.user_name}
                       {!storeId && rating.store_name && (
                         <span> | <strong>Store:</strong> {rating.store_name}</span>
                       )}
                     </p>
                     <p>
                       <strong>Date:</strong> {new Date(rating.created_at).toLocaleDateString()}
                       {rating.updated_at !== rating.created_at && (
                         <span> (Updated: {new Date(rating.updated_at).toLocaleDateString()})</span>
                       )}
                     </p>
                   </div>
                 </div>
                
                 <div>
                   {(user?.id === rating.user_id || isAdmin) && (
                     <button
                       className="btn btn-danger"
                       onClick={() => handleDeleteRating(rating.id)}
                       style={{ marginLeft: '10px' }}
                     >
                       Delete
                     </button>
                   )}
                 </div>
               </div>
             </div>
           ))}
         </div>
       )}
     </div>
   </div>
 );
};


export default RatingList;
