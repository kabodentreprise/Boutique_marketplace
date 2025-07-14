import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import './AdminFavoritesPage.css';

const AdminFavoritesPage = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useContext(AuthContext);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    if (token) {
      fetch(`${API_BASE_URL}/api/admin/favorites/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })
        .then(res => {
          if (!res.ok) {
            throw new Error('Failed to fetch favorites or not authorized.');
          }
          return res.json();
        })
        .then(data => {
          setFavorites(data);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [token]);

  if (loading) {
    return <p>Chargement des favoris...</p>;
  }

  return (
    <div className="admin-favorites-page">
      <h1>Favoris des Utilisateurs</h1>
      {favorites.length > 0 ? (
        <table className="favorites-table">
          <thead>
            <tr>
              <th>Produit</th>
              <th>Utilisateur</th>
              <th>Date d'ajout</th>
            </tr>
          </thead>
          <tbody>
            {favorites.map(favorite => (
              <tr key={favorite.id}>
                <td>{favorite.product?.name || 'Produit introuvable'}</td>
                <td>{favorite.user?.email || 'Utilisateur introuvable'}</td>
                <td>{new Date(favorite.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>Aucun produit n'a été ajouté aux favoris pour le moment.</p>
      )}
    </div>
  );
};

export default AdminFavoritesPage;
