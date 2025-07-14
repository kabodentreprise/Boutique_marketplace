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

    return (
        <div className="order-history">
            <h2>Mes Commandes</h2>
            {orders.length === 0 ? (
                <p>Vous n'avez encore passé aucune commande.</p>
            ) : (
                <div className="orders-list">
                    {orders.map(order => (
                        <div key={order.id} className="order-card">
                            <div className="order-card-header">
                                <span>Commande n°{order.id}</span>
                                <span>{new Date(order.created_at).toLocaleDateString()}</span>
                            </div>
                            <div className="order-card-body">
                                <p><strong>Total:</strong> {Math.round(order.total_amount)} FCFA</p>
                                <p><strong>Statut:</strong> {order.status}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default OrderHistory;
