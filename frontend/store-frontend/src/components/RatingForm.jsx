// File: frontend/src/components/RatingForm.js
import React, { useState } from 'react';
import { ratingsAPI } from '../services/api';


const RatingForm = ({ storeId, existingRating, onRatingSubmitted }) => {
 const [formData, setFormData] = useState({
   rating: existingRating?.rating || 5,
   comment: existingRating?.comment || '',
 });
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState('');
 const [message, setMessage] = useState('');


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

   const ratingValue = parseInt(formData.rating);
   if (isNaN(ratingValue) || ratingValue < 1 || ratingValue > 5) {
     setError('Please select a rating between 1 and 5.');
     setLoading(false);
     return;
   }


   try {
     const submitData = {
       storeId: parseInt(storeId),
       rating: parseInt(formData.rating),
       comment: formData.comment,
     };

     const response = await ratingsAPI.submitRating(submitData);


     setMessage(existingRating ? 'Rating updated successfully!' : 'Rating submitted successfully!');
    
     if (onRatingSubmitted) {
       const { rating, store } = response.data.data;
       onRatingSubmitted(rating, store);
     }
   } catch (error) {
     setError(error.response?.data?.message || 'Failed to submit rating');
   } finally {
     setLoading(false);
   }
 };


 return (
   <div>
     {message && <div className="alert alert-success">{message}</div>}
     {error && <div className="alert alert-error">{error}</div>}
    
     <form onSubmit={handleSubmit}>
       <div className="form-group">
         <label htmlFor="rating">Rating (1-5 stars):</label>
         <select
           id="rating"
           name="rating"
           value={formData.rating}
           onChange={handleChange}
           required
         >
           <option value={1}>1 ⭐</option>
           <option value={2}>2 ⭐⭐</option>
           <option value={3}>3 ⭐⭐⭐</option>
           <option value={4}>4 ⭐⭐⭐⭐</option>
           <option value={5}>5 ⭐⭐⭐⭐⭐</option>
         </select>
       </div>
      
       <div className="form-group">
         <label htmlFor="comment">Comment (Optional):</label>
         <textarea
           id="comment"
           name="comment"
           value={formData.comment}
           onChange={handleChange}
           rows={4}
           placeholder="Share your experience with this store..."
         />
       </div>
      
       <button type="submit" className="btn btn-primary" disabled={loading}>
         {loading ? 'Submitting...' : (existingRating ? 'Update Rating' : 'Submit Rating')}
       </button>
     </form>
   </div>
 );
};


export default RatingForm;
