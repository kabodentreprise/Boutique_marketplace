import React, { createContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const API_GATEWAY_URL = import.meta.env.VITE_API_GATEWAY_URL;

export const UserContext = createContext(null);

const UserProvider = ({ children }) => {
    const [user, setUserState] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [isSuperAdmin, setIsSuperAdmin] = useState(false);
    const [isLivreur, setIsLivreur] = useState(false);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const initializeAuth = async () => {
            try {
                // ✅ CORRECTION : Vérifier sessionStorage ET localStorage
                const storedToken = sessionStorage.getItem('token') || localStorage.getItem('token');
                const storedUserString = localStorage.getItem('user');

                console.log('🔄 Initialisation auth - Token trouvé:', !!storedToken);

                if (storedToken) {
                    let storedUser = null;
                    if (storedUserString) {
                        try {
                            storedUser = JSON.parse(storedUserString);
                        } catch (e) {
                            console.warn('Erreur parsing user storage:', e);
                        }
                    }

                    // ✅ CORRECTION : Vérification avec l'API COMPLÈTE
                    try {
                        console.log('🔍 Vérification token avec API...');
                        const response = await fetch(`${API_GATEWAY_URL}/api/users/me`, {
                            headers: {
                                'Authorization': `Bearer ${storedToken}`,
                                'Accept': 'application/json'
                            }
                        });

                        if (response.ok) {
                            const userData = await response.json();
                            console.log('✅ Token valide - Utilisateur:', userData.username);

                            // Mettre à jour l'état avec les données fraîches
                            setUserState({ ...userData, token: storedToken });
                            setIsAdmin(userData.is_admin || false);
                            setIsSuperAdmin(userData.is_super_admin || false);
                            setIsLivreur(userData.is_livreur || false);

                            // Mettre à jour le localStorage
                            const userForStorage = { ...userData };
                            delete userForStorage.token;
                            localStorage.setItem('user', JSON.stringify(userForStorage));

                        } else {
                            console.warn('❌ Token invalide - Déconnexion automatique');
                            await logout();
                        }
                    } catch (error) {
                        console.error('❌ Erreur vérification token:', error);
                        // En cas d'erreur réseau, on utilise les données stockées SI elles existent
                        if (storedUser) {
                            console.log('📦 Utilisation données stockées en cache');
                            setUserState({ ...storedUser, token: storedToken });
                            setIsAdmin(storedUser.is_admin || false);
                            setIsSuperAdmin(storedUser.is_super_admin || false);
                            setIsLivreur(storedUser.is_livreur || false);
                        } else {
                            // Erreur réseau ET pas de backup -> on ne peut rien faire
                            console.warn('Impossible de restaurer la session sans réseau ni cache local');
                            setLoading(false);
                        }
                    }
                } else {
                    console.log('🔐 Aucune session trouvée');
                    setLoading(false);
                }
            } catch (error) {
                console.error('❌ Erreur initialisation auth:', error);
                await logout();
            } finally {
                setLoading(false);
            }
        };

        initializeAuth();
    }, []);

    // Fonction de mise à jour du profil
    const updateUserProfile = (updatedData) => {
        setUserState(prevUser => {
            if (!prevUser) return prevUser;

            const newUser = { ...prevUser, ...updatedData };

            // Mettre à jour le localStorage sans le token
            const userForLocalStorage = { ...newUser };
            delete userForLocalStorage.token;
            localStorage.setItem('user', JSON.stringify(userForLocalStorage));

            return newUser;
        });

        // Mettre à jour les rôles
        if (updatedData.is_admin !== undefined) setIsAdmin(updatedData.is_admin);
        if (updatedData.is_super_admin !== undefined) setIsSuperAdmin(updatedData.is_super_admin);
        if (updatedData.is_livreur !== undefined) setIsLivreur(updatedData.is_livreur);
    };

    const login = (userData) => {
        console.log('🔑 Connexion utilisateur:', userData.username);

        if (!userData.token) {
            console.error('❌ Aucun token fourni lors de la connexion');
            return;
        }

        // Stocker le token dans sessionStorage
        sessionStorage.setItem('token', userData.token);

        // Stocker les infos utilisateur dans localStorage
        const userForLocalStorage = { ...userData };
        delete userForLocalStorage.token;
        localStorage.setItem('user', JSON.stringify(userForLocalStorage));

        setUserState(userData);
        setIsAdmin(userData.is_admin || false);
        setIsSuperAdmin(userData.is_super_admin || false);
        setIsLivreur(userData.is_livreur || false);

        console.log('Utilisateur connecté avec succès');
    };

    const logout = async () => {
        try {
            const token = user?.token || sessionStorage.getItem('token') || localStorage.getItem('token');

            console.log('Déconnexion en cours...');

            //  CORRECTION : URL DE DÉCONNEXION CORRECTE
            if (token) {
                try {
                    await fetch(`${API_GATEWAY_URL}/api/users/logout`, {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json',
                            'Accept': 'application/json'
                        }
                    });
                    console.log('Déconnexion API réussie');
                } catch (err) {
                    console.warn('Erreur déconnexion API:', err);
                    // Continuer le nettoyage côté client même si l'API échoue
                }
            }
        } catch (error) {
            console.warn('Erreur lors de la déconnexion:', error);
        } finally {
            // NETTOYAGE COMPLET
            setUserState(null);
            setIsAdmin(false);
            setIsSuperAdmin(false);
            setIsLivreur(false);

            // Supprimer toutes les données d'authentification
            sessionStorage.removeItem('token');
            localStorage.removeItem('token');
            localStorage.removeItem('user');

            console.log('Nettoyage session terminé');
            navigate('/login');
        }
    };

    // Fonction pour vérifier si l'utilisateur est authentifié
    const checkAuth = () => {
        const token = user?.token || sessionStorage.getItem('token') || localStorage.getItem('token');
        const isAuth = !!token;
        console.log('Vérification auth - Token présent:', isAuth);
        return isAuth;
    };

    // FONCTION : Récupérer le token pour les requêtes API
    const getToken = () => {
        return user?.token || sessionStorage.getItem('token') || localStorage.getItem('token');
    };

    const contextValue = {
        user,
        setUser: updateUserProfile,
        token: getToken(), //  Utiliser la fonction getToken
        isAdmin,
        isSuperAdmin,
        isLivreur,
        isAuthenticated: checkAuth(),
        loading,
        login,
        logout,
        checkAuth,
        getToken // Exposer getToken
    };

    return (
        <UserContext.Provider value={contextValue}>
            {children}
        </UserContext.Provider>
    );
};

export default UserProvider;