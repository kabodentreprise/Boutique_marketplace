import React, { useState, useEffect } from 'react';
import './CategoryList.css';

const CategoryList = ({ onSelectCategory }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
                const response = await fetch(`${API_BASE_URL}/categories/`);
        if (!response.ok) {
          throw new Error(`Erreur HTTP: ${response.status}`);
        }
        const data = await response.json();
        setCategories(data);
      } catch (error) {
        console.error("Erreur lors de la récupération des catégories:", error);
        setError('Impossible de charger les catégories.');
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  if (loading) return <p>Chargement des catégories...</p>;
  if (error) return <p className="error-message">{error}</p>;

  return (
    <nav className="category-nav">
      <h3 className="category-title">Catégories</h3>
      <ul className="category-list">
        <li>
            <button onClick={() => onSelectCategory(null)}>Toutes les catégories</button>
        </li>
        {categories.map(category => (
          <li key={category.id}>
            <button onClick={() => onSelectCategory(category.id)}>{category.name}</button>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default CategoryList;
