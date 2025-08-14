import React, { useState, useEffect, useContext } from 'react';
import { CategoryContext } from '../../context/CategoryContext'; // Importer le contexte
import './ProductForm.css';

const ProductForm = ({ product, onSave, onCancel }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        quantity: '',
        category_id: '',
        image_url: ''
    });
    const [imageFilename, setImageFilename] = useState('');
    const { categories } = useContext(CategoryContext); // Utiliser les catégories du contexte

    useEffect(() => {
        if (product) {
            setFormData(product);
            const filename = product.image_url ? product.image_url.split('/').pop() : '';
            setImageFilename(filename);
        } else {
            // Reset form for new product
            setFormData({
                name: '',
                description: '',
                price: '',
                quantity: '',
                category_id: '',
                image_url: ''
            });
            setImageFilename('');
        }
    }, [product]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleImageChange = (e) => {
        const value = e.target.value;
        setImageFilename(value);
        // Si c'est une URL externe complète, on la conserve.
        if (value.startsWith('http://') || value.startsWith('https://')) {
            setFormData(prev => ({ ...prev, image_url: value }));
        } else {
            // Sinon, on construit le chemin relatif attendu par le backend.
            setFormData(prev => ({ ...prev, image_url: value }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="modal-backdrop">
            <div className="modal-content">
                <h2>{product ? 'Modifier le Produit' : 'Ajouter un Produit'}</h2>
                <form onSubmit={handleSubmit}>
                    <input name="name" value={formData.name} onChange={handleChange} placeholder="Nom du produit" required />
                    <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Description"></textarea>
                    <input name="price" type="number" value={formData.price} onChange={handleChange} placeholder="Prix (FCFA)" required />
                    <input name="quantity" type="number" value={formData.quantity} onChange={handleChange} placeholder="Quantité" required />
                    <select name="category_id" value={formData.category_id} onChange={handleChange} required>
                        <option value="">Sélectionner une catégorie</option>
                        {categories.map(category => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                    <input 
                        name="image_filename" 
                        value={imageFilename} 
                        onChange={handleImageChange} 
                        placeholder="URL ou nom de fichier image (ex: https://example.com/image.jpg ou produit.jpg)" 
                    />
                    <div className="form-actions">
                        <button type="submit" className="save-btn">Enregistrer</button>
                        <button type="button" onClick={onCancel} className="cancel-btn">Annuler</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProductForm;
