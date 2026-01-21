import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { UserContext } from './UserContext';
import { NotificationContext } from './NotificationContext';

const FavoriteContext = createContext();

const FavoriteProvider = ({ children }) => {
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { isAuthenticated, token, user } = useContext(UserContext);
  const { success, error: showError } = useContext(NotificationContext);
  
  const API_FAVORITE_URL = import.meta.env.VITE_API_FAVORITE_URL;

  // Récupérer les favoris
  const fetchFavorites = useCallback(async () => {
    if (!isAuthenticated || !token) {
      setFavoriteIds(new Set());
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // CORRECTION ICI : Utiliser /favorites/ au lieu de /api/user/favorites/
      const response = await fetch(`${API_FAVORITE_URL}/api/favorites/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Session expirée');
        }
        throw new Error(`Erreur ${response.status}: Impossible de charger les favoris`);
      }

      const data = await response.json();
      
      // CORRECTION : Le backend retourne {favorites: [...]}
      let favoritesArray = [];
      if (data && Array.isArray(data.favorites)) {
        favoritesArray = data.favorites;
      } else if (Array.isArray(data)) {
        favoritesArray = data;
      }

      // Extraire les IDs des produits favoris
      const ids = new Set(favoritesArray.map(fav => fav.product_id || fav.id));
      setFavoriteIds(ids);

    } catch (error) {
      console.error('Error fetching favorites:', error);
      setError(error.message);
      setFavoriteIds(new Set());
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, token, API_FAVORITE_URL]);

  // Charger les favoris au montage et quand l'authentification change
  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  // Basculer un favori - VERSION CORRIGÉE
  const toggleFavorite = useCallback(async (productId) => {
    if (!isAuthenticated || !token) {
      showError('Veuillez vous connecter pour gérer vos favoris');
      return false;
    }

    const isCurrentlyFavorite = favoriteIds.has(productId);
    
    try {
      setError(null);

      if (isCurrentlyFavorite) {
        // Retirer des favoris - CORRECTION : /favorites/remove/
        const response = await fetch(`${API_FAVORITE_URL}/api/favorites/remove/${productId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.detail || `Erreur ${response.status}`);
        }

        // Mettre à jour l'état local
        setFavoriteIds(prevIds => {
          const newIds = new Set(prevIds);
          newIds.delete(productId);
          return newIds;
        });

        success('Produit retiré des favoris');
        
      } else {
        // Ajouter aux favoris - CORRECTION : /favorites/add/
        const response = await fetch(`${API_FAVORITE_URL}/api/favorites/add/${productId}`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          
          // Si le produit est déjà dans les favoris, on le considère comme ajouté
          if (response.status === 400 && errorData.detail === "Ce produit est déjà dans vos favoris") {
            setFavoriteIds(prevIds => new Set(prevIds).add(productId));
            success('Ce produit est déjà dans vos favoris');
            return true;
          }
          
          throw new Error(errorData.detail || `Erreur ${response.status}`);
        }

        // Mettre à jour l'état local
        setFavoriteIds(prevIds => new Set(prevIds).add(productId));
        success('Produit ajouté aux favoris !');
      }

      return true;

    } catch (error) {
      console.error('Error toggling favorite:', error);
      showError(error.message);
      
      // Recharger les favoris pour synchroniser l'état
      fetchFavorites();
      
      return false;
    }
  }, [isAuthenticated, token, favoriteIds, API_FAVORITE_URL, fetchFavorites, success, showError]);

  // Vérifier si un produit est en favori
  const isFavorite = useCallback((productId) => {
    return favoriteIds.has(productId);
  }, [favoriteIds]);

  // Obtenir le nombre de favoris
  const favoritesCount = favoriteIds.size;

  // Réinitialiser les erreurs
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Recharger les favoris manuellement
  const refreshFavorites = useCallback(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const value = {
    // État
    favoriteIds: Array.from(favoriteIds),
    favoritesSet: favoriteIds,
    favoritesCount,
    loading,
    error,
    
    // Actions
    toggleFavorite,
    isFavorite,
    refreshFavorites,
    clearError,
    
    // Utilitaires
    hasFavorites: favoritesCount > 0
  };

  return (
    <FavoriteContext.Provider value={value}>
      {children}
    </FavoriteContext.Provider>
  );
};

// Hook personnalisé pour utiliser le contexte
const useFavorites = () => {
  const context = useContext(FavoriteContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoriteProvider');
  }
  return context;
};

export { FavoriteContext, FavoriteProvider, useFavorites };