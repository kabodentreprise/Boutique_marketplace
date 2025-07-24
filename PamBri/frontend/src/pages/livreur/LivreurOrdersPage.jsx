import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import './LivreurOrdersPage.css'; // Assurez-vous de créer ce fichier CSS

const LivreurOrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newStatus, setNewStatus] = useState('');
    const { token } = useContext(AuthContext);
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

    const fetchAssignedOrders = () => {
        if (!token) return;
        setLoading(true);
        fetch(`${API_BASE_URL}/api/livreur/orders/`, {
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
            console.error("Erreur lors de la récupération des commandes assignées:", err);
            setLoading(false);
        });
    };

    useEffect(() => {
        fetchAssignedOrders();
    }, [token]);

    const handleOpenModal = (order) => {
        setSelectedOrder(order);
        setNewStatus(order.status);
        setIsModalOpen(true);
    };

    const handleUpdateStatus = (e) => {
        e.preventDefault();
        if (!selectedOrder || !newStatus) return;

        fetch(`${API_BASE_URL}/api/livreur/orders/${selectedOrder.id}/status`,
        {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ status: newStatus }),
        })
        .then(res => {
            if (!res.ok) {
                throw new Error('La mise à jour du statut a échoué.');
            }
            return res.json();
        })
        .then(() => {
            alert('Statut de la commande mis à jour!');
            setIsModalOpen(false);
            fetchAssignedOrders(); // Refresh list
        })
        .catch(err => {
            console.error("Erreur lors de la mise à jour du statut:", err);
            alert(err.message);
        });
    };

    if (loading) {
        return <p>Chargement de vos livraisons...</p>;
    }

    return (
        <div className="livreur-orders-page">
            <h2>Mes Livraisons</h2>
            {orders.length === 0 ? (
                <p>Aucune livraison ne vous est actuellement assignée.</p>
            ) : (
                <table className="orders-table">
                    <thead>
                        <tr>
                            <th>ID Commande</th>
                            <th>Client</th>
                            <th>Adresse de livraison</th>
                            <th>Statut</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => (
                            <tr key={order.id}>
                                <td>{order.id}</td>
                                <td>{order.owner.email}</td>
                                <td>{order.shipping_address}</td>
                                <td className={`status-${order.status.toLowerCase()}`}>{order.status}</td>
                                <td>
                                    <button onClick={() => handleOpenModal(order)} className="btn-primary">Mettre à jour</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {isModalOpen && selectedOrder && (
                <div className="modal-backdrop">
                    <div className="modal-content">
                        <h3>Mettre à jour la commande #{selectedOrder.id}</h3>
                        <form onSubmit={handleUpdateStatus}>
                            <div className="form-group">
                                <label htmlFor="status">Nouveau statut</label>
                                <select id="status" value={newStatus} onChange={e => setNewStatus(e.target.value)} required>
                                    <option value="en préparation">En préparation</option>
                                    <option value="en cours de livraison">En cours de livraison</option>
                                    <option value="livrée">Livrée</option>
                                    <option value="problème de livraison">Problème de livraison</option>
                                </select>
                            </div>
                            <div className="modal-actions">
                                <button type="submit" className="btn-primary">Confirmer</button>
                                <button type="button" onClick={() => setIsModalOpen(false)}>Annuler</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LivreurOrdersPage;
