import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import './OrderHistory.css';

const OrderHistory = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const { token } = useContext(AuthContext);
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

    useEffect(() => {
        if (token) {
            fetch(`${API_BASE_URL}/orders/me`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            })
            .then(res => res.json())
            .then(data => {
                setOrders(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Erreur lors de la récupération des commandes:", err);
                setLoading(false);
            });
        }
    }, [token]);

    if (loading) {
        return <p>Chargement de l'historique des commandes...</p>;
    }

    // Tri des commandes par date décroissante
    const sortedOrders = [...orders].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    // Badge de statut
    const getStatusBadge = (status) => {
        let color = '#aaa';
        if (status.toLowerCase().includes('pay')) color = '#4CAF50';
        else if (status.toLowerCase().includes('attente')) color = '#f39c12';
        else if (status.toLowerCase().includes('livrée')) color = '#3498db';
        else if (status.toLowerCase().includes('problème')) color = '#e74c3c';
        return <span style={{background: color, color: '#fff', borderRadius: '12px', padding: '2px 10px', fontSize: '0.95em', marginLeft: 8}}>{status}</span>;
    };

    const handleViewDetails = (order) => {
        // Redirige vers la page de confirmation ou de détail (à adapter selon ta navigation)
        window.location.href = `/order-confirmation/${order.id}`;
    };

    return (
        <div className="order-history">
            <h2>Mes Commandes</h2>
            {sortedOrders.length === 0 ? (
                <p>Vous n'avez encore passé aucune commande.</p>
            ) : (
                <div className="orders-list">
                    {sortedOrders.map(order => (
                        <div key={order.id} className="order-card">
                            <div className="order-card-header">
                                <span>Commande n°{order.id}</span>
                                <span>{new Date(order.created_at).toLocaleDateString()}</span>
                            </div>
                            <div className="order-card-body">
                                <p><strong>Total:</strong> {Math.round(order.total_amount)} FCFA</p>
                                <p><strong>Statut:</strong> {getStatusBadge(order.status)}</p>
                                <button className="btn-details" onClick={() => handleViewDetails(order)} style={{marginTop:8}}>Voir détails</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default OrderHistory;
