import React, { useState, useEffect } from 'react';
import './AdminDashboard.css'; 
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUsers, faBoxOpen, faShoppingCart, faDollarSign } from '@fortawesome/free-solid-svg-icons';
import { formatPrice } from '../../utils/currency';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    setError('Accès non autorisé. Veuillez vous connecter.');
                    setLoading(false);
                    return;
                }

                const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/stats/`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    throw new Error('Erreur lors de la récupération des statistiques.');
                }

                const data = await response.json();
                setStats(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) {
        return <div className="dashboard-container"><p>Chargement des statistiques...</p></div>;
    }

    if (error) {
        return <div className="dashboard-container error-message"><p>{error}</p></div>;
    }

    return (
        <div className="dashboard-container">
            <h2>Tableau de Bord</h2>
            <p>Aperçu en temps réel des performances de votre boutique.</p>
            
            <div className="stats-grid">
                <div className="stat-card users">
                    <FontAwesomeIcon icon={faUsers} className="card-icon" />
                    <h3>Utilisateurs Total</h3>
                    <p className="stat-value">{stats.total_users}</p>
                </div>
                <div className="stat-card products">
                    <FontAwesomeIcon icon={faBoxOpen} className="card-icon" />
                    <h3>Produits en Stock</h3>
                    <p className="stat-value">{stats.total_products}</p>
                </div>
                <div className="stat-card orders">
                    <FontAwesomeIcon icon={faShoppingCart} className="card-icon" />
                    <h3>Commandes Reçues</h3>
                    <p className="stat-value">{stats.total_orders}</p>
                </div>
                <div className="stat-card revenue">
                    <FontAwesomeIcon icon={faDollarSign} className="card-icon" />
                    <h3>Revenu Total</h3>
                    <p className="stat-value">{formatPrice(stats.total_revenue)}</p>
                </div>
            </div>

            {/* Vous pouvez ajouter d'autres sections ici, comme les dernières commandes, les produits populaires, etc. */}
        </div>
    );
};

export default AdminDashboard;
