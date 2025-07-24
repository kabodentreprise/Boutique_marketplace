import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './AuthPage.css';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login, error, loading, isAuthenticated } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await login(email, password);
        } catch (err) {
            // L'erreur est déjà gérée dans le contexte, pas besoin de la traiter ici.
        }
    };

    // Ajout d'un effet pour réagir au changement d'état d'authentification
    React.useEffect(() => {
        if (isAuthenticated) {
            navigate('/'); // Redirige vers l'accueil si l'utilisateur est connecté
        }
    }, [isAuthenticated, navigate]);


    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Connexion</h2>
                <form onSubmit={handleSubmit}>
                    {error && <p className="error-message">{error}</p>}

                    <div className="input-group">
                        <label htmlFor="email">Adresse e-mail</label>
                        <input 
                            type="email"
                            id="email" 
                            value={email} 
                            onChange={(e) => setEmail(e.target.value)} 
                            required 
                            disabled={loading}
                        />
                    </div>

                    <div className="input-group">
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

                    <button type="submit" className="btn-submit" disabled={loading}>
                        {loading ? 'Connexion...' : 'Se connecter'}
                    </button>

                    <p className="register-link">
                        Nouveau client ? <Link to="/register">Créer un compte</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default LoginPage;