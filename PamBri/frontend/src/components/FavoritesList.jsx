import React, { useContext } from 'react';
import { FavoriteContext } from '../context/FavoriteContext';
import ProductCard from './ProductCard';
import './FavoritesList.css';

const FavoritesList = () => {
  // On récupère les favoris complets depuis le contexte centralisé
  const { fullFavorites } = useContext(FavoriteContext);

  return (
    <div className="favorites-list">
      <h2>Mes Favoris</h2>
      {fullFavorites && fullFavorites.length > 0 ? (
        <div className="favorites-grid">
          {/* On utilise le composant ProductCard pour une UI cohérente */}
          {fullFavorites.map(fav => (
            <ProductCard key={fav.product.id} product={fav.product} />
          ))}
        </div>
      ) : (
        <p>Vous n'avez pas encore de produits favoris. Parcourez notre boutique et cliquez sur le cœur pour en ajouter !</p>
      )}
    </div>
  );
};

export default FavoritesList;
