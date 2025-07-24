import React, { createContext, useState, useEffect, useCallback } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const CategoryContext = createContext();

export const CategoryProvider = ({ children }) => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchCategories = useCallback(async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/categories`);
            if (!response.ok) {
                throw new Error('Failed to fetch categories');
            }
            const data = await response.json();
            
            // Déduplication des catégories par nom
            const uniqueCategoriesMap = new Map();
            data.forEach(category => {
                // Utiliser une clé normalisée (lowercase) pour éviter les doublons dus à la casse
                const normalizedName = category.name.toLowerCase();
                if (!uniqueCategoriesMap.has(normalizedName)) {
                    uniqueCategoriesMap.set(normalizedName, category);
                }
            });
            const uniqueCategories = Array.from(uniqueCategoriesMap.values());

            // Filtrer la catégorie "Soldes" après la déduplication
            const filteredData = uniqueCategories.filter(category => category.name.toLowerCase() !== 'soldes');
            
            setCategories(filteredData);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const refreshCategories = () => {
        fetchCategories();
    };

    return (
        <CategoryContext.Provider value={{ categories, loading, error, refreshCategories }}>
            {children}
        </CategoryContext.Provider>
    );
};
