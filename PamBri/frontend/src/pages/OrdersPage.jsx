import React, { useState, useEffect, useContext } from 'react';
import { formatPrice } from '../utils/currency';
import { AuthContext } from '../context/AuthContext';
import './OrdersPage.css';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useContext(AuthContext);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!token) {
        setError('Vous devez être connecté pour voir vos commandes.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/orders/me`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Erreur lors de la récupération des commandes.');
        }

        const data = await response.json();
        setOrders(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [token]);

  if (loading) {
    return <div className="orders-page">Chargement des commandes...</div>;
  }

  if (error) {
    return <div className="orders-page error">{error}</div>;
  }

  return (
    <div className="orders-page">
      <h1>Mes Commandes</h1>
      {orders.length === 0 ? (
        <p>Vous n'avez aucune commande pour le moment.</p>
      ) : (
        <div className="orders-list">
          {orders.map(order => (
            <div key={order.id} className="order-card">
              <h2>Commande #{order.id}</h2>
              <p><strong>Date :</strong> {new Date(order.created_at).toLocaleDateString()}</p>
              <p><strong>Total :</strong> {formatPrice(order.total_price)}</p>
              <p><strong>Statut :</strong> En cours</p> {/* Note: Le statut n'est pas dans le modèle actuel */}
              <ul>
                {order.items.map(item => (
                  <li key={item.id}>{item.product.name} - {item.quantity} x {formatPrice(item.price)}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;