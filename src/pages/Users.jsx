import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { 
  MdEdit, 
  MdDelete, 
  MdVisibility, 
  MdBlock, 
  MdRefresh, 
  MdArrowUpward, 
  MdArrowDownward,
  MdSort,
  MdCheckCircle,
  MdSearch,
  MdAdd,
  MdClose
} from 'react-icons/md';

const Users = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  // Changed default sort key from 'name' to 'id'
  const [sortConfig, setSortConfig] = useState({ key: 'id', direction: 'asc' });
  
  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', phone: '', plan: 'Free', status: 'Active' });
  const [addingUser, setAddingUser] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error: supabaseError } = await supabase
        .from('users')
        .select('id, name, phone, plan, status, total_tokens_used, total_daily_messages, total_messages');

      if (supabaseError) throw supabaseError;
      
      setUsers(data || []);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      setAddingUser(true);
      const { data, error } = await supabase
        .from('users')
        .insert([newUser])
        .select();

      if (error) throw error;
      
      setIsAddModalOpen(false);
      setNewUser({ name: '', phone: '', plan: 'Free', status: 'Active' });
      fetchUsers();
    } catch (err) {
      alert('Error adding user: ' + err.message);
    } finally {
      setAddingUser(false);
    }
  };

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const filteredUsers = useMemo(() => {
    return users.filter(user => 
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone?.includes(searchTerm)
    );
  }, [users, searchTerm]);

  const sortedUsers = useMemo(() => {
    let sortableUsers = [...filteredUsers];
    if (sortConfig.key !== null) {
      sortableUsers.sort((a, b) => {
        const aValue = a[sortConfig.key] ?? '';
        const bValue = b[sortConfig.key] ?? '';
        
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
        }

        const strA = String(aValue).toLowerCase();
        const strB = String(bValue).toLowerCase();
        
        if (strA < strB) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (strA > strB) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableUsers;
  }, [filteredUsers, sortConfig]);

  const getStatusColor = (status) => {
    if (!status) return 'bg-gray-100 text-gray-700';
    switch (status.toLowerCase()) {
      case 'active': return 'bg-green-100 text-green-700';
      case 'suspended': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const handleView = (userId) => {
    navigate(`/users/${userId}`);
  };

  const handleEdit = (user) => {
    alert(`Editing user: ${user.name}`);
  };

  const handleToggleStatus = async (user) => {
    const isCurrentlyActive = user.status?.toLowerCase() === 'active';
    const newStatus = isCurrentlyActive ? 'suspended' : 'active';
    const confirmMsg = `Are you sure you want to ${isCurrentlyActive ? 'suspend' : 'activate'} ${user.name}?`;
    
    if (window.confirm(confirmMsg)) {
      try {
        const { error } = await supabase
          .from('users')
          .update({ status: newStatus })
          .eq('id', user.id);

        if (error) throw error;
        fetchUsers();
      } catch (err) {
        alert('Error updating status: ' + err.message);
      }
    }
  };

  const handleDelete = async (user) => {
    if (window.confirm(`Permanently delete ${user.name}? This cannot be undone.`)) {
      try {
        const { error } = await supabase
          .from('users')
          .delete()
          .eq('id', user.id);

        if (error) throw error;
        setUsers(users.filter(u => u.id !== user.id));
      } catch (err) {
        alert('Error deleting user: ' + err.message);
      }
    }
  };

  const SortIcon = ({ columnKey }) => {
    if (sortConfig.key !== columnKey) return <MdSort className="text-gray-300" />;
    return sortConfig.direction === 'asc' ? <MdArrowUpward className="text-blue-600" /> : <MdArrowDownward className="text-blue-600" />;
  };

  const ThSortable = ({ label, columnKey, align = 'left' }) => (
    <th 
      className={`px-6 py-4 text-sm font-semibold text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors ${align === 'right' ? 'text-right' : ''}`}
      onClick={() => requestSort(columnKey)}
    >
      <div className={`flex items-center gap-1 ${align === 'right' ? 'justify-end' : ''}`}>
        {label}
        <SortIcon columnKey={columnKey} />
      </div>
    </th>
  );

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">User Management</h1>
          <p className="text-sm text-gray-500">View and manage your application users</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search name or phone..."
              className="pl-10 pr-4 py-2 w-full border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={fetchUsers}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
            title="Refresh Data"
          >
            <MdRefresh size={20} className={loading ? 'animate-spin' : ''} />
          </button>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 text-sm whitespace-nowrap"
          >
            <MdAdd size={20} /> Add User
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg">
          Error: {error}. Make sure your Supabase table 'users' exists and columns match.
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-20 text-center text-gray-500">
              <div className="animate-spin inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mb-4"></div>
              <p>Fetching users from Supabase...</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <ThSortable label="ID" columnKey="id" />
                  <ThSortable label="Name" columnKey="name" />
                  <ThSortable label="Plan" columnKey="plan" />
                  <ThSortable label="Status" columnKey="status" />
                  <ThSortable label="Tokens Used" columnKey="total_tokens_used" />
                  <ThSortable label="Daily Msgs" columnKey="total_daily_messages" />
                  <ThSortable label="Total Msgs" columnKey="total_messages" />
                  <th className="px-6 py-4 text-sm font-semibold text-gray-600 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sortedUsers.length > 0 ? (
                  sortedUsers.map((user, index) => (
                    <tr key={user.id || user.phone || index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {user.id}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">{user.name || 'N/A'}</div>
                        <div className="text-sm text-gray-500">{user.phone || 'No phone'}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{user.plan || 'Free'}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}>
                          {user.status || 'Unknown'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {user.total_tokens_used?.toLocaleString() || 0}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {user.total_daily_messages || 0}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 font-semibold text-gray-900">
                        {user.total_messages || 0}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => handleView(user.id)}
                            className="p-2 text-gray-400 hover:text-blue-600 transition-colors" 
                            title="View Details"
                          >
                            <MdVisibility size={20} />
                          </button>
                          <button 
                            onClick={() => handleEdit(user)}
                            className="p-2 text-gray-400 hover:text-green-600 transition-colors" 
                            title="Edit"
                          >
                            <MdEdit size={20} />
                          </button>
                          <button 
                            onClick={() => handleToggleStatus(user)}
                            className={`p-2 transition-colors ${user.status?.toLowerCase() === 'active' ? 'text-gray-400 hover:text-orange-600' : 'text-green-500 hover:text-green-700'}`} 
                            title={user.status?.toLowerCase() === 'active' ? 'Suspend' : 'Activate'}
                          >
                            {user.status?.toLowerCase() === 'active' ? <MdBlock size={20} /> : <MdCheckCircle size={20} />}
                          </button>
                          <button 
                            onClick={() => handleDelete(user)}
                            className="p-2 text-gray-400 hover:text-red-600 transition-colors" 
                            title="Delete"
                          >
                            <MdDelete size={20} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="px-6 py-10 text-center text-gray-500">
                      {searchTerm ? 'No users matching your search.' : 'No users found in your Supabase table.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add User Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="text-lg font-bold text-gray-800">Add New User</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-1">
                <MdClose size={24} />
              </button>
            </div>
            <form onSubmit={handleAddUser} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  placeholder="John Doe"
                  value={newUser.name}
                  onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  placeholder="+91 9876543210"
                  value={newUser.phone}
                  onChange={(e) => setNewUser({...newUser, phone: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Plan</label>
                  <select
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                    value={newUser.plan}
                    onChange={(e) => setNewUser({...newUser, plan: e.target.value})}
                  >
                    <option value="Free">Free</option>
                    <option value="Basic">Basic</option>
                    <option value="Premium">Premium</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Initial Status</label>
                  <select
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                    value={newUser.status}
                    onChange={(e) => setNewUser({...newUser, status: e.target.value})}
                  >
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 font-semibold text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingUser}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold text-sm transition-colors disabled:opacity-50"
                >
                  {addingUser ? 'Adding...' : 'Add User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
