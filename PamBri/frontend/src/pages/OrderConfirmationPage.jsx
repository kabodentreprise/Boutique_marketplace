import React, { useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useLocation, useParams, Link, useNavigate } from 'react-router-dom';
import { formatPrice } from '../utils/currency';
import './OrderConfirmationPage.css';

const OrderConfirmationPage = () => {
  const location = useLocation();
  const { orderId } = useParams();
  
  // Les données sont passées via le state de la navigation
  const { orderDetails, transactionId } = location.state || {};
  const { token } = useContext(AuthContext);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    if (orderId && token) {
      fetch(`${API_BASE_URL}/orders/${orderId}/confirm_payment`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })
      .then(res => {
        if (!res.ok) {
          throw new Error('La confirmation du paiement a échoué');
        }
        return res.json();
      })
      .then(data => {
        console.log('Commande confirmée et statut mis à jour:', data);
      })
      .catch(err => {
        console.error("Erreur lors de la confirmation de la commande:", err);
      });
    }
  }, [orderId, token, API_BASE_URL]);

  // Si l'utilisateur arrive sur la page sans données, on affiche un message
  if (!orderDetails) {
    return (
      <div className="invoice-container">
        <h1>Confirmation de Commande</h1>
        <p>Les détails de la commande ne sont pas disponibles. Veuillez vérifier le lien ou retourner à l'accueil.</p>
        <Link to="/" className="btn-home">Retour à l'accueil</Link>
      </div>
    );
  }

  const { shipping_address, items, total_amount, user, created_at } = orderDetails;
  
  return (
    <div className="invoice-container">
      <div className="invoice-header">
        <h1>Facture</h1>
        <div className="invoice-details">
          <p><strong>Commande #:</strong> {orderId}</p>
          <p><strong>Date:</strong> {new Date(created_at).toLocaleDateString('fr-FR')}</p>
          <p><strong>Transaction ID:</strong> {transactionId}</p>
        </div>
      </div>

      <div className="customer-details">
        <h2>Facturé à :</h2>
        <p><strong>Nom:</strong> {user.username || user.email}</p>
        <p><strong>Adresse de livraison:</strong></p>
        <p>{shipping_address}</p>
      </div>

      <div className="paid-stamp">
        PAYÉ
      </div>

      <table className="items-table">
        <thead>
          <tr>
            <th>Produit</th>
            <th>Quantité</th>
            <th>Prix Unitaire</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.product.id}>
              <td>{item.product.name}</td>
              <td>{item.quantity}</td>
              <td>{formatPrice(item.price)}</td>
              <td>{formatPrice(item.quantity * item.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="invoice-summary">
        <div className="summary-total">
          <p><strong>Total de la Commande</strong></p>
          <p><strong>{formatPrice(total_amount)}</strong></p>
        </div>
      </div>

      <div className="invoice-footer">
        <div className="thank-you-message" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
            🛍️✨💖🥳🎁
          </div>
          <h2 style={{ color: '#4CAF50', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            Merci pour votre achat sur notre boutique !
          </h2>
          <p style={{ fontSize: '1.15rem', color: '#333' }}>
            Votre commande a bien été enregistrée et sera traitée dans les plus brefs délais.<br/>
            Toute l'équipe PamBri vous remercie pour votre confiance.<br/>
            Nous espérons vous revoir très bientôt et restons à votre écoute pour toute question ou suggestion.<br/>
            <span style={{ fontSize: '1.2rem', color: '#e67e22' }}><strong>À très bientôt sur PamBri !</strong></span>
          </p>
          <div style={{ fontSize: '2.5rem', marginTop: '0.5rem' }}>
            🎊🦄🌟🛒💐
          </div>
        </div>
        <button onClick={() => window.print()} className="btn-print">
          Imprimer la facture
        </button>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
