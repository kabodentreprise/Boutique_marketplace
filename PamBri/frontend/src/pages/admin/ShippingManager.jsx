import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import './ShippingManager.css'; // Nous allons créer ce fichier CSS

const ShippingManager = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalItems: 0 });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [livreurs, setLivreurs] = useState([]);
    const [selectedLivreur, setSelectedLivreur] = useState('');
    const [orderStatus, setOrderStatus] = useState('');
    const [trackingNumber, setTrackingNumber] = useState('');
    const { token } = useContext(AuthContext);
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

    const fetchOrders = (page = 1) => {
        if (token) {
            setLoading(true);
            fetch(`${API_BASE_URL}/api/admin/orders/?page=${page}&page_size=10`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            })
            .then(res => res.json())
            .then(data => {
                setOrders(data.orders);
                setPagination({
                    currentPage: data.pagination.current_page,
                    totalPages: data.pagination.total_pages,
                    totalItems: data.pagination.total_items
                });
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
        fetchOrders(1); // Charger la première page au montage
        fetchLivreurs();
    }, [token]);

    const handlePageChange = (newPage) => {
        if (newPage > 0 && newPage <= pagination.totalPages) {
            fetchOrders(newPage);
        }
    };

    const handleModifyClick = (order) => {
        setSelectedOrder(order);
        setOrderStatus(order.status || '');
        setTrackingNumber(order.tracking_number || '');
        setSelectedLivreur(order.livreur ? order.livreur.id : '');
        setIsModalOpen(true);
    };

    const handleUpdateOrder = (e) => {
        e.preventDefault();
        if (!selectedOrder) return;

        const updateData = {
            livreur_id: selectedLivreur || null,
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
                throw new Error('La mise à jour de la commande a échoué');
            }
            return res.json();
        })
        .then(() => {
            alert('Commande mise à jour avec succès!');
            setIsModalOpen(false);
            fetchOrders(pagination.currentPage); // Recharger la page actuelle
        })
        .catch(err => {
            console.error("Erreur lors de la mise à jour:", err);
            alert("Erreur: " + err.message);
        });
    };

    if (loading) {
        return <p>Chargement des commandes pour la livraison...</p>;
    }

    return (
        <div className="shipping-manager-page">
            <h2>Gestion des Livraisons ({pagination.totalItems} commandes)</h2>
            
            <table className="shipping-table">
                <thead>
                    <tr>
                        <th>ID Commande</th>
                        <th>Client</th>
                        <th>Date</th>
                        <th>Statut</th>
                        <th>N° de Suivi</th>
                        <th>Livreur Assigné</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {orders.map(order => (
                        <tr key={order.id}>
                            <td>{order.id.substring(0, 8)}...</td>
                            <td>{order.user.email}</td>
                            <td>{new Date(order.created_at).toLocaleDateString()}</td>
                            <td><span className={`status-badge status-${order.status.toLowerCase()}`}>{order.status}</span></td>
                            <td>{order.tracking_number || 'N/A'}</td>
                            <td>{order.livreur ? order.livreur.full_name : 'Non assigné'}</td>
                            <td>
                                <button onClick={() => handleModifyClick(order)} className="btn btn-sm btn-primary">Modifier</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {pagination.totalPages > 1 && (
                <div className="pagination-controls">
                    <button 
                        onClick={() => handlePageChange(pagination.currentPage - 1)}
                        disabled={pagination.currentPage <= 1}
                    >
                        Précédent
                    </button>
                    <span>
                        Page {pagination.currentPage} sur {pagination.totalPages}
                    </span>
                    <button 
                        onClick={() => handlePageChange(pagination.currentPage + 1)}
                        disabled={pagination.currentPage >= pagination.totalPages}
                    >
                        Suivant
                    </button>
                </div>
            )}

            {isModalOpen && selectedOrder && (
                <div className="modal-backdrop">
                    <div className="modal-content">
                        <h3>Modifier la Commande #{selectedOrder.id.substring(0, 8)}...</h3>
                        
                        <form onSubmit={handleUpdateOrder}>
                            <div className="form-group">
                                <label htmlFor="status">Statut de la commande</label>
                                <select id="status" value={orderStatus} onChange={e => setOrderStatus(e.target.value)}>
                                    <option value="pending">En attente</option>
                                    <option value="processing">En traitement</option>
                                    <option value="shipped">Expédiée</option>
                                    <option value="delivered">Livrée</option>
                                    <option value="cancelled">Annulée</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="tracking">Numéro de suivi</label>
                                <input type="text" id="tracking" value={trackingNumber} onChange={e => setTrackingNumber(e.target.value)} placeholder="Entrez le numéro de suivi..." />
                            </div>

                            <div className="form-group">
                                <label htmlFor="livreur">Assigner un livreur</label>
                                <select id="livreur" value={selectedLivreur} onChange={e => setSelectedLivreur(e.target.value)}>
                                    <option value="">-- Aucun livreur --</option>
                                    {livreurs.map(livreur => (
                                        <option key={livreur.id} value={livreur.id}>
                                            {livreur.full_name || livreur.email}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="modal-actions">
                                <button type="submit" className="btn btn-primary">Mettre à jour</button>
                                <button type-="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">Annuler</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ShippingManager;
