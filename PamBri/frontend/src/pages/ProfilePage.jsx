import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import './ProfilePage.css'; // Nous créerons ce fichier CSS ensuite

const ProfilePage = () => {
        const { user, token, setUser } = useContext(AuthContext);
    
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                username: user.username || '',
                email: user.email || ''
            }));
        }
    }, [user]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

        const handleSubmit = async (e) => {
        console.log("Form submission started...");
        e.preventDefault();
        setError('');
        setMessage('');

        if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
            setError('Les nouveaux mots de passe ne correspondent pas.');
            return;
        }

        // Construire le payload en ne gardant que les champs pertinents
        const payload = {
            username: formData.username,
            email: formData.email,
        };

                if (formData.newPassword && formData.currentPassword) {
            payload.new_password = formData.newPassword;
            payload.current_password = formData.currentPassword;
        }

        console.log("Payload to be sent:", payload);

        try {
                        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/users/me/`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            console.log("Response from server:", data);

            if (!response.ok) {
                throw new Error(data.detail || 'Une erreur est survenue lors de la mise à jour.');
            }

            setMessage('Profil mis à jour avec succès !');
            // Mettre à jour le contexte et le localStorage
            setUser(data);
            localStorage.setItem('user', JSON.stringify(data)); 

                } catch (err) {
            console.error("Error during fetch:", err);
            setError(err.message);
        }
    };

    if (!user) {
        return <p>Chargement du profil...</p>;
    }

    return (
        <div className="profile-page-container">
            <h2>Mon Profil</h2>
            <form onSubmit={handleSubmit} className="profile-form">
                <div className="form-group">
                    <label htmlFor="username">Nom d'utilisateur</label>
                    <input
                        type="text"
                        id="username"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="email">Adresse e-mail</label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />
                </div>

                <hr className="form-divider" />

                <h4>Changer le mot de passe</h4>
                <div className="form-group">
                    <label htmlFor="currentPassword">Mot de passe actuel</label>
                    <input
                        type="password"
                        id="currentPassword"
                        name="currentPassword"
                        placeholder='Laisser vide pour ne pas changer'
                        value={formData.currentPassword}
                        onChange={handleChange}
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="newPassword">Nouveau mot de passe</label>
                    <input
                        type="password"
                        id="newPassword"
                        name="newPassword"
                        value={formData.newPassword}
                        onChange={handleChange}
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="confirmPassword">Confirmer le nouveau mot de passe</label>
                    <input
                        type="password"
                        id="confirmPassword"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                    />
                </div>

                <button type="submit" className="submit-btn">Mettre à jour le profil</button>
                
                {message && <p className="success-message">{message}</p>}
                {error && <p className="error-message">{error}</p>}
            </form>
        </div>
    );
};

export default ProfilePage;