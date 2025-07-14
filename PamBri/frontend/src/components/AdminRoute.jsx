import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import AdminNavigation from './admin/AdminNavigation';
import './admin/AdminLayout.css';

const AdminRoute = () => {
    const { isAuthenticated, user, loading } = useContext(AuthContext);

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '2rem' }}>Chargement...</div>;
    }

    if (!isAuthenticated || !user || !user.is_admin) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="admin-layout">
            <AdminNavigation />
            <main className="admin-content">
                <Outlet />
            </main>
        </div>
    );
};

export default AdminRoute;
