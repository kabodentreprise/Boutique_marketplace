import React, { useState, useEffect, useContext } from 'react';
import { formatPrice } from '../../utils/currency';
import { AuthContext } from '../../context/AuthContext';
import { useProducts } from '../../context/ProductContext';
import ProductForm from '../../components/admin/ProductForm';

import './ProductManager.css';

const ProductManager = () => {
    const { products, loading, error, fetchProducts, addProduct, updateProduct, deleteProduct } = useProducts();
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [actionError, setActionError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(''); // State for success message
    const { token } = useContext(AuthContext);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const clearMessages = () => {
        setActionError(null);
        setSuccessMessage('');
    };

    const handleDelete = async (productId) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) return;
        clearMessages();
        try {
            await deleteProduct(productId, token);
            setSuccessMessage('Produit supprimé avec succès !');
        } catch (err) {
            setActionError(err.message);
        }
    };

    const handleSave = async (productData) => {
        const isEditing = !!editingProduct;
        clearMessages();
        try {
            if (isEditing) {
                await updateProduct(editingProduct.id, productData, token);
                setSuccessMessage('Produit mis à jour avec succès !');
            } else {
                await addProduct(productData, token);
                setSuccessMessage('Produit ajouté avec succès !');
            }
            setIsFormVisible(false);
            setEditingProduct(null);
        } catch (err) {
            setActionError(err.message);
        }
    };

    const handleAddNew = () => {
        clearMessages();
        setEditingProduct(null);
        setIsFormVisible(true);
    };

    const handleEdit = (product) => {
        clearMessages();
        setEditingProduct(product);
        setIsFormVisible(true);
    };

    if (loading) return <div>Chargement des produits...</div>;
    if (error) return <div className="error-message">Erreur: {error}</div>;

    return (
        <>
            <div className="product-manager">
                <h1>Gestion des Produits</h1>
            {actionError && <div className="error-message">{actionError}</div>}
            {successMessage && <div className="success-message">{successMessage}</div>}
            <button onClick={handleAddNew} className="add-product-btn">Ajouter un Produit</button>

            {isFormVisible && (
                <ProductForm 
                    product={editingProduct}
                    onSave={handleSave}
                    onCancel={() => {
                        setIsFormVisible(false);
                        clearMessages();
                    }}
                />
            )}

            <table>
                <thead>
                    <tr>
                        <th>Image</th>
                        <th>Nom</th>
                        <th>Prix</th>
                        <th>Quantité</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {products.map((product) => (
                        <tr key={product.id}>
                            <td><img src={product.image_url || 'https://via.placeholder.com/50'} alt={product.name} className="product-img-thumbnail" /></td>
                            <td>{product.name}</td>
                            <td>{formatPrice(product.price)}</td>
                            <td>{product.quantity}</td>
                            <td>
                                <button onClick={() => handleEdit(product)} className="edit-btn">Modifier</button>
                                <button onClick={() => handleDelete(product.id)} className="delete-btn">Supprimer</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            </div>
        </>
    );
};

export default ProductManager;
