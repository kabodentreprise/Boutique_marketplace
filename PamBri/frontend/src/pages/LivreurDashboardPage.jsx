import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import './LivreurDashboardPage.css';

const LivreurDashboardPage = () => {
    const [assignedOrders, setAssignedOrders] = useState([]);
    const [availableOrders, setAvailableOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newStatus, setNewStatus] = useState('');
    const { token } = useContext(AuthContext);
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

    const fetchData = () => {
        if (!token) return;
        setLoading(true);
        Promise.all([
            fetch(`${API_BASE_URL}/api/livreur/orders/`, { headers: { 'Authorization': `Bearer ${token}` } }),
            fetch(`${API_BASE_URL}/api/livreur/orders/available`, { headers: { 'Authorization': `Bearer ${token}` } })
        ])
        .then(async ([assignedRes, availableRes]) => {
            if (!assignedRes.ok || !availableRes.ok) {
                throw new Error('Erreur lors de la récupération des données.');
            }
            const assignedData = await assignedRes.json();
            const availableData = await availableRes.json();
            setAssignedOrders(assignedData);
            setAvailableOrders(availableData);
        })
        .catch(err => {
            console.error("Erreur fetch data:", err);
            setError(err.message);
        })
        .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchData();
    }, [token]);

    const handleOpenModal = (order) => {
        setSelectedOrder(order);
        setNewStatus(order.status);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedOrder(null);
    };

    const handleUpdateStatus = () => {
        if (!selectedOrder || !newStatus) return;

        fetch(`${API_BASE_URL}/api/livreur/orders/${selectedOrder.id}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ status: newStatus }),
        })
        .then(res => {
            if (!res.ok) {
                throw new Error('Erreur lors de la mise à jour du statut.');
            }
            return res.json();
        })
        .then(() => {
            alert('Statut mis à jour avec succès!');
            handleCloseModal();
            fetchData(); // Refresh lists
        })
        .catch(err => {
            alert(err.message);
            console.error(err);
        });
    };

    const handleTakeOrder = (orderId) => {
        fetch(`${API_BASE_URL}/api/livreur/orders/${orderId}/take`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        })
        .then(res => {
            if (!res.ok) {
                throw new Error('Impossible de prendre en charge la commande.');
            }
            return res.json();
        })
        .then(() => {
            alert('Commande prise en charge avec succès!');
            fetchData(); // Refresh both lists
        })
        .catch(err => {
            alert(err.message);
            console.error(err);
        });
    };

    if (loading) {
        return <p>Chargement de vos livraisons...</p>;
    }

    if (error) {
        return <p className="error-message">{error}</p>;
    }

    return (
        <div className="livreur-dashboard">
            <h2>Tableau de bord Livreur</h2>

            <div className="dashboard-section">
                <h3>Mes Livraisons Actuelles</h3>
                {assignedOrders.length === 0 ? (
                    <p>Vous n'avez aucune livraison assignée pour le moment.</p>
                ) : (
                    <table className="livraisons-table">
                        <thead>
                            <tr>
                                <th>ID Commande</th>
                                <th>Client</th>
                                <th>Adresse</th>
                                <th>Statut</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {assignedOrders.map(order => (
                                <tr key={order.id}>
                                    <td>{order.id}</td>
                                    <td>{order.owner ? order.owner.email : 'N/A'}</td>
                                    <td>{order.shipping_address}</td>
                                    <td><span className={`status-${order.status.toLowerCase()}`}>{order.status}</span></td>
                                    <td>
                                        <button onClick={() => handleOpenModal(order)} className="btn-details">Gérer</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <div className="dashboard-section">
                <h3>Commandes Disponibles</h3>
                {availableOrders.length === 0 ? (
                    <p>Aucune commande n'est disponible pour le moment.</p>
                ) : (
                    <table className="livraisons-table">
                        <thead>
                            <tr>
                                <th>ID Commande</th>
                                <th>Adresse</th>
                                <th>Total</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {availableOrders.map(order => (
                                <tr key={order.id}>
                                    <td>{order.id}</td>
                                    <td>{order.shipping_address}</td>
                                    <td>{Math.round(order.total_amount)} FCFA</td>
                                    <td>
                                        <button onClick={() => handleTakeOrder(order.id)} className="btn-primary">Prendre en charge</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {isModalOpen && selectedOrder && (
                <div className="modal-backdrop">
                    <div className="modal-content">
                        <button onClick={handleCloseModal} className="modal-close-btn">&times;</button>
                        <h3>Gérer la Commande #{selectedOrder.id}</h3>
                        <div className="order-details">
                            <p><strong>Client:</strong> {selectedOrder.owner.email}</p>
                            <p><strong>Adresse:</strong> {selectedOrder.shipping_address}</p>
                            <h4>Articles:</h4>
                            <ul>
                                {selectedOrder.items.map(item => (
                                    <li key={item.id}>{item.product.name} - Quantité: {item.quantity}</li>
                                ))}
                            </ul>
                        </div>
                        <div className="form-group">
                            <label htmlFor="status">Changer le statut :</label>
                            <select id="status" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                                <option value="preparing">En préparation</option>
                                <option value="shipped">Expédiée</option>
                                <option value="delivered">Livrée</option>
                                <option value="problem">Problème</option>
                            </select>
                        </div>
                        <div className="modal-actions">
                            <button onClick={handleUpdateStatus} className="btn-primary">Mettre à jour</button>
                            <button onClick={handleCloseModal} className="btn-secondary">Annuler</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LivreurDashboardPage;
