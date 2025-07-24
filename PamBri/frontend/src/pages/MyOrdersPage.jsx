import React, { useState, useEffect } from 'react';
import { formatPrice } from '../utils/currency';
import { useAuth } from '../context/AuthContext';
import './MyOrdersPage.css'; // Nous créerons ce fichier CSS ensuite

const MyOrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { token } = useAuth();

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/orders/me`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                });

                if (!response.ok) {
                    throw new Error('Impossible de récupérer les commandes.');
                }

                const data = await response.json();
                setOrders(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchOrders();
        }
    }, [token]);

    if (loading) {
        return <div className="orders-container"><p>Chargement de vos commandes...</p></div>;
    }

    if (error) {
        return <div className="orders-container"><p className="error-message">{error}</p></div>;
    }

    return (
        <div className="orders-container">
            <h2>Mes Commandes</h2>
            {orders.length === 0 ? (
                <p>Vous n'avez aucune commande pour le moment.</p>
            ) : (
                <table className="orders-table">
                    <thead>
                        <tr>
                            <th>ID Commande</th>
                            <th>Date</th>
                            <th>Total</th>
                            <th>Statut</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => (
                            <tr key={order.id}>
                                <td>#{order.id}</td>
                                <td>{new Date(order.created_at).toLocaleDateString()}</td>
                                <td>{formatPrice(order.total_price)}</td>
                                <td>{order.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default MyOrdersPage;
