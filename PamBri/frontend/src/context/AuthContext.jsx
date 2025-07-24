import React, { createContext, useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

export const AuthContext = createContext(null);

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(() => localStorage.getItem('token'));
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('user');
        try {
            return savedUser ? JSON.parse(savedUser) : null;
        } catch (e) {
            console.error("Failed to parse user from localStorage", e);
            return null;
        }
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
        navigate('/login');
    };

    useEffect(() => {
        const validateToken = async () => {
            if (token) {
                try {
                    const response = await fetch(`${API_BASE_URL}/api/users/me`, {
                        headers: { 'Authorization': `Bearer ${token}` },
                    });
                    if (!response.ok) {
                        // Si le token n'est plus valide (ex: expiré, serveur redémarré)
                        if (response.status === 401) {
                            logout(); // Forcer la déconnexion
                            return;
                        }
                        throw new Error('Token validation failed');
                    }
                    const userData = await response.json();
                    if (JSON.stringify(userData) !== localStorage.getItem('user')) {
                        setUser(userData);
                        localStorage.setItem('user', JSON.stringify(userData));
                    }
                } catch (error) {
                    console.error("Token validation failed, logging out:", error);
                    logout(); // Déconnecter en cas d'erreur
                } finally {
                    setLoading(false);
                }
            } else {
                setLoading(false);
            }
        };

        validateToken();
    }, [token]);

    const login = async (email, password) => {
        setLoading(true);
        setError(null);

        // L'endpoint /token attend des données de type 'form-urlencoded'
        const details = {
            'username': email, // FastAPI's OAuth2PasswordRequestForm uses 'username'
            'password': password
        };

        const formBody = Object.keys(details).map(key => 
            encodeURIComponent(key) + '=' + encodeURIComponent(details[key]))
            .join('&');

        try {
            const response = await fetch(`${API_BASE_URL}/token`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: formBody
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Échec de la connexion');
            }

            setToken(data.access_token);
            localStorage.setItem('token', data.access_token);
            await fetchUserProfile(data.access_token);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchUserProfile = async (currentToken) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/users/me`, {
                headers: { 'Authorization': `Bearer ${currentToken}` },
            });

            if (!response.ok) {
                throw new Error('Could not fetch user data after login.');
            }

            const userData = await response.json();

            localStorage.setItem('user', JSON.stringify(userData));
            setUser(userData);

        } catch (error) {
            console.error("Failed to fetch user profile:", error);
        }
    };

    // Fonction pour l'inscription d'un nouvel utilisateur
    const register = async (userData) => {
        const response = await fetch(`${API_BASE_URL}/api/users/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...userData, role: 'user' }), // Le backend attend 'user' ou 'admin'
        });

        if (!response.ok) {
            const errorData = await response.json();
            // Tente de fournir un message d'erreur plus détaillé
            const detail = errorData.detail;
            if (Array.isArray(detail)) {
                const errorMessages = detail.map(err => `${err.loc[1]}: ${err.msg}`).join(', ');
                throw new Error(errorMessages || 'Failed to register');
            }
            throw new Error(detail || 'Failed to register');
        }

        // Connexion automatique après une inscription réussie
        await login(userData.email, userData.password);

        return response.json();
    };

    const value = {
        token,
        user,
        loading,
        error,
        isAuthenticated: !!user && !!token,
        login,
        logout,
        register,
        setUser, // Ajout de cette ligne
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
