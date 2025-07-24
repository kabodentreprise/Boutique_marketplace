import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import './AdminNavigation.css';

const AdminNavigation = () => {
    return (
        <aside className="admin-sidebar">
            <div className="admin-nav-header">
                <h2>Administration</h2>
            </div>
            <nav>
                <div className="admin-nav-links">
                    <NavLink to="/dashboard" end className={({ isActive }) => isActive ? 'active' : ''}>
                        <i className="fas fa-tachometer-alt nav-icon"></i>
                        <span>Tableau de Bord</span>
                    </NavLink>
                    <NavLink to="/dashboard/products" className={({ isActive }) => isActive ? 'active' : ''}>
                        <i className="fas fa-box-open nav-icon"></i>
                        <span>Gestion des Produits</span>
                    </NavLink>
                    <NavLink to="/dashboard/stock" className={({ isActive }) => isActive ? 'active' : ''}>
                        <i className="fas fa-warehouse nav-icon"></i>
                        <span>Gestion des Stocks</span>
                    </NavLink>
                    <NavLink to="/dashboard/categories" className={({ isActive }) => isActive ? 'active' : ''}>
                        <i className="fas fa-sitemap nav-icon"></i>
                        <span>Gestion des Catégories</span>
                    </NavLink>
                    <NavLink to="/dashboard/orders" className={({ isActive }) => isActive ? 'active' : ''}>
                        <i className="fas fa-receipt nav-icon"></i>
                        <span>Gestion des Commandes</span>
                    </NavLink>
                    <NavLink to="/dashboard/shipping" className={({ isActive }) => isActive ? 'active' : ''}>
                        <i className="fas fa-truck nav-icon"></i>
                        <span>Gestion des Livraisons</span>
                    </NavLink>
                    <NavLink to="/dashboard/users" className={({ isActive }) => isActive ? 'active' : ''}>
                        <i className="fas fa-users-cog nav-icon"></i>
                        <span>Gestion des Utilisateurs</span>
                    </NavLink>
                    <div className="shop-link">
                        <Link to="/">
                            <i className="fas fa-store nav-icon"></i>
                            <span>Voir la Boutique</span>
                        </Link>
                    </div>
                </div>
            </nav>
        </aside>
    );
};

export default AdminNavigation;
