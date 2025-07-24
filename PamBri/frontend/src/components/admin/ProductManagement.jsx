import React, { useState, useEffect, useContext } from 'react';
import { formatPrice } from '../../utils/currency';
import { AuthContext } from '../../context/AuthContext';
import { ProductContext } from '../../context/ProductContext';
import ProductForm from './ProductForm';

const ProductManagement = () => {
    const { products, fetchProducts, deleteProduct, loading, error } = useContext(ProductContext);
    const { token } = useContext(AuthContext);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    useEffect(() => {
        fetchProducts(1, 100);
    }, [fetchProducts]);

    const handleDelete = async (productId) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
            try {
                await deleteProduct(productId, token);
            } catch (err) {
                console.error("Failed to delete product:", err);
                alert(`Erreur lors de la suppression du produit: ${err.message}`);
            }
        }
    };

    const handleAdd = () => {
        setEditingProduct(null);
        setIsFormVisible(true);
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setIsFormVisible(true);
    };

    const handleCancel = () => {
        setIsFormVisible(false);
        setEditingProduct(null);
    };

    const handleSave = async (formData) => {
        const endpoint = editingProduct
            ? `/api/products/${editingProduct.id}`
            : '/api/products/';
        const method = editingProduct ? 'PUT' : 'POST';

        try {
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}${endpoint}`, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Failed to save product');
            }

            fetchProducts(1, 100);
            setIsFormVisible(false);
            setEditingProduct(null);

        } catch (err) {
            console.error('Save error:', err);
            alert(`Erreur lors de l'enregistrement: ${err.message}`);
        }
    };

    return (
        <div className="container-fluid">
            <h1 className="my-4">Gestion des Produits</h1>
            <button onClick={handleAdd} className="btn btn-success mb-3">Ajouter un Produit</button>

            {loading && <p>Chargement des produits...</p>}
            {error && <p className="text-danger">Erreur: {error.message || 'Une erreur est survenue'}</p>}
            {!loading && !error && (
                <table className="table table-striped table-hover">
                    <thead className="table-dark">
                        <tr>
                            <th>ID</th>
                            <th>Image</th>
                            <th>Nom</th>
                            <th>Prix</th>
                            <th>Quantité</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products && products.length > 0 ? (
                            products.map(product => (
                                <tr key={product.id}>
                                    <td>{product.id}</td>
                                    <td>
                                        <img src={product.image_url} alt={product.name} style={{ width: '50px', height: '50px', objectFit: 'cover' }} />
                                    </td>
                                    <td>{product.name}</td>
                                    <td>{formatPrice(product.price)}</td>
                                    <td>{product.quantity}</td>
                                    <td>
                                        <button onClick={() => handleEdit(product)} className="btn btn-sm btn-primary me-2">Modifier</button>
                                        <button onClick={() => handleDelete(product.id)} className="btn btn-sm btn-danger">Supprimer</button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="text-center">Aucun produit trouvé.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            )}

            {isFormVisible && (
                <ProductForm
                    product={editingProduct}
                    onSave={handleSave}
                    onCancel={handleCancel}
                />
            )}
        </div>
    );
};

export default ProductManagement;
