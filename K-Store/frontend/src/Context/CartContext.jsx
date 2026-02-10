import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { UserContext } from './UserContext';
import { NotificationContext } from './NotificationContext';

export const CartContext = createContext();

const API_CART_URL = import.meta.env.VITE_API_CART_URL;

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [tvaRate, setTvaRate] = useState(0); // Taux par défaut
    const [isTvaActive, setIsTvaActive] = useState(false);

    const { isAuthenticated, token } = useContext(UserContext);
    const { success } = useContext(NotificationContext);

    // Fetch TVA Settings
    useEffect(() => {
        const fetchTva = async () => {
            try {
                // On utilise VITE_API_ORDER_URL définie dans .env, ou on suppose localhost:8007
                const ORDER_URL = import.meta.env.VITE_API_ORDER_URL || 'http://127.0.0.1:8007';
                const response = await fetch(`${ORDER_URL}/api/tva`);
                if (response.ok) {
                    const data = await response.json();
                    if (data.is_active) {
                        setTvaRate(data.tva_rate);
                        setIsTvaActive(true);
                    } else {
                        setTvaRate(0);
                        setIsTvaActive(false);
                    }
                }
            } catch (e) {
                console.error("Erreur fetch TVA:", e);
            }
        };
        fetchTva();
    }, []);

    // --- Fonctions pour interagir avec l'API ---

    const fetchCartAPI = useCallback(async () => {
        if (!token) return [];
        try {
            const response = await fetch(`${API_CART_URL}/api/user/cart`, {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok) throw new Error('Failed to fetch cart');
            const data = await response.json();
            // Retourner les items du panier
            if (data && Array.isArray(data.items)) {
                return data.items;
            }
            return [];
        } catch (error) {
            console.error("Error fetching cart from API:", error);
            return [];
        }
    }, [token]);

    const addItemToCartAPI = useCallback(async (productId, quantity = 1) => {
        if (!token) return false;
        try {
            const response = await fetch(`${API_CART_URL}/api/user/cart/add`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ product_id: productId, quantity: quantity })
            });
            return response.ok;
        } catch (error) {
            console.error("Error adding item to cart API:", error);
            return false;
        }
    }, [token]);


    const removeItemFromCartAPI = useCallback(async (productId) => {
        if (!token) return false;
        try {
            // Note: Votre API utilise cart_item_id, donc nous devons d'abord trouver l'ID de l'item
            const cart = await fetchCartAPI();
            const cartItem = cart.find(item => item.product_id === productId || item.id === productId);

            if (!cartItem) return false;

            const response = await fetch(`${API_CART_URL}/api/user/cart/item/${cartItem.id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
            });
            if (!response.ok) {
                const errorText = await response.text();
                console.error("Server error details:", errorText);
            }
            return response.ok;
        } catch (error) {
            console.error("Error removing item from cart API:", error);
            return false;
        }
    }, [token, fetchCartAPI]);

    const updateItemQuantityAPI = useCallback(async (productId, quantity) => {
        if (!token) return false;
        try {
            const response = await fetch(`${API_CART_URL}/api/user/cart/update`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ product_id: productId, quantity: quantity })
            });
            return response.ok;
        } catch (error) {
            console.error("Error updating item quantity API:", error);
            return false;
        }
    }, [token]);

    const clearCartAPI = useCallback(async () => {
        if (!token) return false;
        try {
            const response = await fetch(`${API_CART_URL}/api/user/cart/clear`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            return response.ok;
        } catch (error) {
            console.error("Error clearing cart API:", error);
            return false;
        }
    }, [token]);

    // --- Helper CRUD specifiques ---
    const incrementItemAPI = useCallback(async (productId) => {
        if (!token) return false;
        try {
            const response = await fetch(`${API_CART_URL}/api/user/cart/increment`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ product_id: productId, quantity: 1 })
            });
            return response.ok;
        } catch (error) {
            console.error("Error incrementing item API:", error);
            return false;
        }
    }, [token]);

    const decrementItemAPI = useCallback(async (productId) => {
        if (!token) return false;
        try {
            const response = await fetch(`${API_CART_URL}/api/user/cart/decrement`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ product_id: productId, quantity: 1 })
            });
            return response.ok;
        } catch (error) {
            console.error("Error decrementing item API:", error);
            return false;
        }
    }, [token]);


    // --- Logique de chargement et de fusion ---

    useEffect(() => {
        const loadAndMergeCart = async () => {
            setIsLoading(true);
            const localCart = JSON.parse(localStorage.getItem('cart') || '[]');

            if (isAuthenticated && token) {
                try {
                    const serverCart = await fetchCartAPI();
                    console.log("Fusion des paniers - Local:", localCart, "Serveur:", serverCart);

                    const mergedCart = mergeCarts(localCart, serverCart);
                    setCartItems(mergedCart);

                    // Synchroniser les items locaux avec le serveur
                    if (localCart.length > 0) {
                        console.log("Synchronisation des items locaux avec le serveur...");
                        for (const item of localCart) {
                            // Si l'item local a une structure différente (ex: id vs product_id), adaptez ici
                            const productId = item.id || item.product_id;
                            if (productId) {
                                await addItemToCartAPI(productId, item.quantity);
                            }
                        }
                        localStorage.removeItem('cart'); // Nettoyer le panier local après la fusion
                        console.log("Panier local synchronisé et nettoyé");
                    }
                } catch (error) {
                    console.error("Erreur lors du chargement du panier:", error);
                    setCartItems(localCart);
                }
            } else {
                setCartItems(localCart);
            }
            setIsLoading(false);
        };

        loadAndMergeCart();
    }, [isAuthenticated, token, fetchCartAPI, addItemToCartAPI]);

    // --- Actions sur le panier ---

    const addToCart = async (product, quantity = 1) => {
        try {
            const newItems = [...cartItems];
            const existingItem = newItems.find(item => item.id === product.id);

            if (existingItem) {
                existingItem.quantity += quantity;
            } else {
                newItems.push({ ...product, quantity });
            }

            setCartItems(newItems);

            if (isAuthenticated && token) {
                const finalQuantity = existingItem ? existingItem.quantity : quantity;
                const success = await addItemToCartAPI(product.id, finalQuantity);
                if (!success) {
                    console.error("Échec de la synchronisation avec le serveur");
                    // Recharger le panier pour récupérer l'état actuel du serveur
                    const serverCart = await fetchCartAPI();
                    setCartItems(serverCart);
                }
            } else {
                localStorage.setItem('cart', JSON.stringify(newItems));
            }

            success(`${product.name} a été ajouté au panier !`);

        } catch (error) {
            console.error("Erreur lors de l'ajout au panier:", error);
        }
    };

    const removeFromCart = async (productId) => {
        try {
            const newItems = cartItems.filter(item => item.id !== productId);
            setCartItems(newItems);

            if (isAuthenticated && token) {
                const success = await removeItemFromCartAPI(productId);
                if (!success) {
                    console.error("Échec de la suppression sur le serveur");
                    const serverCart = await fetchCartAPI();
                    setCartItems(serverCart);
                }
            } else {
                localStorage.setItem('cart', JSON.stringify(newItems));
            }
        } catch (error) {
            console.error("Erreur lors de la suppression du panier:", error);
        }
    };

    const updateQuantity = async (productId, quantity) => {
        try {
            if (quantity <= 0) {
                await removeFromCart(productId);
                return;
            }

            const newItems = cartItems.map(item =>
                item.id === productId ? { ...item, quantity } : item
            );
            setCartItems(newItems);

            if (isAuthenticated && token) {
                const success = await updateItemQuantityAPI(productId, quantity);
                if (!success) {
                    console.error("Échec de la mise à jour sur le serveur");
                    const serverCart = await fetchCartAPI();
                    setCartItems(serverCart);
                }
            } else {
                localStorage.setItem('cart', JSON.stringify(newItems));
            }
        } catch (error) {
            console.error("Erreur lors de la mise à jour de la quantité:", error);
        }
    };

    const clearCart = async () => {
        try {
            setCartItems([]);

            if (isAuthenticated && token) {
                const success = await clearCartAPI();
                if (!success) {
                    console.error("Échec du vidage sur le serveur");
                    const serverCart = await fetchCartAPI();
                    setCartItems(serverCart);
                }
            } else {
                localStorage.removeItem('cart');
            }

            success('Panier vidé avec succès');
        } catch (error) {
            console.error("Erreur lors du vidage du panier:", error);
        }
    };

    const incrementItem = async (productId) => {
        try {
            // Optimistic update
            const newItems = cartItems.map(item =>
                (item.id === productId || item.product_id === productId)
                    ? { ...item, quantity: (item.quantity || 0) + 1 }
                    : item
            );
            setCartItems(newItems);

            if (isAuthenticated && token) {
                const success = await incrementItemAPI(productId);
                if (!success) {
                    console.error("Failed to increment on server");
                    const serverCart = await fetchCartAPI();
                    setCartItems(serverCart);
                }
            } else {
                localStorage.setItem('cart', JSON.stringify(newItems));
            }
        } catch (error) {
            console.error("Error incrementing item:", error);
        }
    };

    const decrementItem = async (productId) => {
        try {
            // Optimistic update
            const currentItem = cartItems.find(item => item.id === productId || item.product_id === productId);
            if (!currentItem) return;

            if (currentItem.quantity <= 1) {
                // If quantity is 1, decrement means remove
                await removeFromCart(productId);
                return;
            }

            const newItems = cartItems.map(item =>
                (item.id === productId || item.product_id === productId)
                    ? { ...item, quantity: item.quantity - 1 }
                    : item
            );
            setCartItems(newItems);

            if (isAuthenticated && token) {
                const success = await decrementItemAPI(productId);
                if (!success) {
                    console.error("Failed to decrement on server");
                    const serverCart = await fetchCartAPI();
                    setCartItems(serverCart);
                }
            } else {
                localStorage.setItem('cart', JSON.stringify(newItems));
            }
        } catch (error) {
            console.error("Error decrementing item:", error);
        }
    };

    const value = {
        cartItems,
        isLoading,
        addToCart,
        removeFromCart,
        updateQuantity,
        incrementItem,
        decrementItem,
        clearCart,
        itemCount: cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0),
        totalAmount: cartItems.reduce((sum, item) => sum + ((item.price || 0) * (item.quantity || 0)), 0),
        refreshCart: fetchCartAPI,
        tvaRate,
        isTvaActive
    };

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// --- Helper pour la fusion ---

const mergeCarts = (localCart, serverCart) => {
    const merged = [...serverCart];

    localCart.forEach(localItem => {
        const existingItem = merged.find(item => item.id === localItem.id);
        if (existingItem) {
            // Prendre la quantité la plus grande entre le local et le serveur
            existingItem.quantity = Math.max(existingItem.quantity || 0, localItem.quantity || 0);
        } else {
            merged.push(localItem);
        }
    });

    console.log("Panier fusionné:", merged);
    return merged;
};