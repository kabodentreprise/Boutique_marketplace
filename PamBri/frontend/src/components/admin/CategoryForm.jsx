import React, { useState, useEffect } from 'react';
import './CategoryForm.css';

const CategoryForm = ({ category, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        name: '',
        description: ''
    });

    useEffect(() => {
        if (category) {
            setFormData({
                name: category.name || '',
                description: category.description || ''
            });
        } else {
            // Reset form for new category
            setFormData({
                name: '',
                description: ''
            });
        }
    }, [category]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="modal-backdrop">
            <div className="modal-content">
                <h2>{category ? 'Modifier la Catégorie' : 'Ajouter une Catégorie'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="name">Nom de la catégorie</label>
                        <input 
                            id="name"
                            name="name" 
                            value={formData.name} 
                            onChange={handleChange} 
                            placeholder="Nom de la catégorie" 
                            required 
                        />
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="description">Description</label>
                        <textarea 
                            id="description"
                            name="description" 
                            value={formData.description} 
                            onChange={handleChange} 
                            placeholder="Description de la catégorie"
                            rows="3"
                        />
                    </div>
                    
                    <div className="form-actions">
                        <button type="submit" className="save-btn">
                            {category ? 'Modifier' : 'Créer'}
                        </button>
                        <button type="button" onClick={onCancel} className="cancel-btn">
                            Annuler
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CategoryForm;
