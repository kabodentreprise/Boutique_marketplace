import React, { useState, useContext, useEffect } from 'react';
import FavoritesList from '../components/FavoritesList';
import OrderHistory from '../components/OrderHistory';
import { AuthContext } from '../context/AuthContext';
import './AccountPage.css';

const AccountPage = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const { user } = useContext(AuthContext);

  if (!user) {
    return <div>Chargement...</div>;
  }

  return (
    <div className="account-page">
      <div className="account-nav">
        <button onClick={() => setActiveTab('profile')} className={activeTab === 'profile' ? 'active' : ''}>Mon Profil</button>
        <button onClick={() => setActiveTab('orders')} className={activeTab === 'orders' ? 'active' : ''}>Mes Commandes</button>
        <button onClick={() => setActiveTab('favorites')} className={activeTab === 'favorites' ? 'active' : ''}>Mes Favoris</button>
      </div>

      <div className="account-content">
        {activeTab === 'profile' && (
          <div>
            <h2>Informations Personnelles</h2>
            <div className="profile-details">
              <p><strong>Nom:</strong> {user.full_name}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Statut :</strong> {user.is_admin ? 'Administrateur' : 'Client'}</p>
            </div>
          </div>
        )}

        {activeTab === 'orders' && <OrderHistory />}
        {activeTab === 'favorites' && <FavoritesList />}
      </div>
    </div>
  );
};

export default AccountPage;

