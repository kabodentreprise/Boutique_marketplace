import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { CategoryContext } from '../../context/CategoryContext';
import CategoryForm from '../../components/admin/CategoryForm';

import './CategoryManager.css';

const CategoryManager = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const { categories, loading, error, refreshCategories } = useContext(CategoryContext);
    const [showForm, setShowForm] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [actionError, setActionError] = useState(null);
    const { token } = useContext(AuthContext);

    const handleAddCategory = () => {
        setEditingCategory(null);
        setShowForm(true);
    };

    const handleEditCategory = (category) => {
        setEditingCategory(category);
        setShowForm(true);
    };

    const handleDeleteCategory = async (categoryId) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ?')) {
            return;
        }

        try {
                        const response = await fetch(`${API_BASE_URL}/api/categories/${categoryId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error('Failed to delete category');
            }

            refreshCategories();
        } catch (err) {
            setActionError(err.message);
        }
    };

    const handleSaveCategory = async (categoryData) => {
        try {
            const url = editingCategory
                                ? `${API_BASE_URL}/api/categories/${editingCategory.id}`
                                : `${API_BASE_URL}/api/categories/`;
            
            const method = editingCategory ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(categoryData),
            });

            if (!response.ok) {
                throw new Error('Failed to save category');
            }

            const savedCategory = await response.json();

            refreshCategories();

            setShowForm(false);
            setEditingCategory(null);
        } catch (err) {
            setActionError(err.message);
        }
    };

    const handleCancelForm = () => {
        setShowForm(false);
        setEditingCategory(null);
    };

    if (loading) {
        return <div className="loading">Chargement des catégories...</div>;
    }

    return (
        <>
            <div className="category-manager">
            <div className="category-manager-header">
                <h1>Gestion des Catégories</h1>
                <button onClick={handleAddCategory} className="add-btn">
                    Ajouter une Catégorie
                </button>
            </div>

            {(error || actionError) && <div className="error-message">{error || actionError}</div>}

            <div className="categories-grid">
                {categories.map(category => (
                    <div key={category.id} className="category-card">
                        <div className="category-info">
                            <h3>{category.name}</h3>
                            <p>{category.description}</p>
                            <small>{category.product_count || 0} produit(s)</small>
                        </div>
                        <div className="category-actions">
                            <button 
                                onClick={() => handleEditCategory(category)} 
                                className="edit-btn"
                            >
                                Modifier
                            </button>
                            <button 
                                onClick={() => handleDeleteCategory(category.id)} 
                                className="delete-btn"
                            >
                                Supprimer
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {showForm && (
                <CategoryForm
                    category={editingCategory}
                    onSave={handleSaveCategory}
                    onCancel={handleCancelForm}
                />
            )}
            </div>
        </>
    );
};

export default CategoryManager;
