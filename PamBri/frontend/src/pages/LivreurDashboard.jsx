import React, { useState, useEffect } from 'react';
import { getAvailableOrders, getMyOrders, takeOrder, updateOrderStatus } from '../services/deliveryService';

const LivreurDashboard = () => {
  const [availableOrders, setAvailableOrders] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const [availableRes, myOrdersRes] = await Promise.all([
        getAvailableOrders(),
        getMyOrders(),
      ]);
      setAvailableOrders(availableRes.data);
      setMyOrders(myOrders.data);
      setError(null);
    } catch (err) {
      setError('Impossible de charger les commandes. Veuillez réessayer.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleTakeOrder = async (orderId) => {
    try {
      await takeOrder(orderId);
      fetchOrders(); // Re-fetch orders to update the lists
    } catch (err) {
      setError('Impossible de prendre la commande.');
      console.error(err);
    }
  };

  const handleUpdateStatus = async (orderId, status) => {
    try {
      await updateOrderStatus(orderId, status);
      fetchOrders(); // Re-fetch orders to update the lists
    } catch (err) {
      setError('Impossible de mettre à jour le statut.');
      console.error(err);
    }
  };

  if (loading) {
    return <div className="text-center p-8">Chargement des commandes...</div>;
  }

  if (error) {
    return <div className="text-center p-8 text-red-500">{error}</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Tableau de Bord Livreur</h1>

      {/* Section des commandes disponibles */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Commandes Disponibles</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {availableOrders.length > 0 ? (
            availableOrders.map((order) => (
              <div key={order.id} className="border p-4 rounded-lg shadow-md">
                <h3 className="font-bold">Commande #{order.id}</h3>
                <p><strong>Adresse :</strong> {order.shipping_address}</p>
                <p><strong>Total :</strong> {order.total_amount} €</p>
                <button 
                  onClick={() => handleTakeOrder(order.id)}
                  className="mt-4 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                >
                  Prendre la commande
                </button>
              </div>
            ))
          ) : (
            <p>Aucune commande disponible pour le moment.</p>
          )}
        </div>
      </div>

      {/* Section de mes livraisons */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Mes Livraisons en Cours</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {myOrders.length > 0 ? (
            myOrders.map((order) => (
              <div key={order.id} className="border p-4 rounded-lg shadow-md bg-gray-50">
                <h3 className="font-bold">Commande #{order.id}</h3>
                <p><strong>Adresse :</strong> {order.shipping_address}</p>
                <p><strong>Statut actuel :</strong> <span className="font-semibold">{order.status}</span></p>
                <div className="mt-4">
                  <select 
                    onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                    defaultValue={order.status}
                    className="border rounded p-2"
                  >
                    <option value="out_for_delivery">En cours de livraison</option>
                    <option value="delivered">Livrée</option>
                    <option value="cancelled">Annulée</option>
                  </select>
                </div>
              </div>
            ))
          ) : (
            <p>Vous n'avez aucune livraison en cours.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default LivreurDashboard;
