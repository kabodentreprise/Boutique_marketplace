import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import './UserManager.css';

const UserManager = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { token } = useContext(AuthContext);

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                                const response = await fetch(`${API_BASE_URL}/api/admin/users`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (!response.ok) {
                    throw new Error('Failed to fetch users');
                }
                const data = await response.json();
                setUsers(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchUsers();
        }
    }, [token, API_BASE_URL]);

        const handleStatusChange = async (userId, isActive) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/users/${userId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ is_active: isActive })
            });
            if (!response.ok) {
                throw new Error('Failed to update status');
            }
            setUsers(users.map(user => user.id === userId ? { ...user, is_active: isActive } : user));
        } catch (err) {
            setError(err.message);
        }
    };

    const handleRoleChange = async (userId, isAdmin) => {
        try {
                        const response = await fetch(`${API_BASE_URL}/api/admin/users/${userId}/role`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ is_admin: isAdmin })
            });
            if (!response.ok) {
                throw new Error('Failed to update role');
            }
            setUsers(users.map(user => user.id === userId ? { ...user, is_admin: isAdmin } : user));
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDeleteUser = async (userId) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
            try {
                                const response = await fetch(`${API_BASE_URL}/api/admin/users/${userId}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (!response.ok) {
                    throw new Error('Failed to delete user');
                }
                setUsers(users.filter(user => user.id !== userId));
            } catch (err) {
                setError(err.message);
            }
        }
    };

    if (loading) return <div>Chargement des utilisateurs...</div>;
    if (error) return <div>Erreur: {error}</div>;

    return (
        <div className="user-manager">
            <h2>Gestion des Utilisateurs</h2>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Email</th>
                        <th>Nom Complet</th>
                        <th>Statut</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(user => (
                        <tr key={user.id}>
                            <td>{user.id}</td>
                            <td>{user.email}</td>
                                                        <td>{user.full_name || 'N/A'}</td>
                            <td>
                                <span className={`status-badge ${user.is_active ? 'status-active' : 'status-blocked'}`}>
                                    {user.is_active ? 'Actif' : 'Bloqué'}
                                </span>
                            </td>
                            <td className="actions-container">
                                <select value={user.is_admin.toString()} onChange={(e) => handleRoleChange(user.id, e.target.value === 'true')}>
                                    <option value="false">Utilisateur</option>
                                    <option value="true">Admin</option>
                                </select>
                                                                <button 
                                    className={`action-btn ${user.is_active ? 'block-btn' : 'unblock-btn'}`}
                                    onClick={() => handleStatusChange(user.id, !user.is_active)}
                                >
                                    {user.is_active ? 'Bloquer' : 'Activer'}
                                </button>
                                <button className="action-btn delete-btn" onClick={() => handleDeleteUser(user.id)}>Supprimer</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default UserManager;
