import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './AuthPage.css';

const RegisterPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!fullName.trim()) {
            setError('Le nom complet est requis.');
            setLoading(false);
            return;
        }

        try {
            await register(email, password, fullName);
            alert('Compte créé avec succès ! Vous pouvez maintenant vous connecter.');
            navigate('/login');
        } catch (err) {
            setError(err.message || 'Une erreur est survenue lors de la création du compte.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <form onSubmit={handleSubmit} className="auth-form">
                <h2>Créer un compte</h2>
                
                {error && <p className="error-message">{error}</p>}

                <div className="form-group">
                    <label htmlFor="fullName">Nom complet</label>
                    <input 
                        type="text" 
                        id="fullName" 
                        value={fullName} 
                        onChange={(e) => setFullName(e.target.value)} 
                        required 
                        disabled={loading}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input 
                        type="email" 
                        id="email" 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)} 
                        required 
                        disabled={loading}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="password">Mot de passe</label>
                    <input 
                        type="password" 
                        id="password" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        required 
                        disabled={loading}
                    />
                </div>

                <button type="submit" className="submit-btn" disabled={loading}>
                    {loading ? 'Création...' : 'Créer mon compte'}
                </button>

                <div className="login-link">
                    <p>Déjà client ? <Link to="/login">Se connecter</Link></p>
                </div>
            </form>
        </div>
    );
};

export default RegisterPage;