import React, { useState, useContext, useEffect } from 'react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { NotificationContext } from '../context/NotificationContext';
import { FedaCheckoutButton } from 'fedapay-reactjs';
import { useNavigate } from 'react-router-dom';
import './CheckoutPage.css';

const CheckoutPage = () => {
    const navigate = useNavigate();
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    console.log('CheckoutPage component rendering...');
    
    const { cartItems, clearCart } = useContext(CartContext);
    const { user, token } = useContext(AuthContext);
    const { success, error: showError } = useContext(NotificationContext);
    
    console.log('CheckoutPage - cartItems:', cartItems);
    console.log('CheckoutPage - user:', user);
    console.log('CheckoutPage - token:', token ? 'present' : 'missing');

    // --- États pour les informations client ---
    const [firstName, setFirstName] = useState(user?.first_name || '');
    const [lastName, setLastName] = useState(user?.last_name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [shippingAddress, setShippingAddress] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [processing, setProcessing] = useState(false);
    const [paymentStatus, setPaymentStatus] = useState(null);
    const [shippingOptions, setShippingOptions] = useState([]);
    const [selectedShipping, setSelectedShipping] = useState(null);

    useEffect(() => {
        const fetchShippingOptions = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/api/shipping-options/`);
                if (!response.ok) {
                    throw new Error('Could not fetch shipping options');
                }
                const data = await response.json();
                setShippingOptions(data);
                if (data.length > 0) {
                    setSelectedShipping(data[0]); // Select first option by default
                }
            } catch (error) {
                showError(error.message);
            }
        };

        fetchShippingOptions();
    }, [API_BASE_URL]);

    // Calcul du montant total des articles (hors livraison)
    const itemsTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // Logique personnalisée pour les frais de livraison
    let shippingCost = 0;
    if (itemsTotal === 100) {
        shippingCost = 50;
    } else {
        shippingCost = selectedShipping ? selectedShipping.price : 0;
    }

    const total = itemsTotal + shippingCost;

    // Fonction pour créer une commande
    const createOrder = async () => {
        if (!selectedShipping) {
            showError('Veuillez sélectionner une option de livraison');
            return null;
        }

        if (!shippingAddress.trim()) {
            showError('Veuillez saisir une adresse de livraison');
            return null;
        }
        
        if (!phoneNumber.trim()) {
            showError('Veuillez saisir un numéro de téléphone');
            return null;
        }

        try {
            const orderData = {
                shipping_address: shippingAddress,
                shipping_method: selectedShipping.name,
                shipping_cost: selectedShipping.price,
                phone_number: phoneNumber,
                items: cartItems.map(item => ({
                    product_id: item.id,
                    quantity: item.quantity
                }))
            };

            console.log('CheckoutPage - Creating order with data:', orderData);
            console.log('CheckoutPage - Using token:', token ? 'Token present' : 'No token');
            console.log('CheckoutPage - Token length:', token ? token.length : 0);

            const response = await fetch(`${API_BASE_URL}/orders/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(orderData)
            });

            console.log('CheckoutPage - API response status:', response.status);
            console.log('CheckoutPage - API response headers:', response.headers);

            if (!response.ok) {
                const errorText = await response.text();
                console.error('CheckoutPage - API error response:', errorText);
                throw new Error(`Erreur lors de la création de la commande: ${response.status} - ${errorText}`);
            }

            const order = await response.json();
            console.log('CheckoutPage - Order created successfully:', order);
            return order;
        } catch (error) {
            console.error('CheckoutPage - Error in createOrder:', error);
            showError(error.message);
            return null;
        }
    };

    // --- Configuration de Fedapay ---
    // !!! IMPORTANT !!!
    // La clé publique est maintenant chargée depuis les variables d'environnement pour plus de sécurité.
    // Assurez-vous d'avoir un fichier .env à la racine de votre projet frontend avec la ligne :
    // VITE_FEDA_PUBLIC_KEY=pk_sandbox_xxxxxxxxxxxx
    const FEDA_PUBLIC_KEY = import.meta.env.VITE_FEDA_PUBLIC_KEY;

    const checkoutOptions = {
        public_key: FEDA_PUBLIC_KEY,
        transaction: {
            amount: parseInt(total, 10), // Assurez-vous que le montant est un entier
            description: 'Achat de produits sur PamBri Store',
            // URL de callback que FedaPay appellera après la transaction
            callback_url: `${window.location.origin}/order-confirmation`,
        },
        customer: {
            // Fournir les informations du client est crucial
            firstname: firstName,
            lastname: lastName,
            email: email,
            // Le numéro de téléphone est souvent requis
            phone_number: {
                number: phoneNumber,
                country: 'bj' // Code pays ISO 3166-1 alpha-2 (ex: 'bj' pour le Bénin)
            }
        },
        currency: {
            iso: 'XOF'
        },
        onComplete(resp) {
            console.log(resp);
            const FedaPay = window['FedaPay'];
            if (resp.reason === FedaPay.DIALOG_DISMISSED) {
                setPaymentStatus({ success: false, message: 'Annulé : La fenêtre de paiement a été fermée.' });
            } else if (resp.status === 'approved') {
                // Le paiement est réussi, nous créons maintenant la commande
                setProcessing(true);
                createOrder().then(order => {
                    if (order) {
                        // Paiement et création de commande réussis, on vide le panier et on redirige
                        clearCart();
                        navigate(`/order-confirmation/${order.id}`, { 
                            state: { orderDetails: order, transactionId: resp.id }
                        });
                    } else {
                        // Si la création de la commande échoue même après un paiement réussi
                        setPaymentStatus({ success: false, message: `Paiement réussi, mais la création de la commande a échoué. Veuillez contacter le support. ID de transaction : ${resp.id}` });
                        showError('Votre paiement a été accepté, mais nous avons rencontré un problème pour enregistrer votre commande. Veuillez contacter notre support avec votre ID de transaction.');
                    }
                }).finally(() => {
                    setProcessing(false);
                });
            } else {
                 setPaymentStatus({ success: false, message: `Paiement échoué. Statut : ${resp.status}` });
            }
        }
    };

    // Test simple pour voir si le composant se charge
    console.log('CheckoutPage - Before empty cart check, cartItems.length:', cartItems.length);
    
    // Si le panier est vide et qu'il n'y a pas de statut de paiement à afficher
    if (cartItems.length === 0 && !paymentStatus) {
        console.log('CheckoutPage - Cart is empty, showing empty message');
        return (
            <div className="checkout-container">
                <h2>Finaliser la commande</h2>
                <p>Votre panier est vide. Vous ne pouvez pas passer de commande.</p>
                <p style={{color: 'red'}}>DEBUG: CheckoutPage rendered with empty cart</p>
            </div>
        );
    }
    
    // Si un paiement vient d'être tenté, on affiche son statut
    if (paymentStatus) {
        return (
            <div className="checkout-container">
                <h2>Statut du Paiement</h2>
                <p className={paymentStatus.success ? 'payment-success' : 'payment-error'}>
                    {paymentStatus.message}
                </p>
            </div>
        )
    }

    // Affichage normal de la page de checkout
    return (
        <div className="checkout-container">
            <h2>Finaliser la commande</h2>
            <div className="checkout-content">
                <div className="order-summary">
                    <h3>Récapitulatif de la commande</h3>
                    {cartItems.map(item => (
                        <div key={item.id} className="summary-item">
                            <img src={item.image_url} alt={item.name} className="summary-item-image" />
                            <div className="summary-item-details">
                                <span>{item.name} (x{item.quantity})</span>
                            </div>
                            <span className="summary-item-price">{(item.price * item.quantity).toFixed(2)} FCFA</span>
                        </div>
                    ))}
                    <hr />
                    <div className="summary-shipping">
                        <strong>Livraison</strong>
                        <strong>{shippingCost.toFixed(2)} FCFA</strong>
                        {itemsTotal === 100 && (
                            <div style={{ color: '#e67e22', fontSize: '0.95rem' }}>
                                (Frais spécial : commande de 100 FCFA)
                            </div>
                        )}
                    </div>
                    <hr />
                    <div className="summary-total">
                        <strong>Total</strong>
                        <strong>{total.toFixed(2)} FCFA</strong>
                    </div>
                </div>

                                <div className="shipping-options">
                    <h3>Options de livraison</h3>
                    {shippingOptions.map(option => (
                        <div 
                            key={option.id} 
                            className={`shipping-option ${selectedShipping?.id === option.id ? 'selected' : ''}`}
                            onClick={() => setSelectedShipping(option)}
                        >
                            <input
                                type="radio"
                                id={`shipping-${option.id}`}
                                name="shippingOption"
                                value={option.id}
                                checked={selectedShipping?.id === option.id}
                                readOnly
                            />
                            <label htmlFor={`shipping-${option.id}`} className="shipping-option-label">
                                <div className="shipping-option-details">
                                    <span className="shipping-option-name">{option.name}</span>
                                    <span className="shipping-option-delivery">{option.estimated_delivery}</span>
                                </div>
                                <span className="shipping-option-price">{option.price.toFixed(2)} FCFA</span>
                            </label>
                        </div>
                    ))}
                </div>

                <div className="shipping-form">
                    <h3>Informations de livraison</h3>
                    <div className="form-group-row">
                        <div className="form-group">
                            <label htmlFor="firstName">Prénom *</label>
                            <input type="text" id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="lastName">Nom *</label>
                            <input type="text" id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                        </div>
                    </div>
                    <div className="form-group">
                        <label htmlFor="email">Adresse E-mail *</label>
                        <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="shippingAddress">Adresse de livraison *</label>
                        <textarea
                            id="shippingAddress"
                            value={shippingAddress}
                            onChange={(e) => setShippingAddress(e.target.value)}
                            placeholder="Entrez votre adresse complète de livraison"
                            required
                            rows="3"
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="phoneNumber">Numéro de téléphone *</label>
                        <input
                            type="tel"
                            id="phoneNumber"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder="Ex: +229 12345678"
                            required
                        />
                    </div>
                </div>

                <div className="payment-selection">
                    <h3>Paiement Sécurisé</h3>
                    <p>Cliquez sur le bouton ci-dessous pour procéder au paiement. Vous pourrez choisir votre méthode (Mobile Money ou Carte Bancaire) dans la fenêtre sécurisée de Fedapay.</p>
                    <div className="payment-details">
                        <FedaCheckoutButton options={checkoutOptions} className="btn-pay" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;
