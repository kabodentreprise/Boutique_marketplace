import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';

export const ProductContext = createContext(null);



export const ProductProvider = ({ children }) => {
    const [products, setProducts] = useState([]);
    const [pagination, setPagination] = useState({
        current_page: 1,
        total_pages: 1,
        total_items: 0,
        items_per_page: 12,
        has_next: false,
        has_prev: false
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

    const fetchProducts = useCallback(async (page = 1, categoryId = null, searchQuery = null, categoryName = null) => {
        setLoading(true);
        setError(null);
        let url; // Déclarer l'URL ici pour qu'elle soit accessible dans le catch
        try {
            url = `${API_BASE_URL}/api/products/?page=${page}&limit=9`;
            if (categoryId) {
                url += `&category_id=${categoryId}`;
            } else if (categoryName) {
                url += `&category_name=${encodeURIComponent(categoryName)}`;
            }
            if (searchQuery) {
                url += `&search=${encodeURIComponent(searchQuery)}`;
            }
            
            console.log('Fetching products from:', url); // Debug log
            
            const response = await fetch(url, { cache: 'no-cache' });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            const data = await response.json();
            
            console.log('Products response:', data); // Debug log
            // Vérifier si la réponse a la bonne structure
            if (data && data.products && data.pagination) {
                const API_MEDIA_URL = import.meta.env.VITE_API_BASE_URL.replace('/api', '');

                const correctedProducts = data.products.map(product => {
                    if (product.image_url && product.image_url.startsWith('http://127.0.0.1:8001')) {
                        try {
                            const url = new URL(product.image_url);
                            return {
                                ...product,
                                image_url: `${API_MEDIA_URL}${url.pathname}`
                            };
                        } catch (e) {
                            console.error('Failed to parse and correct image URL:', product.image_url, e);
                            return product; // return original product on error
                        }
                    }
                    return product;
                });

                setProducts(correctedProducts);
                setPagination(data.pagination);
            } else {
                console.error('Unexpected response structure:', data);
                throw new Error('Réponse API invalide');
            }
        } catch (err) {
            console.error('Error fetching products:', err);
            setError(err.message);
            
            // En mode développement, essayer de charger des données de fallback
            if (process.env.NODE_ENV === 'development') {
                console.log('Attempting fallback data loading...');
                try {
                    // Retry une fois après 2 secondes
                    setTimeout(async () => {
                        try {
                            const response = await fetch(url, { cache: 'no-cache' });
                            if (response.ok) {
                                const data = await response.json();
                                if (data && data.products && data.pagination) {
                                    setProducts(data.products);
                                    setPagination(data.pagination);
                                    setError(null); // Clear error on success
                                }
                            }
                        } catch (retryErr) {
                            console.error('Retry failed:', retryErr);
                        }
                    }, 2000);
                } catch (fallbackErr) {
                    console.error('Fallback failed:', fallbackErr);
                }
            }
        } finally {
            setLoading(false);
        }
    }, [API_BASE_URL]);

    useEffect(() => {
        // Délai pour s'assurer que le backend est prêt
        const timer = setTimeout(() => {
            fetchProducts(1);
        }, 1000);
        
        return () => clearTimeout(timer);
    }, [fetchProducts]);

    const addProduct = async (productData, token) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/products/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(productData),
            });

            if (response.ok) {
                fetchProducts(); // Re-fetch products to update the list
                return await response.json();
            } else {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Failed to add product');
            }
        } catch (error) {
            setError(error.message);
            throw error;
        }
    };

    const updateProduct = async (productId, productData, token) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/products/${productId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(productData),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Failed to update product');
            }

            const updatedProduct = await response.json();
            setProducts(prevProducts => 
                prevProducts.map(p => (p.id === productId ? updatedProduct : p))
            );
            return updatedProduct;
        } catch (error) {
            setError(error.message);
            throw error;
        }
    };

    const deleteProduct = async (productId, token) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/products/${productId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Failed to delete product');
            }

            setProducts(prevProducts => prevProducts.filter(p => p.id !== productId));
            return true; // Indicate success
        } catch (error) {
            setError(error.message);
            throw error;
        }
    };

    const refreshProducts = useCallback((page = pagination.current_page, categoryId = null, searchQuery = null, categoryName = null) => {
        fetchProducts(page, categoryId, searchQuery, categoryName);
    }, [fetchProducts]);

    const value = {
        products,
        pagination,
        loading,
        error,
        fetchProducts,
        refreshProducts,
        addProduct,
        updateProduct,
        deleteProduct,
    };

    return (
        <ProductContext.Provider value={value}>
            {children}
        </ProductContext.Provider>
    );
};

export const useProducts = () => {
    const context = useContext(ProductContext);
    if (context === undefined) {
        throw new Error('useProducts must be used within a ProductProvider');
    }
    return context;
};
