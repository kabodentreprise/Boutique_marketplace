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
            // ...reste du code inchangé...
        });
    };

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

    return (
        <div className="livreur-orders-page">
            <h2>Commandes à Livrer</h2>
            <table className="orders-table">
                <thead>
                    <tr>
                        <th>ID Commande</th>
                        <th>Client</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Statut</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {sortedOrders.map(order => (
                        <tr key={order.id}>
                            <td>{order.id}</td>
                            <td>{order.owner ? order.owner.email : 'Utilisateur inconnu'}</td>
                            <td>{new Date(order.created_at).toLocaleDateString()}</td>
                            <td>{Math.round(order.total_amount)} FCFA</td>
                            <td>{getStatusBadge(order.status)}</td>
                            <td>
                                <button onClick={() => handleOpenModal(order)} className="btn-primary">Mettre à jour</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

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
