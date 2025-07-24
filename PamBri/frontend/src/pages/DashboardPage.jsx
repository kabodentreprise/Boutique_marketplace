import React, { useContext, useEffect } from 'react';
import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { ProductContext } from '../context/ProductContext';
import { formatPrice } from '../utils/currency';
import './DashboardPage.css';

const DashboardPage = () => {
    const { products, fetchProducts, loading, error } = useContext(ProductContext);

    useEffect(() => {
        // On charge tous les produits pour l'admin
        fetchProducts(1, 100); // Charge jusqu'à 100 produits
    }, [fetchProducts]);

    return (
        <div className="dashboard-layout">
            <aside className="dashboard-sidebar">
                <h2 className="sidebar-title">Admin</h2>
                <nav>
                    <NavLink to="/dashboard/products" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
                        <i className="fas fa-box"></i>
                        <span>Gestion des Produits</span>
                    </NavLink>
                    <NavLink to="/dashboard/categories" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
                        <i className="fas fa-tags"></i>
                        <span>Gestion des Catégories</span>
                    </NavLink>
                    <NavLink to="/dashboard/users" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
                        <i className="fas fa-users"></i>
                        <span>Gestion des Utilisateurs</span>
                    </NavLink>
                    <NavLink to="/dashboard/orders" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
                        <i className="fas fa-receipt"></i>
                        <span>Gestion des Commandes</span>
                    </NavLink>
                </nav>
            </aside>
            <main className="dashboard-content">
                {loading && <p>Chargement des produits...</p>}
                {error && <p className="text-danger">Erreur: {error}</p>}
                {!loading && !error && (
                    <div className="container">
                        <h1 className="my-4">Tableau de Bord Administrateur</h1>
                        
                        <h2 className="my-3">Gestion des Produits</h2>
                        <button className="btn btn-success mb-3">Ajouter un Produit</button>

                        <table className="table table-striped">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nom</th>
                                    <th>Prix</th>
                                    <th>Quantité</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map(product => (
                                    <tr key={product.id}>
                                        <td>{product.id}</td>
                                        <td>{product.name}</td>
                                        <td>{formatPrice(product.price)}</td>
                                        <td>{product.quantity}</td>
                                        <td>
                                            <button className="btn btn-sm btn-primary me-2">Modifier</button>
                                            <button className="btn btn-sm btn-danger">Supprimer</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <Outlet />
            </main>
        </div>
    );
};

export default DashboardPage;
