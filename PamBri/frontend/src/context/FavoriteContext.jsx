import React, { createContext, useState, useEffect, useContext } from 'react';
import { AuthContext } from './AuthContext';

export const FavoriteContext = createContext();

export const FavoriteProvider = ({ children }) => {
  const [favorites, setFavorites] = useState(new Set());
  const [fullFavorites, setFullFavorites] = useState([]); // Pour stocker les objets favoris complets
  const { isAuthenticated, token } = useContext(AuthContext);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  // Fonction pour charger les favoris depuis le backend
  const fetchFavorites = () => {
    if (token && isAuthenticated) {
      fetch(`${API_BASE_URL}/api/favorites/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })
        .then(res => {
          if (!res.ok) throw new Error('Failed to fetch favorites');
          return res.json();
        })
        .then(data => {
          // data est un tableau d'objets Favorite {id, user_id, product: {...}}
          const favoriteIds = new Set(data.map(fav => fav.product.id));
          setFavorites(favoriteIds);
          setFullFavorites(data); // Sauvegarder les détails complets
        })
        .catch(err => {
          console.error('Error fetching favorites:', err);
          setFavorites(new Set()); // Vider en cas d'erreur
          setFullFavorites([]);
        });
    } else {
      // Si l'utilisateur n'est pas connecté, vider les favoris
      setFavorites(new Set());
      setFullFavorites([]);
    }
  };

  // Recharger les favoris quand l'état d'authentification change
  useEffect(() => {
    fetchFavorites();
  }, [token, isAuthenticated]);

  const toggleFavorite = async (productId) => {
    if (!token) {
      console.error("User not authenticated. Cannot toggle favorite.");
      // Optionnel: rediriger vers la page de connexion ou afficher une notification
      return;
    }

    const isFavorite = favorites.has(productId);
    const url = isFavorite ? `${API_BASE_URL}/api/favorites/${productId}` : `${API_BASE_URL}/api/favorites/`;
    const method = isFavorite ? 'DELETE' : 'POST';

    const options = {
      method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    };

    if (method === 'POST') {
      options.body = JSON.stringify({ product_id: productId });
    }

    try {
      const response = await fetch(url, options);

      if (response.ok || response.status === 204) { // 204 pour DELETE réussi
        // Mettre à jour l'état local pour une réactivité immédiate
        setFavorites(prevFavorites => {
          const newFavorites = new Set(prevFavorites);
          if (isFavorite) {
            newFavorites.delete(productId);
          } else {
            newFavorites.add(productId);
          }
          return newFavorites;
        });
        // Re-synchroniser avec le backend pour avoir les données complètes à jour
        fetchFavorites();
      } else {
        const errorData = await response.json();
        console.error('Failed to toggle favorite:', errorData.detail);
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
    }
  };

  return (
    <FavoriteContext.Provider value={{ favorites, toggleFavorite }}>
      {children}
    </FavoriteContext.Provider>
  );
};
