import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import './ProfilePage.css';

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useContext(AuthContext);

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!token) {
        setError('Vous devez être connecté pour voir cette page.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/users/me`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Erreur lors de la récupération du profil.');
        }

        const data = await response.json();
        setUser(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [token]);

  if (loading) {
    return <div className="profile-page">Chargement...</div>;
  }

  if (error) {
    return <div className="profile-page error">{error}</div>;
  }

  if (!user) {
    return <div className="profile-page">Aucune information utilisateur trouvée.</div>;
  }

  return (
    <div className="profile-page">
      <h1>Mon Profil</h1>
      <div className="profile-details">
        <p><strong>Nom complet :</strong> {user.full_name}</p>
        <p><strong>Email :</strong> {user.email}</p>
        <p><strong>Membre depuis le :</strong> {new Date(user.created_at).toLocaleDateString()}</p>
      </div>
    </div>
  );
};

export default ProfilePage;