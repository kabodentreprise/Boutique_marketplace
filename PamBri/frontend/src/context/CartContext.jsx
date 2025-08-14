import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { AuthContext } from './AuthContext'; // Importer le contexte d'authentification
import { NotificationContext } from './NotificationContext';

export const CartContext = createContext();

const API_URL = import.meta.env.VITE_API_BASE_URL;

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const { isAuthenticated, token } = useContext(AuthContext);
    const { success } = useContext(NotificationContext);

    // --- Fonctions pour interagir avec l'API --- 

    const fetchCartAPI = useCallback(async () => {
        if (!token) return [];
        try {
            const response = await fetch(`${API_URL}/api/cart/`, {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok) throw new Error('Failed to fetch cart');
            const data = await response.json();
            // S'assurer de retourner la liste d'articles, même si la réponse est l'objet panier entier
            if (data && Array.isArray(data.items)) {
                return data.items;
            }
            // Gérer le cas où la réponse est directement une liste (moins probable mais plus sûr)
            if (Array.isArray(data)) {
                return data;
            }
            return [];
        } catch (error) {
            console.error("Error fetching cart from API:", error);
            return [];
        }
    }, [token]);

    const syncCartAPI = useCallback(async (items) => {
        if (!token) return;
        try {
            await fetch(`${API_URL}/api/cart/sync`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ items }),
            });
        } catch (error) {
            console.error("Error syncing cart with API:", error);
        }
    }, [token]);


    // --- Logique de chargement et de fusion --- 

    useEffect(() => {
        const loadAndMergeCart = async () => {
            setIsLoading(true);
            const localCart = JSON.parse(localStorage.getItem('cart') || '[]');

            if (isAuthenticated) {
                const serverCart = await fetchCartAPI();
                const mergedCart = mergeCarts(localCart, serverCart);
                
                setCartItems(mergedCart);
                await syncCartAPI(mergedCart);
                localStorage.removeItem('cart'); // Nettoyer le panier local après la fusion
            } else {
                setCartItems(localCart);
            }
            setIsLoading(false);
        };

        loadAndMergeCart();
    }, [isAuthenticated, fetchCartAPI, syncCartAPI]);


    // --- Actions sur le panier --- 

    const addToCart = (product, quantity = 1) => {
        const newItems = [...cartItems];
        const existingItem = newItems.find(item => item.id === product.id);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            newItems.push({ ...product, quantity });
        }
        setCartItems(newItems);

        if (isAuthenticated) {
            syncCartAPI(newItems);
        } else {
            localStorage.setItem('cart', JSON.stringify(newItems));
        }
        success(`${product.name} a été ajouté au panier !`);
    };

    const removeFromCart = (productId) => {
        const newItems = cartItems.filter(item => item.id !== productId);
        setCartItems(newItems);
        if (isAuthenticated) {
            syncCartAPI(newItems);
        } else {
            localStorage.setItem('cart', JSON.stringify(newItems));
        }
    };

    const updateQuantity = (productId, quantity) => {
        if (quantity <= 0) {
            removeFromCart(productId);
            return;
        }
        const newItems = cartItems.map(item => 
            item.id === productId ? { ...item, quantity } : item
        );
        setCartItems(newItems);
        if (isAuthenticated) {
            syncCartAPI(newItems);
        } else {
            localStorage.setItem('cart', JSON.stringify(newItems));
        }
    };

    const clearCart = () => {
        setCartItems([]);
        if (isAuthenticated) {
            syncCartAPI([]);
        } else {
            localStorage.removeItem('cart');
        }
    };

    const value = {
        cartItems,
        isLoading,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        itemCount: cartItems.reduce((sum, item) => sum + item.quantity, 0),
    };

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// --- Helper pour la fusion --- 

const mergeCarts = (localCart, serverCart) => {
    const merged = [...serverCart];
    localCart.forEach(localItem => {
        const existingItem = merged.find(item => item.id === localItem.id);
        if (existingItem) {
            // Fusionner les quantités, on peut choisir la plus grande ou les additionner
            existingItem.quantity = Math.max(existingItem.quantity, localItem.quantity);
        } else {
            merged.push(localItem);
        }
    });
    return merged;
};


