import React from 'react';
import { useProducts } from '../context/ProductContext';
import ProductCard from './ProductCard';
import './ProductList.css';

const ProductList = ({ categoryId }) => {
  const { products, loading, error } = useProducts();

  const filteredProducts = categoryId
    ? products.filter(p => p.category_id === categoryId)
    : products;

  if (loading) {
    return <div className="loading-message">Chargement des produits...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <section className="product-list-section">
      <h2 className="section-title">Nos Produits</h2>
      {filteredProducts.length > 0 ? (
        <div className="product-list-grid">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="loading-message">Aucun produit trouvé dans cette catégorie.</p>
      )}
    </section>
  );
};

export default ProductList;
