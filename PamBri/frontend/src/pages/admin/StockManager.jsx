import React, { useContext } from 'react';
import { ProductContext } from '../../context/ProductContext';
import './StockManager.css'; // Importer le fichier CSS

const StockManager = () => {
    const { products, loading, error } = useContext(ProductContext);

    const LOW_STOCK_THRESHOLD = 5;

    if (loading) {
        return <div className="stock-manager-container"><h2>Chargement des stocks...</h2></div>;
    }

    if (error) {
        return <div className="stock-manager-container"><h2>Erreur: {error}</h2></div>;
    }

    return (
        <div className="stock-manager-container">
            <h1>Gestion des Stocks</h1>
            <p>Suivez les niveaux de stock de vos produits. Les produits avec un stock faible (≤ {LOW_STOCK_THRESHOLD}) sont marqués en rouge.</p>
            
            <table className="stock-table">
                <thead>
                    <tr>
                        <th>Produit</th>
                        <th>Quantité en Stock</th>
                    </tr>
                </thead>
                <tbody>
                    {products.length > 0 ? (
                        products.map(product => (
                            <tr key={product.id}>
                                <td>{product.name}</td>
                                <td className={product.quantity <= LOW_STOCK_THRESHOLD ? 'stock-low' : 'stock-ok'}>
                                    {product.quantity}
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="2">Aucun produit trouvé.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default StockManager;
