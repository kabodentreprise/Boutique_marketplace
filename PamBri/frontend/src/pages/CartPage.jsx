import React, { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { useNavigate, Link } from 'react-router-dom';
import './CartPage.css';

const CartPage = () => {
    const { cartItems, removeFromCart, updateQuantity, clearCart } = useContext(CartContext);
    const navigate = useNavigate();

    const handleQuantityChange = (id, newQuantity) => {
        const quantity = parseInt(newQuantity, 10);
        if (quantity >= 1) {
            updateQuantity(id, quantity);
        } else {
            // Optionally remove if quantity is less than 1
            removeFromCart(id);
        }
    };

        const total = cartItems.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0);

    if (cartItems.length === 0) {
        return (
            <div className="cart-container">
                <h2>Votre Panier</h2>
                <p className="empty-cart-message">Votre panier est vide.</p>
                <div className="cart-actions-empty">
                    <Link to="/" className="btn btn-primary">Continuer vos achats</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="cart-container">
            <h2>Votre Panier</h2>
            <div className="cart-items-list">
                {cartItems.map(item => (
                    <div key={item.id} className="cart-item">
                        <img src={item.image_url || 'https://via.placeholder.com/80'} alt={item.name} className="cart-item-image" />
                        <div className="cart-item-details">
                            <h3>{item.name}</h3>
                                                        <p>Prix : {(item.price ?? 0).toFixed(2)} FCFA</p>
                            <div className="cart-item-quantity">
                                <label htmlFor={`quantity-${item.id}`}>Quantité:</label>
                                <input
                                    type="number"
                                    id={`quantity-${item.id}`}
                                    value={item.quantity}
                                    onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                                    min="1"
                                    className="quantity-input"
                                />
                            </div>
                        </div>
                        <div className="cart-item-actions">
                                                        <p className="cart-item-subtotal">
                                {((item.price || 0) * (item.quantity || 1)).toFixed(2)} FCFA
                            </p>
                            <button onClick={() => removeFromCart(item.id)} className="btn-remove">
                                &times;
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            <div className="cart-summary">
                <div className="cart-total">
                    <h3>Total:</h3>
                    <h3>{total.toFixed(2)} FCFA</h3>
                </div>
                <div className="cart-actions">
                    <button onClick={clearCart} className="btn btn-danger">Vider le panier</button>
                    <button onClick={() => {
                        console.log('Checkout button clicked, navigating to /checkout');
                        console.log('Current cart items:', cartItems);
                        console.log('Cart total:', total);
                        try {
                            navigate('/checkout');
                            console.log('Navigation to /checkout successful');
                        } catch (error) {
                            console.error('Navigation error:', error);
                        }
                    }} className="btn btn-success">Passer à la caisse</button>
                </div>
            </div>
        </div>
    );
};

export default CartPage;
