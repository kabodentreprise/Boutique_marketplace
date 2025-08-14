import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import './AdminOrdersPage.css';

const AdminOrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [livreurs, setLivreurs] = useState([]);
    const [selectedLivreur, setSelectedLivreur] = useState('');
    const [orderStatus, setOrderStatus] = useState('');
    const [trackingNumber, setTrackingNumber] = useState('');
    const { token } = useContext(AuthContext);
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

    const fetchOrders = () => {
        if (token) {
            setLoading(true);
            fetch(`${API_BASE_URL}/api/admin/orders`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            })
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setOrders(data);
                } else {
                    console.error("La réponse de l'API n'est pas un tableau comme attendu:", data);
                    setOrders([]); // Fallback to an empty array
                }
                setLoading(false);
            })
            .catch(err => {
                console.error("Erreur lors de la récupération des commandes:", err);
                setLoading(false);
            });
        }
    };

    const fetchLivreurs = () => {
        if (token) {
            fetch(`${API_BASE_URL}/api/admin/users?role=livreur`, {
                 headers: {
                    'Authorization': `Bearer ${token}`,
                },
            })
            .then(res => res.json())
            .then(data => setLivreurs(data))
            .catch(err => console.error('Failed to fetch livreurs', err));
        }
    };

    useEffect(() => {
        fetchOrders();
        fetchLivreurs();
    }, [token]);

    const handleRowClick = (order) => {
        setSelectedOrder(order);
        // Pre-fill form state when an order is selected
        setSelectedLivreur(order.livreur_id || '');
        setOrderStatus(order.status || '');
        setTrackingNumber(order.tracking_number || '');
        setIsModalOpen(true);
    };

    const handleUpdateOrder = (e) => {
        e.preventDefault();
        if (!selectedOrder) return;

        const updateData = {
            livreur_id: selectedLivreur ? parseInt(selectedLivreur, 10) : null,
            status: orderStatus,
            tracking_number: trackingNumber,
        };

        fetch(`${API_BASE_URL}/api/admin/orders/${selectedOrder.id}`,
        {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(updateData),
        })
        .then(res => {
            if (!res.ok) {
                throw new Error('Failed to update order');
            }
            return res.json();
        })
        .then(() => {
            alert('Commande mise à jour avec succès!');
            setIsModalOpen(false);
            fetchOrders(); // Refresh the orders list
        })
        .catch(err => {
            console.error("Erreur lors de la mise à jour de la commande:", err);
            alert("Erreur lors de la mise à jour de la commande.");
        });
    };

    if (loading) {
        return <p>Chargement des commandes...</p>;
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

    return (
        <div className="admin-orders-page">
            <h2>Gestion des Commandes</h2>
            <table className="orders-table">
                <thead>
                    <tr>
                        <th>ID Commande</th>
                        <th>Client</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Statut</th>
                    </tr>
                </thead>
                <tbody>
                    {sortedOrders.map(order => (
                        <tr key={order.id} onClick={() => handleRowClick(order)}>
                            <td>{order.id}</td>
                            <td>{order.owner ? order.owner.email : 'Utilisateur inconnu'}</td>
                            <td>{new Date(order.created_at).toLocaleDateString()}</td>
                            <td>{Math.round(order.total_amount)} FCFA</td>
                            <td>{getStatusBadge(order.status)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {isModalOpen && selectedOrder && (
                <div className="modal-backdrop">
                    <div className="modal-content">
                        <h3>Détails de la commande #{selectedOrder.id}</h3>
                        <p><strong>Client:</strong> {selectedOrder.owner.email}</p>
                        <p><strong>Date:</strong> {new Date(selectedOrder.created_at).toLocaleString()}</p>
                        <p><strong>Adresse de livraison:</strong> {selectedOrder.shipping_address}</p>
                        <p><strong>Montant Total:</strong> {Math.round(selectedOrder.total_amount)} FCFA</p>
                        
                        <h4>Articles</h4>
                        <ul>
                            {selectedOrder.items.map(item => (
                                <li key={item.id}>{item.product.name} - {item.quantity} x {item.price_at_purchase} FCFA</li>
                            ))}
                        </ul>

                        <form onSubmit={handleUpdateOrder}>
                            <div className="form-group">
                                <label htmlFor="livreur">Assigner un livreur</label>
                                <select id="livreur" value={selectedLivreur} onChange={e => setSelectedLivreur(e.target.value)}>
                                    <option value="">-- Choisir un livreur --</option>
                                    {livreurs.map(livreur => (
                                        <option key={livreur.id} value={livreur.id}>{livreur.full_name || livreur.username}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label htmlFor="status">Statut de la commande</label>
                                <input type="text" id="status" value={orderStatus} onChange={e => setOrderStatus(e.target.value)} />
                            </div>
                            <div className="form-group">
                                <label htmlFor="tracking">Numéro de suivi</label>
                                <input type="text" id="tracking" value={trackingNumber} onChange={e => setTrackingNumber(e.target.value)} />
                            </div>
                            <div className="modal-actions">
                                <button type="submit" className="btn-primary">Mettre à jour</button>
                                <button type="button" onClick={() => setIsModalOpen(false)}>Fermer</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminOrdersPage;
