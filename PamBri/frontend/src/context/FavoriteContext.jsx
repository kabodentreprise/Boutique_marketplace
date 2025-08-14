import React, { createContext, useState, useEffect, useContext } from 'react';
import { AuthContext } from './AuthContext';

const FavoriteContext = createContext();

const FavoriteProvider = ({ children }) => {
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const { isAuthenticated, token } = useContext(AuthContext);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    const fetchFavorites = async () => {
      if (isAuthenticated && token) {
        try {
          const response = await fetch(`${API_BASE_URL}/api/favorites/me`, {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });
          if (!response.ok) {
            throw new Error('Failed to fetch favorites');
          }
          const favoriteProducts = await response.json();
          const ids = new Set(favoriteProducts.map(p => p.id));
          setFavoriteIds(ids);
        } catch (error) {
          console.error('Error fetching favorites:', error);
        }
      }
    };

    fetchFavorites();
  }, [isAuthenticated, token]);

  const toggleFavorite = async (productId) => {
    const isFavorite = favoriteIds.has(productId);
    const method = isFavorite ? 'DELETE' : 'POST';

    try {
      const response = await fetch(`${API_BASE_URL}/api/favorites/${productId}`, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: method === 'POST' ? JSON.stringify({}) : null, // Ajouter un corps vide pour le POST
      });

      if (!response.ok) {
        throw new Error('Failed to update favorite status');
      }

      // Update local state
      setFavoriteIds(prevIds => {
        const newIds = new Set(prevIds);
        if (isFavorite) {
          newIds.delete(productId);
        } else {
          newIds.add(productId);
        }
        return newIds;
      });

    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  return (
    <FavoriteContext.Provider value={{ favoriteIds, toggleFavorite }}>
      {children}
    </FavoriteContext.Provider>
  );
};

export { FavoriteContext, FavoriteProvider };
