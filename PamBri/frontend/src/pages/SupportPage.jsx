import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './SupportPage.css';

const SupportPage = () => {
    const { user } = useAuth(); // Récupérer l'utilisateur connecté
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: '',
    });

            useEffect(() => {
        if (user) {
            // Construit le nom complet, utilise le nom d'utilisateur si non disponible
            const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ').trim();
            
            setFormData(prevData => ({
                ...prevData,
                name: fullName || user.username || '',
                email: user.email || '',
            }));
        }
    }, [user]);

    const [status, setStatus] = useState({
        submitting: false,
        info: { error: false, msg: null },
    });

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ submitting: true, info: { error: false, msg: null } });

        try {
            const response = await fetch(`${API_BASE_URL}/api/contact`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Une erreur est survenue lors de l_envoi du message.');
            }

            setStatus({ submitting: false, info: { error: false, msg: 'Message envoyé avec succès !' } });
            setFormData({ name: '', email: '', subject: '', message: '' }); // Reset form
        } catch (error) {
            setStatus({ submitting: false, info: { error: true, msg: error.message } });
        }
    };

    return (
        <div className="support-page-container">
            <div className="support-form-wrapper">
                <h1>Contactez-nous</h1>
                <p>Une question ou une suggestion ? N'hésitez pas à nous écrire.</p>
                <form onSubmit={handleSubmit} className="contact-form">
                    <div className="form-group">
                        <label htmlFor="name">Nom complet</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            readOnly={!!user} // Non modifiable si l'utilisateur est connecté
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="email">Adresse Email</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            readOnly={!!user} // Non modifiable si l'utilisateur est connecté
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="subject">Sujet</label>
                        <input
                            type="text"
                            id="subject"
                            name="subject"
                            value={formData.subject}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="message">Votre Message</label>
                        <textarea
                            id="message"
                            name="message"
                            rows="6"
                            value={formData.message}
                            onChange={handleChange}
                            required
                        ></textarea>
                    </div>
                    <button type="submit" className="submit-btn" disabled={status.submitting}>
                        {status.submitting ? 'Envoi en cours...' : 'Envoyer le message'}
                    </button>
                </form>
                {status.info.msg && (
                    <p className={`status-message ${status.info.error ? 'error' : 'success'}`}>
                        {status.info.msg}
                    </p>
                )}
            </div>
        </div>
    );
};

export default SupportPage;
