import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';


const UserList = () => {
 const [users, setUsers] = useState([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState('');
 const [filters, setFilters] = useState({
   name: '',
   email: '',
   role: '',
 });
 const [sortConfig, setSortConfig] = useState({ key: 'created_at', direction: 'desc' });
 const [pagination, setPagination] = useState({
   page: 1,
   limit: 10,
   total: 0,
 });
 const { isAdmin } = useAuth();


 const fetchUsers = useCallback(async () => {
   try {
     setLoading(true);
     const params = { ...filters, sortBy: sortConfig.key, sortOrder: sortConfig.direction, page: pagination.page, limit: pagination.limit };
     const response = await usersAPI.getAllUsers(params);
     setUsers(response.data.data.users);
     setPagination(prev => ({ ...prev, total: response.data.data.total }));
   } catch (error) {
     setError('Failed to fetch users');
     console.error('Error fetching users:', error);
   } finally {
     setLoading(false);
   }
 }, [filters, sortConfig, pagination.page, pagination.limit]);

 useEffect(() => {
   if (isAdmin) {
     // Debounce fetching to avoid too many API calls while typing
     const handler = setTimeout(() => {
       fetchUsers();
     }, 500);

     return () => {
       clearTimeout(handler);
     };
   }
 }, [isAdmin, fetchUsers]);

 const handleFilterChange = (e) => {
   setFilters({ ...filters, [e.target.name]: e.target.value });
   setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page on filter change
 };

 const handleSort = (key) => {
   let direction = 'asc';
   if (sortConfig.key === key && sortConfig.direction === 'asc') {
     direction = 'desc';
   }
   setSortConfig({ key, direction });
 };

 const handlePageChange = (newPage) => {
   setPagination(prev => ({ ...prev, page: newPage }));
 };


 const handleDeleteUser = async (userId) => {
   if (!window.confirm('Are you sure you want to delete this user?')) {
     return;
   }


   try {
     await usersAPI.deleteUser(userId);
     setUsers(users.filter(user => user.id !== userId));
   } catch (error) {
     setError('Failed to delete user');
     console.error('Error deleting user:', error);
   }
 };


 if (!isAdmin) {
   return <div className="alert alert-error">Access denied. Admin privileges required.</div>;
 }


 return (
   <div className="container">
     <div className="card">
       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
         <h2>User Management</h2>
         <Link to="/users/create" className="btn">
           Create New User
         </Link>
       </div>


       {error && <div className="alert alert-error">{error}</div>}

       <div className="card" style={{ marginBottom: '20px' }}>
         <h4>Filters</h4>
         <div className="grid grid-3">
           <div className="form-group">
             <input
               type="text"
               name="name"
               placeholder="Filter by Name..."
               value={filters.name}
               onChange={handleFilterChange}
             />
           </div>
           <div className="form-group">
             <input
               type="text"
               name="email"
               placeholder="Filter by Email..."
               value={filters.email}
               onChange={handleFilterChange}
             />
           </div>
           <div className="form-group">
             <select name="role" value={filters.role} onChange={handleFilterChange}>
               <option value="">All Roles</option>
               <option value="admin">Admin</option>
               <option value="store_owner">Store Owner</option>
               <option value="user">User</option>
             </select>
           </div>
         </div>
       </div>

       {loading ? (
         <div className="loading">Loading users...</div>
       ) : (
         users.length === 0 ? (
           <p>No users found.</p>
         ) : (
           <>
             <div style={{ overflowX: 'auto' }}>
               <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                 <thead>
                   <tr style={{ borderBottom: '2px solid #ddd' }} className="sortable-header">
                     <th style={{ padding: '10px', textAlign: 'left' }} onClick={() => handleSort('name')}>
                       Name {sortConfig.key === 'name' && (sortConfig.direction === 'asc' ? '▲' : '▼')}
                     </th>
                     <th style={{ padding: '10px', textAlign: 'left' }} onClick={() => handleSort('email')}>
                       Email {sortConfig.key === 'email' && (sortConfig.direction === 'asc' ? '▲' : '▼')}
                     </th>
                     <th style={{ padding: '10px', textAlign: 'left' }} onClick={() => handleSort('role')}>
                       Role {sortConfig.key === 'role' && (sortConfig.direction === 'asc' ? '▲' : '▼')}
                     </th>
                     <th style={{ padding: '10px', textAlign: 'left' }} onClick={() => handleSort('created_at')}>
                       Created {sortConfig.key === 'created_at' && (
                         sortConfig.direction === 'asc' ? '▲' : '▼'
                       )}
                     </th>
                     <th style={{ padding: '10px', textAlign: 'left' }}>Actions</th>
                   </tr>
                 </thead>
                 <tbody>
                   {users.map((user) => (
                     <tr key={user.id} style={{ borderBottom: '1px solid #eee' }}>
                       <td style={{ padding: '10px' }}>{user.name}</td>
                       <td style={{ padding: '10px' }}>{user.email}</td>
                       <td style={{ padding: '10px', textTransform: 'capitalize' }}>
                         {user.role.replace('_', ' ')}
                       </td>
                       <td style={{ padding: '10px' }}>
                         {new Date(user.created_at).toLocaleDateString()}
                       </td>
                       <td style={{ padding: '10px' }}>
                         <Link to={`/users/${user.id}`} className="btn btn-primary" style={{ marginRight: '5px' }}>
                           View
                         </Link>
                         <Link to={`/users/${user.id}/edit`} className="btn btn-primary" style={{ marginRight: '5px' }}>
                           Edit
                         </Link>
                         <button
                           className="btn btn-danger"
                           onClick={() => handleDeleteUser(user.id)}
                         >
                           Delete
                         </button>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
             <div className="pagination-controls" style={{ marginTop: '20px', textAlign: 'center' }}>
               <button onClick={() => handlePageChange(pagination.page - 1)} disabled={pagination.page <= 1}>Previous</button>
               <span style={{ margin: '0 10px' }}>Page {pagination.page} of {Math.ceil(pagination.total / pagination.limit)}</span>
               <button onClick={() => handlePageChange(pagination.page + 1)} disabled={pagination.page * pagination.limit >= pagination.total}>Next</button>
             </div>
           </>
         )
       )}
     </div>
   </div>
 );
};


export default UserList;
