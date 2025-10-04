// File: frontend/src/components/Dashboard.js
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { storesAPI, usersAPI, ratingsAPI } from '../services/api';


const Dashboard = () => {
 const { user, isAdmin, isStoreOwner, isUser } = useAuth();

 const StatCard = ({ title, items }) => (
  <div className="card">
    <h3>{title}</h3>
    {items.map((item, index) => (
      <p key={index}>
        <strong>{item.label}:</strong> {item.value}
      </p>
    ))}
  </div>
 );

 const [stats, setStats] = useState({});
 const [myStores, setMyStores] = useState([]);
 const [myStoresTotal, setMyStoresTotal] = useState(0);
 const [myRatings, setMyRatings] = useState([]);
 const [loading, setLoading] = useState(true);


 const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      if (isAdmin) {
        // Fetch admin statistics
        const [userStats, storeStats, ratingStats] = await Promise.all([
          usersAPI.getUserStatistics(),
          storesAPI.getStoreStatistics(),
          ratingsAPI.getRatingStatistics(),
        ]);
       
        setStats({
          users: userStats.data.data.users,
          stores: storeStats.data.data.stores,
          ratings: ratingStats.data.data.ratings,
        });
      } else if (isStoreOwner) {
        // Fetch store owner's stores
        const response = await storesAPI.getMyStores();
        const ownedStores = response.data.data.stores || [];
        setMyStores(ownedStores);
        setMyStoresTotal(ownedStores.length);
      } else if (isUser) {
        // Fetch user's ratings
        const response = await ratingsAPI.getMyRatings();
        setMyRatings(response.data.data.ratings);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, [isAdmin, isStoreOwner, isUser, user]);
 
  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

 if (loading) {
   return <div className="loading">Loading dashboard...</div>;
 }


 return (
   <div className="container">
     <div className="card">
       <h1>Welcome, {user?.name}!</h1>
       <p>Role: <strong style={{ textTransform: 'capitalize' }}>{user?.role?.replace('_', ' ')}</strong></p>
     </div>


     {/* Admin Dashboard */}
     {isAdmin && (
       <>
         <div className="card">
          <h2>System Statistics</h2>
          <div className="grid">
            <StatCard title="Users" items={[
              { label: 'Total', value: stats.users?.total_users || 0 },
              { label: 'Admins', value: stats.users?.admin_count || 0 },
              { label: 'Store Owners', value: stats.users?.store_owner_count || 0 },
              { label: 'Regular Users', value: stats.users?.regular_user_count || 0 },
            ]} />
            <StatCard title="Stores" items={[
              { label: 'Total', value: stats.stores?.total_stores || 0 },
              { label: 'With Owners', value: stats.stores?.stores_with_owners || 0 },
              { label: 'Without Owners', value: stats.stores?.stores_without_owners || 0 },
            ]} />
            <StatCard title="Ratings" items={[
              { label: 'Total', value: stats.ratings?.total_ratings || 0 },
              { label: 'Average Rating', value: stats.ratings?.average_rating || 'N/A' },
            ]} />
          </div>
         </div>


         <div className="card">
           <h2>Quick Actions</h2>
           <div className="quick-actions">
             <Link to="/users" className="btn btn-primary">Manage Users</Link>
             <Link to="/users/create" className="btn btn-primary">Create User</Link>
             <Link to="/stores" className="btn btn-primary">Manage Stores</Link>
             <Link to="/stores/create" className="btn btn-primary">Create Store</Link>
           </div>
         </div>
       </>
     )}


     {/* Store Owner Dashboard */}
     {isStoreOwner && (
       <>
         <div className="card">
           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
             <h2>My Stores</h2>
             <p><strong>Total Owned:</strong> {myStoresTotal}</p>
           </div>
           {myStores.length === 0 ? (
             <p>You don't own any stores yet.</p>
           ) : (
             <div className="grid">
               {myStores.map((store) => (
                 <div key={store.id} className="card">
                   <h3>{store.name}</h3>
                   <p><strong>Email:</strong> {store.email}</p>
                   <p><strong>Address:</strong> {store.address}</p>
                   <div className="rating">
                     <strong>Rating:</strong> {store.average_rating ? `${store.average_rating}/5` : 'No ratings'}
                     {store.total_ratings && (
                       <span> ({store.total_ratings} reviews)</span>
                     )}
                   </div>
                   <div style={{ marginTop: '10px' }}>
                     <Link to={`/stores/${store.id}`} className=" btn btn-primary">View Details</Link>
                     <Link to={`/stores/${store.id}/ratings`} className="btn btn-primary">View Ratings</Link>
                   </div>
                 </div>
               ))}
             </div>
           )}
         </div>


         <div className="card" >
           <h2>Quick Actions</h2>
           <div >
             <Link to="/stores" className="btn">Browse All Stores</Link>
           </div>
         </div>
       </>
     )}


     {/* Regular User Dashboard */}
     {isUser && (
       <>
         <div className="card">
           <h2>My Recent Ratings</h2>
           {myRatings.length === 0 ? (
             <p>You haven't rated any stores yet.</p>
           ) : (
             <div>
               {myRatings.slice(0, 5).map((rating) => (
                 <div key={rating.id} className="card" style={{ marginBottom: '10px' }}>
                   <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                     <div>
                       <strong>{rating.store_name}</strong>
                       <div className="rating">{'⭐'.repeat(rating.rating)} ({rating.rating}/5)</div>
                       {rating.comment && <p style={{ margin: '5px 0', fontSize: '14px' }}>{rating.comment}</p>}
                     </div>
                     <div>
                       <Link to={`/stores/${rating.store_id}`} className="btn">View Store</Link>
                     </div>
                   </div>
                 </div>
               ))}
               {myRatings.length > 5 && (
                 <Link to="/ratings/my-ratings" className="btn btn-primary">View All My Ratings</Link>
               )}
             </div>
           )}
         </div>


         <div className="card ">
           <h2>Quick Actions</h2>
           <br />
           <div>
             <Link to="/stores" className="btn">Browse Stores</Link>
             <Link to="/ratings/my-ratings" className="btn btn-primary">My Ratings</Link>
           </div>
         </div>
       </>
     )}
   </div>
 );
};


export default Dashboard;
